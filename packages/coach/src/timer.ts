/** Intervals. The place in the plan is always worked out from the clock, never by adding up ticks: a screen that sleeps loses nothing. */

export type StepKind = 'ready' | 'work' | 'rest' | 'pause'
export interface Step { kind: StepKind; seconds: number; round: number; block: number }
export interface Intervals { ready: number; work: number; rest: number; rounds: number; blocks: number; pause: number }

export function steps({ ready, work, rest, rounds, blocks, pause }: Intervals): Step[] {
  const list: Step[] = []
  if (ready) list.push({ kind: 'ready', seconds: ready, round: 0, block: 0 })
  for (let block = 1; block <= blocks; block++) {
    for (let round = 1; round <= rounds; round++) {
      list.push({ kind: 'work', seconds: work, round, block })
      if (rest && round < rounds) list.push({ kind: 'rest', seconds: rest, round, block })
    }
    if (pause && block < blocks) list.push({ kind: 'pause', seconds: pause, round: rounds, block })
  }
  return list
}
export const length = (list: Step[]) => list.reduce((n, s) => n + s.seconds, 0)

export interface Place { index: number; step: Step; /** Milliseconds. */ left: number; done: false }
export function at(list: Step[], elapsed: number): Place | { done: true } {
  let start = 0
  for (const [index, step] of list.entries()) {
    const end = start + step.seconds * 1000
    if (elapsed < end) return { index, step, left: end - Math.max(elapsed, start), done: false }
    start = end
  }
  return { done: true }
}

/** A clock that can be paused. `now` is the time of the device in milliseconds. */
export interface Clock { started: number | null; kept: number }
export const still: Clock = { started: null, kept: 0 }
export const elapsed = (c: Clock, now: number) => c.kept + (c.started === null ? 0 : Math.max(0, now - c.started))
export const run = (c: Clock, now: number): Clock => (c.started === null ? { ...c, started: now } : c)
export const hold = (c: Clock, now: number): Clock => ({ started: null, kept: elapsed(c, now) })

export const PRESETS: Record<string, Intervals> = {
  tabata: { ready: 10, work: 20, rest: 10, rounds: 8, blocks: 1, pause: 0 },
  even: { ready: 10, work: 30, rest: 30, rounds: 10, blocks: 1, pause: 0 },
  circuit: { ready: 10, work: 40, rest: 20, rounds: 6, blocks: 3, pause: 90 },
  minute: { ready: 10, work: 60, rest: 0, rounds: 10, blocks: 1, pause: 0 },
}

export const clock = (ms: number, tenths = false) => {
  const s = Math.floor(ms / 1000)
  const [h, m, r] = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
  const two = (x: number) => String(x).padStart(2, '0')
  return `${h ? `${h}:${two(m)}` : m}:${two(r)}${tenths ? `.${Math.floor((ms % 1000) / 100)}` : ''}`
}
