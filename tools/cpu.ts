/**
 * How long the server computes for each kind of request: the free offer of Cloudflare allows 10 ms.
 * Reads the processor time of the local Workers runtime, so waiting does not count. The database and wrangler's own relays run in the
 * same process: "health", which does next to nothing, says how much they take, and the second column leaves that out.
 *
 *   cd apps/api && npx wrangler dev --local --port 4392 --infer-origin-from-routes=false --var ORIGIN:http://localhost:4392
 *   npx tsx tools/cpu.ts [http://localhost:4392]
 *
 * Start with a new database: the limits of the day hold here too. Linux only (/proc).
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { Passkey } from '../apps/api/test/device'
import { SEND } from '../packages/coach/src/sync'

const site = process.argv[2] ?? 'http://localhost:4392'
const TIMES = Number(process.env.TIMES ?? 100)
const door = /pid=(\d+)/.exec(execFileSync('ss', ['-ltnpH', `sport = :${new URL(site).port}`], { encoding: 'utf8' }))?.[1]
if (!door) throw new Error(`Nothing listens on ${site}`)
// wrangler starts two runtimes: one that receives the requests, one that runs our code.
const ps = (...more: string[]) => execFileSync('ps', ['--no-headers', ...more], { encoding: 'utf8' }).trim()
const pid = ps('-o', 'pid,comm', '--ppid', ps('-o', 'ppid', '-p', door)).split('\n').map((l) => l.trim().split(/\s+/)).find(([id, name]) => name === 'workerd' && id !== door)?.[0]
if (!pid) throw new Error('The runtime of wrangler was not found')
const TICK = 1000 / Number(execFileSync('getconf', ['CLK_TCK'], { encoding: 'utf8' }))
/** Milliseconds of processor time since the process began. */
const spent = () => {
  const f = fs.readFileSync(`/proc/${pid}/stat`, 'utf8').split(') ')[1]!.split(' ')
  return (Number(f[11]) + Number(f[12])) * TICK
}

let visitor = 0
interface Answer { status: number; body: unknown; cookie: string }
async function ask(method: string, path: string, body?: unknown, cookie = ''): Promise<Answer> {
  visitor++
  const r = await fetch(site + path, { method, headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', origin: site, cookie, 'cf-connecting-ip': `10.${process.pid % 250}.${Math.floor(visitor / 250)}.${(visitor % 250) + 1}` }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) })
  const text = await r.text()
  if (r.status >= 400) throw new Error(`${path}: ${r.status} ${text.slice(0, 200)}`)
  let read: unknown = null
  try { read = text ? JSON.parse(text) : null } catch { /* a stream of events, or a page */ }
  return { status: r.status, body: read, cookie: r.headers.getSetCookie().map((c) => c.split(';')[0]!).filter((c) => !c.endsWith('=')).join('; ') }
}
let floor = 0
async function measure(name: string, job: (i: number) => Promise<unknown>, requests = 1, times = TIMES) {
  // The first ones aside: a server that has just started still compiles.
  for (let i = 0; i < 20; i++) await job(-1 - i)
  const before = spent()
  for (let i = 0; i < times; i++) await job(i)
  const each = (spent() - before) / times / requests
  floor ||= each
  console.log(`${name.padEnd(28)}${each.toFixed(1).padStart(7)} ms${(each - floor).toFixed(1).padStart(8)} ms`)
}
console.log(`${''.padEnd(28)}${'in all'.padStart(10)}${'its own'.padStart(11)}`)
const key = new Passkey(site)
const created = async (k: Passkey) => {
  const o = await ask('POST', '/api/account/create/options', { age15: true })
  return ask('POST', '/api/account/create', k.create(o.body as { challenge: string }), o.cookie)
}
const { cookie } = await created(key)
const call = (name: string, args: unknown) => ask('POST', '/mcp', { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } })
await measure('health', () => ask('GET', '/api/health'))
await measure('account: create', () => created(new Passkey(site)), 2)
await measure('account: sign in', async () => { const o = await ask('POST', '/api/account/enter/options', {}); await ask('POST', '/api/account/enter', key.enter(o.body as { challenge: string }), o.cookie) }, 2)
await measure('account: read', () => ask('GET', '/api/account', undefined, cookie))
/** A usual session: six exercises of four sets. */
const workout = (minutes: number) => ({ at: '2026-01-01T10:00', name: 'Legs and back', minutes, done: Array.from({ length: 6 }, (_, e) => ({ slug: `exercise-${e}`, name: `Exercise ${e}`, sets: Array.from({ length: 4 }, (_, k) => ({ kind: 'work', weight: 60 + k, reps: 8, effort: 8 })) })) })
await measure('sync: nothing new', () => ask('POST', '/api/sync', { since: 1e9, changes: [] }, cookie))
// The most that a device sends at once, and a usual evening. Fewer times: all visitors together may save 6,000 documents a day.
for (const n of [1, 10, SEND]) {
  let rev = 0
  await measure(`sync: ${n} sessions`, async (i) => {
    const changes = Array.from({ length: n }, (_, k) => ({ id: `${n}-${k}`, kind: 'session', data: workout(100 + i), changed: Date.now(), base: rev }))
    rev = ((await ask('POST', '/api/sync', { since: rev, changes }, cookie)).body as { rev: number }).rev
  }, 1, Math.min(TIMES, 60))
}
await measure('MCP: list of the tools', () => ask('POST', '/mcp', { jsonrpc: '2.0', id: 1, method: 'tools/list' }))
await measure('MCP: search', (i) => call('search_exercises', { query: ['squat', 'dos', 'pompe', 'hamstring stretch'][Math.abs(i) % 4], language: i % 2 ? 'fr' : 'en' }))
await measure('MCP: one exercise', () => call('get_exercise', { slug: 'push-up' }))
await measure('MCP: alternatives', () => call('find_alternatives', { slug: 'push-up' }))
await measure('MCP: programme', (i) => call('build_programme', { goal: 'muscle', level: 'beginner', days: 1 + (Math.abs(i) % 4), minutes: 45, equipment: ['dumbbell', 'bench'] }))
