/** Limits that hold without knowing anyone: a fingerprint of the address, made with a secret that lasts one day. */
import type { MiddlewareHandler } from 'hono'
import { Refusal, today, type App, type Ctx } from './env'
import { code, sign } from './random'

/**
 * A home or a phone has one IPv4 address, but up to 256 networks of IPv6 addresses (a /56). Whoever holds hundreds of homes usually
 * holds the whole /48 around them, which has a limit of its own.
 */
export function networks(address: string): [home: string, around?: string] {
  if (!address.includes(':')) return [address]
  const [head, tail = ''] = address.toLowerCase().split('::')
  const left = head ? head.split(':') : []
  const right = tail ? tail.split(':') : []
  const all = address.includes('::') ? [...left, ...Array<string>(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right] : left
  const four = all.slice(0, 4).map((x) => x.padStart(4, '0'))
  const around = four.slice(0, 3).join(':')
  return [`${around}:${four[3]!.slice(0, 2)}`, around]
}
const place = (c: Ctx) => networks(c.req.header('cf-connecting-ip') ?? 'local')
/** Homes that a /48 may stand for. */
const HOMES = 5

/** The secret of today, read once by each copy of the server. */
let secret = { day: '', value: '' }
async function secretOf(c: Ctx, day: string) {
  if (secret.day !== day) {
    const read = () => c.env.DB.prepare('SELECT value FROM secret WHERE day = ?').bind(day).first<{ value: string }>()
    let row = await read()
    if (!row) {
      await c.env.DB.prepare('INSERT INTO secret (day, value) VALUES (?, ?) ON CONFLICT DO NOTHING').bind(day, code(52)).run()
      row = await read()
    }
    secret = { day, value: row!.value }
  }
  return secret.value
}

/**
 * Counts `n` uses for each of these, unless one of them would pass its limit: then nothing is counted and nothing is written.
 * The check and the count are one step, so many requests at once cannot pass together.
 */
async function count(db: D1Database, day: string, what: string, limits: [who: string, most: number][], n = 1) {
  const { results } = await db.prepare(`INSERT INTO quota (day, what, who, count) SELECT ?1, ?2, value ->> 0, ?4 FROM json_each(?3)
    WHERE NOT EXISTS (SELECT 1 FROM json_each(?3) AS each LEFT JOIN quota AS q ON q.day = ?1 AND q.what = ?2 AND q.who = each.value ->> 0 WHERE coalesce(q.count, 0) + ?4 > each.value ->> 1)
    ON CONFLICT (day, what, who) DO UPDATE SET count = count + excluded.count RETURNING who`).bind(day, what, JSON.stringify(limits), n).all()
  return results.length > 0
}

/**
 * What one visitor, then everybody together, may do in a day. The free plan stops all the databases of the owner after 100,000 rows
 * written in a day: api.test.ts measures what each line costs and checks that all of them together stay far below.
 */
export const DAY = {
  feedback: { each: 10, all: 300 },
  /** On their own, so that nobody can close this door by filling the other one. */
  danger: { each: 5, all: 300 },
  account: { each: 10, all: 400 },
  /** Sessions opened, with a passkey or with the recovery code. */
  enter: { each: 30, all: 800 },
  /** Recovery codes tried. */
  recover: { each: 10, all: 600 },
  /** Passkeys and recovery codes added to an account that is open. */
  key: { each: 20, all: 200 },
  vote: { each: 60, all: 500 },
  /** No more than the free answers of all the models together: see ASSISTANT_* in wrangler.jsonc. */
  assistant: { each: 5, all: 300 },
  /** Documents sent, and two for each request. Years of sessions go up in a few days: until then they are safe on the device. */
  sync: { each: 1000, all: 6000 },
  /** Long lists of documents, read by a device that is new or comes back after a while. */
  page: { each: 200, all: 2000 },
} as const
/** A part of a daily allowance, for this visitor and for everybody. */
export async function spend(c: Ctx, what: keyof typeof DAY, n = 1) {
  const { each, all } = DAY[what]
  const day = today()
  const key = await secretOf(c, day)
  const [home, around] = await Promise.all(place(c).map(async (x) => (await sign(key, x!)).slice(0, 32)))
  if (await count(c.env.DB, day, what, [[home!, each], ...(around ? [[around, HOMES * each] as [string, number]] : []), ['*', all]], n)) return
  const total = await c.env.DB.prepare("SELECT count FROM quota WHERE day = ? AND what = ? AND who = '*'").bind(day, what).first<{ count: number }>()
  throw new Refusal(429, (total?.count ?? 0) + n > all ? 'day_limit' : 'visitor_limit')
}
/** One use of something shared by everybody. */
export const allowance = (c: Ctx, what: string, all: number) => count(c.env.DB, today(), what, [['*', all]])

/** The first door, before anything touches the database. */
const door = (which: 'PER_MINUTE' | 'COUNTS'): MiddlewareHandler<App> => async (c, next) => {
  const { success } = await c.env[which].limit({ key: place(c)[0] })
  if (!success) throw new Refusal(429, 'slow_down')
  await next()
}
export const perMinute = door('PER_MINUTE')
export const counts = door('COUNTS')

/** Only the pages of this site may change something. Browsers always say where such a request comes from. */
export const ownPages: MiddlewareHandler<App> = async (c, next) => {
  if (c.req.method !== 'GET' && c.req.method !== 'HEAD') {
    if (c.req.header('origin') !== c.env.ORIGIN) throw new Refusal(403, 'other_site')
    if (c.req.header('content-type')?.split(';')[0] !== 'application/json') throw new Refusal(400, 'not_json')
  }
  await next()
}

/** Reads a small JSON body. The size is checked while it arrives, not only when it is announced. */
export async function readJson(c: Ctx, most: number): Promise<unknown> {
  if (Number(c.req.header('content-length') ?? 0) > most) throw new Refusal(413, 'too_large')
  const reader = c.req.raw.body?.getReader()
  if (!reader) throw new Refusal(400, 'empty')
  const parts: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > most) {
      await reader.cancel()
      throw new Refusal(413, 'too_large')
    }
    parts.push(value)
  }
  const whole = new Uint8Array(size)
  let at = 0
  for (const p of parts) {
    whole.set(p, at)
    at += p.byteLength
  }
  try {
    return JSON.parse(new TextDecoder().decode(whole))
  } catch {
    throw new Refusal(400, 'not_json')
  }
}
