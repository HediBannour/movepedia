/** Sends what changed here and brings what changed elsewhere. Runs only on devices where somebody opened an account. */
import { LOCAL, portion, same, SyncAnswer } from '@movepedia/coach/sync'
import { api, codeOf, Refused } from './api'
import { changeEach, every, meta, setMeta, watch } from './store'

const FLAG = 'movepedia:account'
export const signed = () => {
  try { return localStorage.getItem(FLAG) === '1' } catch { return false }
}
const setSigned = (on: boolean) => {
  try { if (on) localStorage.setItem(FLAG, '1'); else localStorage.removeItem(FLAG) } catch { /* This window forgets at closing. */ }
}

export interface State { at: number | null; busy: boolean; error: string | null; refused: number }
let state: State = { at: null, busy: false, error: null, refused: 0 }
const listeners = new Set<(s: State) => void>()
const tell = (next: Partial<State>) => {
  state = { ...state, ...next }
  listeners.forEach((f) => f(state))
}
export function follow(f: (s: State) => void) {
  listeners.add(f)
  f(state)
  return () => void listeners.delete(f)
}

/** The account that the documents of this device belong to. It stays after signing out. */
const OWNER = 'owner'
/**
 * How many documents here do not come from the account that opens: nothing may leave before their owner has decided. An account that has
 * just been created is made for what this device already holds, unless that belongs to another account.
 */
export async function strangers(tag: string, created = false): Promise<number> {
  const owner = await meta<string>(OWNER)
  return owner === tag || (created && !owner) ? 0 : (await every()).filter((d) => !d.deleted && !LOCAL.includes(d.kind)).length
}

/** Everything here becomes new again: another account may be opened next. */
async function restart() {
  await setMeta('rev', 0)
  await changeEach(null, (_, d) => (d && !d.deleted ? { ...d, rev: undefined, dirty: true } : null))
}
export async function begin(tag: string) {
  await setMeta(OWNER, tag)
  await restart()
  setSigned(true)
  await sync()
}
export async function end() {
  setSigned(false)
  tell({ at: null, error: null, refused: 0 })
  await restart()
}

const waiting = async () => (await every()).filter((d) => d.dirty && !LOCAL.includes(d.kind))
async function step(): Promise<boolean> {
  const since = (await meta<number>('rev')) ?? 0
  const all = await waiting()
  const sent = new Map(portion(all).map((d) => [d.id, d]))
  const answer = SyncAnswer.parse(await api<unknown>('POST', '/sync', { since, changes: [...sent.values()].map(({ id, kind, data, changed, deleted, rev }) => ({ id, kind, data, changed, deleted: !!deleted, base: rev ?? 0 })) }))
  const found = new Map(answer.docs.map((d) => [d.id, d]))
  const refused = new Set(answer.refused)
  await changeEach([...new Set([...sent.keys(), ...found.keys()])], (id, here) => {
    const mine = sent.get(id)
    const theirs = found.get(id)
    // Somebody wrote here while the request was on its way.
    const later = here?.dirty && here.changed !== mine?.changed
    if (theirs) {
      if (later) return mine && theirs.deleted === !!mine.deleted && same(theirs.data, mine.data) ? { ...here, rev: theirs.rev } : here
      return theirs.deleted ? null : { id, kind: theirs.kind, data: theirs.data, changed: theirs.changed, rev: theirs.rev }
    }
    if (!here || later) return here
    if (here.deleted) return null
    return { ...here, dirty: false }
  })
  await setMeta('rev', answer.rev)
  if (refused.size) tell({ refused: state.refused + refused.size })
  return answer.more || all.length > sent.size
}
/** A long log takes many small requests: when the server asks to slow down, the rest follows a little later. */
async function patient(tries = 5): Promise<boolean> {
  try {
    return await step()
  } catch (e) {
    if (!tries || !(e instanceof Refused && e.code === 'slow_down')) throw e
    await new Promise((done) => setTimeout(done, 15_000))
    return patient(tries - 1)
  }
}
/** Everything the account holds, for the reader's own file. */
export async function held() {
  const docs: SyncAnswer['docs'] = []
  for (let since = 0, more = true; more;) {
    const answer = SyncAnswer.parse(await api<unknown>('POST', '/sync', { since, changes: [] }))
    docs.push(...answer.docs)
    ;({ rev: since, more } = answer)
  }
  return docs
}

/** Nothing more is asked by itself before this moment. */
interface Later { until: number; error: string }

async function run() {
  if (!signed()) return
  tell({ busy: true, error: null })
  try {
    for (let i = 0; i < 400 && (await patient()); i++);
    const at = Date.now()
    await setMeta('synced', at)
    await setMeta('later', null)
    tell({ at, busy: false })
  } catch (e) {
    if (e instanceof Refused && e.status === 401) {
      setSigned(false)
      await restart()
    }
    // The limits of the day start again at midnight in London, like those of the server.
    const error = codeOf(e)
    if (error === 'visitor_limit' || error === 'day_limit') await setMeta('later', { until: new Date().setUTCHours(24, 0, 0, 0), error } satisfies Later)
    tell({ busy: false, error })
  }
}
/** One at a time, also between two tabs. */
let running: Promise<void> | null = null
export function sync() {
  running ??= (navigator.locks ? navigator.locks.request('movepedia-sync', () => run()) : run()).finally(() => { running = null }) as Promise<void>
  return running
}

/** Reading page after page does not ask the server each time. Loading a page again does. */
const PAUSE = 2 * 60_000
let started = false
/** Called by every page. Does nothing without an account. */
export function keepInStep() {
  if (started || !signed()) return
  started = true
  const look = async (now = false) => {
    const [at = 0, later] = [await meta<number>('synced'), await meta<Later | null>('later')]
    const wait = !!later && Date.now() < later.until
    if (!state.busy) tell({ at: at || null, error: wait ? later.error : state.error })
    if (now || (!wait && (Math.abs(Date.now() - at) > PAUSE || (await waiting()).length))) await sync()
  }
  const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
  void look(visit?.type === 'reload')
  let timer = 0
  watch(() => {
    if (state.busy) return
    clearTimeout(timer)
    timer = window.setTimeout(() => void look(), 2500)
  })
  addEventListener('online', () => void look(true))
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void look() })
}
