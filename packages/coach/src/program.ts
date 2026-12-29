/**
 * Builds programmes with rules that anyone can read. No AI, no network: the same answers always give the same programme.
 * The caller must refuse people who declare pain, an injury, an illness or a pregnancy before calling `build` (see safety.ts).
 */
import type { Entry } from '@movepedia/data/catalogue'
import { FREE, offered } from '@movepedia/data/catalogue'
import { z } from './z'

export const GOALS = ['health', 'strength', 'muscle', 'endurance', 'mobility'] as const
export type Goal = (typeof GOALS)[number]
const LEVELS = ['beginner', 'intermediate', 'advanced'] as const

export const Profile = z.strictObject({
  goal: z.enum(GOALS),
  level: z.enum(LEVELS),
  days: z.int().min(1).max(6),
  minutes: z.int().min(15).max(90),
  /** Equipment that is there, besides the floor, a wall and a chair. */
  equipment: z.array(z.string().max(40)).max(60),
  /** No jumps and no running on the spot: neighbours, small rooms. */
  quiet: z.boolean().default(false),
  /** Exercises that must not come back. */
  skip: z.array(z.string().max(80)).max(200).default([]),
  /** Exercises that should come first when they fit. */
  prefer: z.array(z.string().max(80)).max(60).default([]),
  /** Another number gives another choice among equally good exercises. */
  seed: z.int().min(0).max(1e6).default(0),
})
export type Profile = z.infer<typeof Profile>

export type Part = 'warmup' | 'main' | 'extra' | 'cardio' | 'loose'
export const Item = z.strictObject({
  slug: z.string().max(80),
  part: z.enum(['warmup', 'main', 'extra', 'cardio', 'loose']),
  sets: z.int().min(1).max(20),
  /** Repetitions, or seconds when `unit` is "seconds". Each side counts for itself. */
  from: z.int().min(1).max(7200),
  to: z.int().min(1).max(7200),
  unit: z.enum(['reps', 'seconds']),
  /** Seconds between two sets. */
  rest: z.int().min(0).max(900),
  /** The job of this exercise in the session, for the explanation. */
  job: z.string().max(24).optional(),
})
export type Item = z.infer<typeof Item>
export const Session = z.strictObject({ name: z.string().max(80), items: z.array(Item).max(40) })
export type Session = z.infer<typeof Session>
export const Program = z.strictObject({
  version: z.literal(1),
  name: z.string().max(120),
  weeks: z.int().min(1).max(52),
  sessions: z.array(Session).max(14),
  profile: Profile.optional(),
  /** Jobs that no available exercise could do. */
  missing: z.array(z.string().max(24)).max(20).default([]),
})
export type Program = z.infer<typeof Program>

type Job = 'knee' | 'hip' | 'push' | 'pull' | 'core' | 'calf' | 'shoulder' | 'biceps' | 'triceps' | 'side_hip' | 'jump' | 'balance' | 'carry'
/** The movements that can do each job, best first. */
export const JOBS: Record<Job, string[][]> = {
  knee: [['squat', 'lunge'], ['knee_extension']],
  hip: [['hinge', 'knee_flexion'], ['trunk_extension'], ['hip_abduction']],
  push: [['horizontal_push', 'vertical_push'], ['chest_fly']],
  pull: [['horizontal_pull', 'vertical_pull'], ['rear_delt']],
  core: [['trunk_stability', 'rotation', 'trunk_flexion', 'lateral_trunk']],
  calf: [['ankle']],
  shoulder: [['shoulder_raise', 'rear_delt', 'shoulder_rotation']],
  biceps: [['elbow_flexion']],
  triceps: [['elbow_extension']],
  side_hip: [['hip_abduction', 'hip_adduction']],
  jump: [['jump']],
  balance: [['balance']],
  carry: [['carry']],
}
/** What a job is there to train: a movement of the right kind that mostly works something else comes last. */
const TRAINS: Partial<Record<Job, string[]>> = {
  knee: ['quads', 'glutes'],
  hip: ['glutes', 'hamstrings', 'lower_back'],
  push: ['chest', 'front_delts', 'side_delts', 'triceps'],
  pull: ['lats', 'upper_back', 'rear_delts', 'biceps'],
  core: ['core', 'obliques'],
  calf: ['calves'],
}
/** A press or a pull that bends the elbow moves more weight than one with straight arms, such as a pullover. */
const WITH: Partial<Record<Job, string>> = { push: 'triceps', pull: 'biceps' }
/** The movements that a coach teaches first. They come before others that suit just as well. */
export const BASICS = new Set(['barbell-squat', 'dumbbell-goblet-squat', 'bodyweight-squat', 'machine-leg-press', 'forward-lunge', 'barbell-deadlift', 'barbell-romanian-deadlift', 'dumbbell-romanian-deadlift', 'glute-bridge', 'barbell-bench-press', 'dumbbell-bench-press', 'floor-press', 'push-up', 'barbell-overhead-press', 'standing-dumbbell-overhead-press', 'barbell-bent-over-row', 'dumbbell-single-arm-row', 'machine-seated-cable-row', 'inverted-row', 'pull-ups', 'lat-pulldown', 'front-plank-on-elbows', 'dead-bug', 'elbow-side-plank'])
/** Every week of a strength programme has at least one of each, when the equipment allows it. */
export const BALANCED: Job[] = ['knee', 'hip', 'push', 'pull', 'core']

const WHOLE: Job[][] = [
  ['knee', 'push', 'pull', 'hip', 'core', 'shoulder', 'calf', 'biceps', 'triceps', 'side_hip', 'core', 'carry'],
  ['hip', 'pull', 'push', 'knee', 'core', 'biceps', 'triceps', 'shoulder', 'side_hip', 'calf', 'core', 'balance'],
  ['push', 'knee', 'hip', 'pull', 'core', 'side_hip', 'shoulder', 'triceps', 'biceps', 'calf', 'core', 'balance'],
]
const LOWER: Job[] = ['knee', 'hip', 'knee', 'hip', 'core', 'calf', 'side_hip', 'core', 'balance', 'knee', 'calf']
const UPPER: Job[] = ['push', 'pull', 'push', 'pull', 'core', 'shoulder', 'biceps', 'triceps', 'shoulder', 'core', 'pull']

function week(days: number): { name: 'whole' | 'lower' | 'upper'; jobs: Job[] }[] {
  const whole = (i: number) => ({ name: 'whole' as const, jobs: WHOLE[i % 3] })
  const [lower, upper] = [{ name: 'lower' as const, jobs: LOWER }, { name: 'upper' as const, jobs: UPPER }]
  if (days <= 3) return Array.from({ length: days }, (_, i) => whole(i))
  if (days === 4) return [lower, upper, lower, upper]
  if (days === 5) return [lower, upper, whole(0), lower, upper]
  return [lower, upper, lower, upper, lower, upper]
}

interface Dose { sets: number; from: number; to: number; rest: number }
const REPS: Record<Goal, { main: Dose; extra: Dose }> = {
  health: { main: { sets: 2, from: 8, to: 12, rest: 75 }, extra: { sets: 2, from: 10, to: 15, rest: 60 } },
  strength: { main: { sets: 3, from: 4, to: 6, rest: 150 }, extra: { sets: 2, from: 8, to: 10, rest: 90 } },
  muscle: { main: { sets: 3, from: 8, to: 12, rest: 90 }, extra: { sets: 2, from: 10, to: 15, rest: 60 } },
  endurance: { main: { sets: 2, from: 12, to: 20, rest: 45 }, extra: { sets: 2, from: 15, to: 20, rest: 40 } },
  mobility: { main: { sets: 2, from: 8, to: 12, rest: 30 }, extra: { sets: 2, from: 8, to: 12, rest: 30 } },
}
const HOLD: Record<Profile['level'], [number, number]> = { beginner: [15, 30], intermediate: [30, 45], advanced: [40, 60] }
const STRETCH: [number, number] = [30, 60]

/** A repetition of a movement without a film. */
export const PER_REP = 3.5
/** To put a weight down, move and get ready. */
export const CHANGE = 40
/** One repetition, as the film shows it. Small hops go fast, but nobody starts and ends a set in no time. */
const beat = (e?: Entry) => Math.max(1.5, e?.seconds ?? PER_REP)

/** Length of one exercise with its rests, in seconds. */
export function seconds(item: Item, e?: Entry) {
  const middle = (item.from + item.to) / 2
  const set = (item.unit === 'reps' ? middle * beat(e) : middle) * (e?.oneSided && item.part !== 'cardio' ? 2 : 1)
  return item.sets * set + (item.sets - 1) * item.rest + CHANGE
}
export const duration = (s: Session, bySlug: Map<string, Entry>) => s.items.reduce((n, i) => n + seconds(i, bySlug.get(i.slug)), 0)

const noisy = (e: Entry) => e.pattern === 'jump' || e.cautions.includes('impact') || /slam|throw|toss/.test(e.slug)
/** Weights and machines that can be made heavier. */
const HEAVY = new Set(['barbell', 'dumbbell', 'kettlebell', 'machine', 'cable', 'smith_machine', 'trap_bar', 'ez_bar', 'plate', 'landmine', 'band'])
/** Where the body itself is the weight. */
const BARS = new Set(['pullup_bar', 'dip_bars', 'rings'])
const rank = (level: Entry['level']) => LEVELS.indexOf(level)

const several = (n: number) => ({ from: n, to: n })

/** A small, repeatable number between 0 and 1 from a text. */
function chance(text: string) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  h = Math.imul(h ^ (h >>> 15), 2246822507)
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296
}

/** Activities that can be kept up for a whole session, at a pace that lets you talk. */
export const STEADY = new Set(['brisk-walking', 'hiking', 'nordic-walking', 'rucking', 'run-walk-intervals', 'long-run', 'trail-run', 'treadmill-run', 'incline-treadmill-walk', 'elliptical', 'stair-climber', 'indoor-cycling-spin-bike', 'steady-state-ride', 'recumbent-bike', 'steady-state-rowing-machine', 'ski-ergometer', 'freestyle-swim', 'backstroke-swim', 'breaststroke-swim', 'sidestroke', 'deep-water-running', 'water-walking'])
/** Activities that suit one or two hard minutes, again and again. */
export const HARD = new Set(['running-intervals', 'hill-climb-repeats', 'fartlek-run', 'cycling-intervals', 'rowing-intervals', 'jump-rope', 'swim-sprint-intervals'])
/** Goals that make an exercise count as strength work: a gentle twist also turns the trunk, but does not train it. */
const WORK = ['strength', 'muscle', 'endurance', 'power', 'conditioning', 'balance']

/** The exercises that this person can do. */
export function pool(profile: Profile, all: Entry[]) {
  return all.filter((e) => offered(e) && able(profile)(e) && !(profile.quiet && noisy(e)))
}
function able(profile: Profile) {
  const own = new Set([...profile.equipment, ...FREE])
  const skip = new Set(profile.skip)
  return (e: Entry) => e.animated && !e.flags.length && !e.audience.length && !skip.has(e.slug) && e.equipment.every((x) => own.has(x)) && rank(e.level) <= rank(profile.level)
}

export function build(input: z.input<typeof Profile>, all: Entry[], names: { program: string; session: (kind: string, n: number) => string }): Program {
  const profile = Profile.parse(input)
  const own = pool(profile, all)
  const training = own.filter((e) => e.goals.some((g) => WORK.includes(g)))
  const possible = all.filter(able(profile))
  const bySlug = new Map(all.map((e) => [e.slug, e]))
  const uses = new Map<string, number>()
  /** How often each kind of movement was the main work of a session, over the week. */
  const kinds = new Map<string, number>()
  const prefer = new Set(profile.prefer)
  const missing = new Set<string>()
  const budget = profile.minutes * 60

  /** The best exercise for a job that is not in this session yet. */
  const pick = (groups: string[][], from: Entry[], taken: Set<string>, tired: Map<string, number>, want: (e: Entry) => number, session: number) => {
    const done = new Set([...taken].map((slug) => bySlug.get(slug)!.pattern))
    for (const patterns of groups) {
      let best: Entry | null = null
      let top = -Infinity
      for (const e of from) {
        if (!patterns.includes(e.pattern) || taken.has(e.slug)) continue
        const score =
          3 * +e.common +
          4 * +prefer.has(e.slug) -
          2.2 * (uses.get(e.slug) ?? 0) -
          e.primary.reduce((n, m) => n + 0.7 * (tired.get(m) ?? 0), 0) -
          // A squat and a lunge, a row and a pull-up: two ways of doing a job are better than one done twice.
          1.5 * +(patterns.length > 1 && done.has(e.pattern)) -
          // Over the week too: after a press overhead, the next session presses forward.
          1.5 * +(patterns.length > 1) * (kinds.get(e.pattern) ?? 0) +
          want(e) +
          1.5 * chance(`${profile.seed}/${session}/${e.slug}`)
        if (score > top) [best, top] = [e, score]
      }
      if (best) return best
    }
    return null
  }

  const item = (e: Entry, part: Part, dose: Dose, job?: string): Item => {
    if (e.measure === 'time') {
      const [from, to] = e.pattern === 'stretch' || part === 'loose' ? STRETCH : HOLD[profile.level]
      return { slug: e.slug, part, sets: dose.sets, from, to, unit: 'seconds', rest: Math.min(dose.rest, 60), job }
    }
    // Few repetitions only make sense with a load that can grow, or with a movement that is hard by itself.
    const light = !e.equipment.some((x) => HEAVY.has(x))
    const hard = light && e.cautions.includes('hard')
    const easy = profile.level === 'beginner' && dose.from < 8
    const [low, high] = hard ? [3, 6] : light || easy ? [Math.max(8, dose.from), Math.max(12, dose.to)] : [dose.from, dose.to]
    // A get-up or a sun salutation takes much longer than a squat: a set still ends after a minute or so.
    const most = Math.max(1, Math.floor(80 / beat(e)))
    const [from, to] = high <= most ? [low, high] : [Math.min(low, Math.max(1, Math.round(most * 0.6))), most]
    return { slug: e.slug, part, sets: dose.sets, from, to, unit: 'reps', rest: light ? Math.min(dose.rest, 90) : dose.rest, job }
  }
  const cost = (i: Item) => seconds(i, bySlug.get(i.slug))
  const total = (items: Item[]) => items.reduce((n, i) => n + cost(i), 0)

  const warmup = (taken: Set<string>, session: number, share = 0.13): Item[] => {
    const time = Math.min(600, Math.max(150, budget * share))
    const items: Item[] = []
    // The easy steps of a dance class warm up as well as anything else.
    const fit = possible.filter((e) => e.goals.includes('warmup') && e.level === 'beginner' && ['mobility', 'balance', 'stretch', 'locomotion', 'jump'].includes(e.pattern) && e.equipment.every((x) => FREE.has(x)) && !(profile.quiet && noisy(e)) && (offered(e) || (e.practices.includes('dance') && !e.cautions.includes('space'))))
    const order = fit.map((e) => ({ e, s: +e.common + 1.5 * chance(`${profile.seed}/w${session}/${e.slug}`) - 0.4 * (uses.get(e.slug) ?? 0) })).sort((a, b) => b.s - a.s)
    for (const { e } of order) {
      if (total(items) >= time || items.length >= 5) break
      if (taken.has(e.slug)) continue
      const next: Item = e.measure === 'time' ? { slug: e.slug, part: 'warmup', sets: 1, from: 30, to: 30, unit: 'seconds', rest: 0 } : { slug: e.slug, part: 'warmup', sets: 1, ...several(Math.min(10, Math.max(1, Math.round(40 / beat(e))))), unit: 'reps', rest: 0 }
      items.push(next)
      taken.add(e.slug)
      uses.set(e.slug, (uses.get(e.slug) ?? 0) + 1)
    }
    return items
  }

  /** Brings a session to the wanted length: more or fewer sets first, then the rests. */
  const fit = (items: Item[], most: { main: number; extra: number; loose: number }) => {
    const limit = (i: Item) => (i.part === 'main' ? most.main : i.part === 'extra' ? most.extra : i.part === 'loose' ? most.loose : 1)
    const change = items.filter((i) => i.part !== 'warmup' && i.part !== 'cardio')
    // The main exercises carry the goal: they reach four sets before the others reach three.
    const full = (i: Item) => i.sets / limit(i) - 0.25 * +(i.part === 'main')
    for (let guard = 0; guard < 60; guard++) {
      const gap = budget - total(items)
      const grow = change.filter((i) => i.sets < limit(i)).sort((a, b) => full(a) - full(b))[0]
      if (!grow) break
      grow.sets++
      if (Math.abs(budget - total(items)) > Math.abs(gap)) {
        grow.sets--
        break
      }
    }
    for (let guard = 0; guard < 60 && total(items) > budget * 1.04; guard++) {
      const less = change.filter((i) => i.sets > 1).sort((a, b) => b.sets - a.sets || cost(b) - cost(a))[0]
      if (less) less.sets--
      else if (change.length > 4) items.splice(items.indexOf(change.pop()!), 1)
      else break
    }
    // What is left goes into the rests, within reason.
    const rests = change.reduce((n, i) => n + i.sets - 1, 0)
    if (rests) {
      const each = (budget - total(items)) / rests
      for (const i of change) i.rest = Math.round(Math.min(i.rest * 1.5, Math.max(i.rest * 0.7, i.rest + each)) / 5) * 5
    }
    return items
  }

  /** How well an exercise does a job for this person, besides being well known and not yet done this week. */
  const suits = (job: Job) => (e: Entry) => {
    const loaded = e.equipment.some((x) => HEAVY.has(x))
    const gap = rank(profile.level) - rank(e.level)
    const grow = profile.goal === 'strength' || profile.goal === 'muscle'
    const has = (...cautions: string[]) => cautions.some((c) => e.cautions.includes(c))
    const hung = !loaded && e.equipment.some((x) => BARS.has(x))
    // A band pulls hardest where the movement ends, and the trunk needs little: elsewhere, real weights come first.
    let score = !grow ? 0 : job === 'core' ? +(loaded || hung) : loaded ? (e.equipment.includes('band') ? 2 : 4) : hung ? 3 : 0
    // Few repetitions ask for a weight that can become very heavy.
    if (profile.goal === 'strength' && profile.level !== 'beginner' && e.equipment.includes('barbell')) score += 1
    score += 1.2 * +BASICS.has(e.slug)
    // What a beginner does without a load no longer trains anyone else; with a load, it can always be made heavier.
    score -= loaded || hung ? 0.8 * gap : 2 * gap
    // Legs, pushes and pulls grow stronger by moving: a pose held still comes after everything that moves.
    if (e.measure === 'time' && job !== 'core' && job !== 'balance') score -= 3
    if (e.practices.includes('yoga') || !e.goals.some((g) => g === 'strength' || g === 'muscle' || g === job)) score -= 3
    if (TRAINS[job] && !e.primary.some((m) => TRAINS[job]!.includes(m))) score -= 3
    if (WITH[job] && ![...e.primary, ...e.secondary].includes(WITH[job]!)) score -= 2.5
    // Putting a box on a shelf is useful, but does not make anyone stronger for long; the lifts of a sport are learnt for themselves.
    if (grow && !e.goals.includes('muscle')) score -= e.goals.includes('daily') ? 4 : 1
    if (e.practices.includes('weightlifting')) score -= 1.5
    if (job === 'balance' && e.position !== 'standing') score -= 4
    // Only a press forward gives the chest its work: the week starts with it, then alternates with the press overhead.
    if (job === 'push') score += 1.6 * +(e.pattern === 'horizontal_push') - 1.7 * (kinds.get(e.pattern) ?? 0)
    // On the floor, the elbows stop half way. With a bench, the press goes further.
    if (e.slug.includes('floor-press') && profile.equipment.includes('bench')) score -= 3
    if (has('hard')) score -= 2.5
    if (job === 'hip' && e.pattern === 'hinge') score += 1.5
    // On hands and knees, a load stays small.
    if (grow && loaded && e.position === 'quadruped') score -= 2.5
    // Tired people lose a difficult technique first.
    if (has('technique', 'heavy') && !grow) score -= 3
    else if (has('technique')) score -= [1.5, 0.5, 0][rank(profile.level)]
    return score
  }

  const strength = (jobs: Job[], n: number, goal: Goal = profile.goal): Item[] => {
    const taken = new Set<string>()
    const tired = new Map<string, number>()
    const items = warmup(taken, n)
    const dose = REPS[goal]
    // Fewer exercises done well, rather than a long list.
    const room = Math.max(5, Math.round(profile.minutes / 7))
    const grow = goal === 'strength' || goal === 'muscle'
    for (const [k, job] of jobs.entries()) {
      // Balance is a goal of its own: it builds neither strength nor muscle.
      if (grow && job === 'balance') continue
      const main = BALANCED.includes(job) && job !== 'core' && k < 6
      const d = main ? dose.main : dose.extra
      const e = pick(JOBS[job], training, taken, tired, suits(job), n)
      if (!e) {
        if (BALANCED.includes(job)) missing.add(job)
        continue
      }
      // A stand-in from the second row of patterns means that the real movement is missing.
      if (BALANCED.includes(job) && JOBS[job].length > 1 && !JOBS[job][0].includes(e.pattern) && job === 'pull') missing.add(job)
      const next = item(e, main ? 'main' : 'extra', d, job)
      const planned = total(items) + cost(next)
      if (items.some((i) => i.part !== 'warmup') && planned > budget * 1.02 && k >= 4) break
      if (k >= 4 && items.filter((i) => i.part !== 'warmup').length >= room) break
      items.push(next)
      taken.add(e.slug)
      uses.set(e.slug, (uses.get(e.slug) ?? 0) + 1)
      if (main) kinds.set(e.pattern, (kinds.get(e.pattern) ?? 0) + 1)
      for (const m of e.primary) tired.set(m, (tired.get(m) ?? 0) + 1)
    }
    // Little equipment leaves few choices for some jobs: a long session is then filled with other movements, not with endless sets.
    const most = { main: goal === 'health' ? 4 : 5, extra: 4, loose: 1 }
    const full = () => total(items.map((i) => ({ ...i, sets: i.part === 'main' ? most.main : i.part === 'extra' ? most.extra : i.sets })))
    const spare: Job[] = ['core', 'knee', 'hip', 'push', 'balance', 'side_hip', 'core', 'shoulder', 'jump', 'knee', 'core', 'hip', 'push', 'calf', 'core', 'pull', 'knee', 'hip']
    for (const job of spare) {
      if (full() >= budget) break
      if (grow && job === 'balance') continue
      const e = pick(JOBS[job], training, taken, tired, suits(job), n)
      if (!e) continue
      items.push(item(e, 'extra', dose.extra, job))
      taken.add(e.slug)
      uses.set(e.slug, (uses.get(e.slug) ?? 0) + 1)
      for (const m of e.primary) tired.set(m, (tired.get(m) ?? 0) + 1)
    }
    return fit(items, most)
  }

  const cardio = (n: number, hard: boolean): Item[] => {
    const taken = new Set<string>()
    const items = warmup(taken, n, 0.1)
    const best = possible
      .filter((e) => (hard ? HARD : STEADY).has(e.slug))
      .map((e) => ({ e, s: 2 * +e.common + 4 * +prefer.has(e.slug) + 1.5 * +!e.equipment.every((x) => FREE.has(x)) - 2 * (uses.get(e.slug) ?? 0) + 1.5 * chance(`${profile.seed}/c${n}/${e.slug}`) }))
      .sort((a, b) => b.s - a.s)[0]?.e
    if (!best) return items
    uses.set(best.slug, (uses.get(best.slug) ?? 0) + 1)
    const left = budget - total(items) - CHANGE
    if (hard) {
      const work = profile.level === 'beginner' ? 60 : profile.level === 'intermediate' ? 90 : 120
      const rest = profile.level === 'beginner' ? 120 : 90
      const sets = Math.min(Math.max(10, Math.round(profile.minutes / 6)), Math.max(3, Math.round((left + rest) / (work + rest))))
      // The rest closes the gap to the wanted length.
      const gap = Math.round((left - sets * work) / (sets - 1) / 5) * 5
      items.push({ slug: best.slug, part: 'cardio', sets, from: work, to: work, unit: 'seconds', rest: Math.min(360, Math.max(45, gap)), job: 'hard' })
    } else {
      const time = Math.max(300, Math.round(left / 60) * 60)
      items.push({ slug: best.slug, part: 'cardio', sets: 1, from: time, to: time, unit: 'seconds', rest: 0, job: 'steady' })
    }
    return items
  }

  const loose = (n: number): Item[] => {
    const taken = new Set<string>()
    const items = warmup(taken, n, 0.1)
    const tired = new Map<string, number>()
    const kinds = [['mobility'], ['stretch'], ['stretch'], ['mobility'], ['balance', 'stretch'], ['stretch'], ['trunk_stability'], ['mobility'], ['stretch'], ['mobility'], ['stretch'], ['mobility'], ['stretch'], ['mobility'], ['balance', 'mobility'], ['stretch'], ['mobility'], ['stretch'], ['mobility'], ['stretch']]
    for (const patterns of kinds) {
      if (total(items) > budget * 0.75) break
      const e = pick([patterns, ['mobility', 'stretch', 'balance']], own, taken, tired, (e) => -0.6 * (rank(profile.level) - rank(e.level)), n)
      if (!e) continue
      items.push(item(e, 'loose', REPS.mobility.main))
      taken.add(e.slug)
      uses.set(e.slug, (uses.get(e.slug) ?? 0) + 1)
      for (const m of e.primary) tired.set(m, (tired.get(m) ?? 0) + 1)
    }
    return fit(items, { main: 3, extra: 3, loose: 5 })
  }

  const plan: { kind: string; items: Item[] }[] = []
  if (profile.goal === 'mobility') for (let i = 0; i < profile.days; i++) plan.push({ kind: 'mobility', items: loose(i) })
  else if (profile.goal === 'endurance') {
    // Two short strength sessions at most, one harder session from three days on, the rest at an easy pace.
    const lifting = profile.days >= 5 ? 2 : profile.days >= 3 ? 1 : 0
    const hard = profile.days >= 3 && profile.level !== 'beginner' ? 1 : 0
    let [a, b, c] = [lifting, hard, profile.days - lifting - hard]
    for (let i = 0; i < profile.days; i++) {
      if (i % 2 === 1 && a > 0) { a--; plan.push({ kind: 'whole', items: strength(WHOLE[i % 3], i) }) }
      else if (i % 2 === 0 && i > 0 && b > 0) { b--; plan.push({ kind: 'hard', items: cardio(i, true) }) }
      else if (c > 0) { c--; plan.push({ kind: 'steady', items: cardio(i, false) }) }
      else if (a > 0) { a--; plan.push({ kind: 'whole', items: strength(WHOLE[i % 3], i) }) }
      else { b--; plan.push({ kind: 'hard', items: cardio(i, true) }) }
    }
  } else week(profile.days).forEach(({ name, jobs }, i) => plan.push({ kind: name, items: strength(jobs, i) }))

  return {
    version: 1,
    name: names.program,
    weeks: 8,
    profile,
    missing: [...missing],
    sessions: plan.map(({ kind, items }, i) => ({ name: names.session(kind, i + 1), items })),
  }
}

/** Sets a week for each muscle that an exercise works most. */
export function volume(program: Program, bySlug: Map<string, Entry>) {
  const sets = new Map<string, number>()
  for (const s of program.sessions) for (const i of s.items) if (i.part === 'main' || i.part === 'extra') for (const m of bySlug.get(i.slug)?.primary ?? []) sets.set(m, (sets.get(m) ?? 0) + i.sets)
  return sets
}
