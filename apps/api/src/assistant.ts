/**
 * Turns a message into fixed fields with a free AI: Groq first, then Cloudflare. The programme is built by rules in the browser.
 * The message is not kept: neither here nor in the logs.
 */
import { instructions, Question, readWish, wishSchema, type Understood } from '@movepedia/coach/assistant'
import { concern } from '@movepedia/coach/safety'
import { Hono } from 'hono'
import { z } from 'zod'
import { Refusal, type App, type Ctx } from './env'
import { allowance, readJson, spend } from './limits'
import names from '../../../build/public/data/v1/names.en.json'

const EQUIPMENT = Object.keys(names.equipment)
const KNOWN = new Set(EQUIPMENT)
const SCHEMA = wishSchema(EQUIPMENT)
const PATIENCE = 8000

const Chat = z.object({ choices: z.array(z.object({ message: z.object({ content: z.string() }) })).min(1) })
const messages = (q: Question) => [
  { role: 'system' as const, content: instructions(q.choices, EQUIPMENT) },
  { role: 'user' as const, content: q.message },
]
const parse = (text: string): unknown => {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

async function groq(c: Ctx, model: string, q: Question): Promise<Understood | null> {
  const r = await fetch(c.env.GROQ_URL, {
    method: 'POST',
    headers: { authorization: `Bearer ${c.env.GROQ_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ model, messages: messages(q), temperature: 0, max_completion_tokens: 1200, reasoning_effort: 'low', response_format: { type: 'json_schema', json_schema: { name: 'wish', strict: true, schema: SCHEMA } } }),
    signal: AbortSignal.timeout(PATIENCE),
  })
  if (!r.ok) {
    console.warn(JSON.stringify({ event: 'groq_refused', model, status: r.status }))
    return null
  }
  const answer = Chat.safeParse(await r.json())
  return answer.success ? readWish(parse(answer.data.choices[0].message.content), q.choices, KNOWN) : null
}

async function cloudflare(c: Ctx, q: Question): Promise<Understood | null> {
  const answer: unknown = await c.env.AI.run('@cf/openai/gpt-oss-20b', { messages: messages(q), temperature: 0, max_tokens: 1200, reasoning_effort: 'low', response_format: { type: 'json_schema', json_schema: { name: 'wish', strict: true, schema: SCHEMA } } } as never, { signal: AbortSignal.timeout(PATIENCE) })
  const chat = Chat.safeParse(answer)
  if (chat.success) return readWish(parse(chat.data.choices[0].message.content), q.choices, KNOWN)
  const plain = z.object({ response: z.unknown() }).safeParse(answer)
  if (!plain.success) return null
  return readWish(typeof plain.data.response === 'string' ? parse(plain.data.response) : plain.data.response, q.choices, KNOWN)
}

/** The first service that answers properly. Each has its own daily limit, so that nothing is ever billed. */
async function ask(c: Ctx, q: Question): Promise<{ wish: Understood; by: 'groq' | 'cloudflare' } | null> {
  const attempt = async (job: () => Promise<Understood | null>) => {
    try {
      return await job()
    } catch (e) {
      console.warn(JSON.stringify({ event: 'assistant_failed', reason: e instanceof Error ? e.name : 'unknown' }))
      return null
    }
  }
  if (c.env.GROQ_API_KEY)
    for (const model of c.env.GROQ_MODELS.split(',')) {
      if (!(await allowance(c, `groq:${model}`, Number(c.env.ASSISTANT_GROQ_DAY)))) continue
      const wish = await attempt(() => groq(c, model, q))
      if (wish) return { wish, by: 'groq' }
    }
  if (c.env.AI && (await allowance(c, 'cloudflare', Number(c.env.ASSISTANT_CLOUDFLARE_DAY)))) {
    const wish = await attempt(() => cloudflare(c, q))
    if (wish) return { wish, by: 'cloudflare' }
  }
  return null
}

export const assistant = new Hono<App>().post('/', async (c) => {
  const q = Question.safeParse(await readJson(c, 8000))
  if (!q.success) throw new Refusal(400, 'incomplete')
  // The rules come before any AI, and do not count as a use.
  const worry = concern(q.data.message)
  if (worry) return c.json({ health: worry })
  await spend(c, 'assistant')
  const answer = await ask(c, q.data)
  if (!answer) throw new Refusal(503, 'no_ai')
  if (answer.wish.health) return c.json({ health: 'health' })
  return c.json(answer)
})
