/** Movepedia for AI agents, over the Model Context Protocol. Read only, no account, no key. */
import { build, duration, GOALS } from '@movepedia/coach/program'
import { concern } from '@movepedia/coach/safety'
import { FREE } from '@movepedia/data/catalogue'
import { lookup } from '@movepedia/data/lookup'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { z } from 'zod'
import { file, rows } from './catalogue'
import type { Ctx } from './env'

const NOTICE = 'Movepedia, CC BY 4.0. Written with the help of an AI from cited sources; the "review" field says whether a professional has checked a page. Not medical advice: do not build programmes for pain, injury, illness, pregnancy or people under 18.'
const language = z.enum(['en', 'fr']).default('en').describe('Language of the answer')
const slug = z.string().regex(/^[a-z0-9-]{1,80}$/).describe('Identifier of an exercise, such as "push-up"')
const say = (value: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(value) }] })
const fail = (text: string) => ({ content: [{ type: 'text' as const, text }], isError: true })

function server(c: Ctx) {
  const site = c.env.ORIGIN
  const s = new McpServer({ name: 'movepedia', version: '1.0.0', title: 'Movepedia', websiteUrl: site }, { instructions: NOTICE })
  const readOnlyHint = true
  s.registerTool('search_exercises', {
    title: 'Search exercises',
    description: 'Finds exercises by name, muscle, equipment or movement. Every filter is optional.',
    inputSchema: {
      query: z.string().max(120).default('').describe('Words in English or French: a name, a muscle, a movement'),
      language,
      equipment: z.array(z.string().max(40)).max(60).optional().describe('Only exercises that need nothing beyond this list, for example ["dumbbell","bench"]. An empty list means no equipment. See list_vocabulary.'),
      muscle: z.string().max(40).optional().describe('Identifier of a muscle that must do most of the work, such as "glutes"'),
      practice: z.string().max(40).optional().describe('Identifier of a discipline, such as "yoga" or "pilates"'),
      level: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
      limit: z.int().min(1).max(50).default(10),
    },
    annotations: { readOnlyHint, openWorldHint: false },
  }, async ({ query, language, equipment, muscle, practice, level, limit }) => {
    const own = equipment && new Set([...equipment, ...FREE])
    const found = lookup(await rows(c, language), query, language, (e) => (!own || e.equipment.every((x) => own.has(x))) && (!muscle || e.primary.includes(muscle)) && (!practice || e.practices.includes(practice)) && (!level || e.level === level), limit)
    return say({ notice: NOTICE, exercises: found.map((e) => ({ slug: e.slug, name: e.name, level: e.level, equipment: e.equipment, muscles: e.primary, page: `${site}/${language}/exercises/${e.slug}/` })) })
  })
  s.registerTool('get_exercise', {
    title: 'Read one exercise',
    description: 'Everything about one exercise: steps, breathing, muscles, frequent mistakes with their correction, easier and harder versions, sources, and links to the 3D page and to an embeddable player.',
    inputSchema: { slug, language },
    annotations: { readOnlyHint, openWorldHint: false },
  }, async ({ slug, language }) => {
    const page = await file<{ exercise: Record<string, unknown> }>(c, `exercises/${slug}.json`)
    if (!page) return fail(`No exercise is called "${slug}". Use search_exercises first.`)
    return say({ notice: NOTICE, page: `${site}/${language}/exercises/${slug}/`, embed: `${site}/embed/?name=${slug}&lang=${language}`, exercise: speak(page.exercise, language) })
  })
  s.registerTool('find_alternatives', {
    title: 'Find alternatives',
    description: 'Exercises that do the same job as another one, with other equipment when possible.',
    inputSchema: { slug, language },
    annotations: { readOnlyHint, openWorldHint: false },
  }, async ({ slug, language }) => {
    const all = await file<Record<string, string[]>>(c, 'alternatives.json', true)
    const near = all?.[slug]
    if (!near) return fail(`No exercise is called "${slug}". Use search_exercises first.`)
    const known = new Map((await rows(c, language)).map(({ entry }) => [entry.slug, entry]))
    return say({ notice: NOTICE, alternatives: near.flatMap((x) => known.get(x) ?? []).map((e) => ({ slug: e.slug, name: e.name, level: e.level, equipment: e.equipment, page: `${site}/${language}/exercises/${e.slug}/` })) })
  })
  s.registerTool('list_vocabulary', {
    title: 'List muscles and equipment',
    description: 'Identifiers and names of the muscles, pieces of equipment, movements, disciplines and levels that the other tools use.',
    inputSchema: { language },
    annotations: { readOnlyHint, openWorldHint: false },
  }, async ({ language }) => {
    const names = await file<Record<string, Record<string, string>>>(c, `names.${language}.json`, true)
    return names ? say({ muscles: names.muscles, equipment: names.equipment, patterns: names.patterns, practices: names.practices, levels: names.levels }) : fail('The list is not available.')
  })
  s.registerTool('build_programme', {
    title: 'Build a training programme',
    description: 'Builds a balanced weekly programme for a healthy adult with published rules, not with an AI. Refuse to call it for someone who mentions pain, an injury, an illness, a pregnancy or an age under 18: they need a professional.',
    inputSchema: {
      goal: z.enum(GOALS),
      level: z.enum(['beginner', 'intermediate', 'advanced']),
      days: z.int().min(1).max(6).describe('Sessions a week'),
      minutes: z.int().min(15).max(90).describe('Length of one session'),
      equipment: z.array(z.string().max(40)).max(60).default([]).describe('What the person has, besides the floor, a wall and a chair'),
      quiet: z.boolean().default(false).describe('No jumps and no running on the spot'),
      situation: z.string().max(500).default('').describe('What the person said about their health, in their own words'),
      healthy_adult: z.boolean().describe('True only when the person has said that they are 18 or older, in good health and without pain'),
      language,
    },
    annotations: { readOnlyHint, openWorldHint: false },
  }, async ({ situation, healthy_adult, language, ...profile }) => {
    if (!healthy_adult || concern(situation)) return fail('No programme: this person should first ask a doctor or a physiotherapist which movements suit them. The pages of the exercises stay open to everyone.')
    const all = (await rows(c, language)).map((r) => r.entry)
    const bySlug = new Map(all.map((e) => [e.slug, e]))
    const plan = build(profile, all, { program: 'Movepedia', session: (kind, n) => `${n}. ${kind}` })
    return say({
      notice: NOTICE,
      weeks: plan.weeks,
      missing: plan.missing,
      sessions: plan.sessions.map((x) => ({
        name: x.name,
        minutes: Math.round(duration(x, bySlug) / 60),
        exercises: x.items.map((i) => ({ slug: i.slug, name: bySlug.get(i.slug)?.name, part: i.part, sets: i.sets, from: i.from, to: i.to, unit: i.unit, each_side: !!bySlug.get(i.slug)?.oneSided, rest_seconds: i.rest })),
      })),
      progress: 'When every set reaches the top of its range with good form in two sessions in a row, add a little weight or choose a harder version.',
    })
  })
  return s
}

/** Keeps one language out of { en, fr } wherever both are given. */
export function speak(value: unknown, language: 'en' | 'fr'): unknown {
  if (Array.isArray(value)) return value.map((v) => speak(v, language))
  if (!value || typeof value !== 'object') return value
  const o = value as Record<string, unknown>
  if ('en' in o && 'fr' in o) return speak(o[language], language)
  return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, speak(v, language)]))
}

export async function mcp(c: Ctx) {
  // One server for one request: nothing is shared between two agents.
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true, maxRequestBodySize: 100_000 })
  await server(c).connect(transport)
  return transport.handleRequest(c.req.raw)
}
