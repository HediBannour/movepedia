/** The training log: its format, what it shows, and how logs of other applications come in. Weights in kilograms, distances in metres. */
import type { Entry } from '@movepedia/data/catalogue'
import { ELSEWHERE } from './names'
import { z } from './z'
import { oneRepMax } from './strength'

const amount = (max: number) => z.number().min(0).max(max)
export const SetDone = z.strictObject({
  kind: z.enum(['work', 'warmup']).default('work'),
  weight: amount(2000).optional(),
  reps: amount(10000).optional(),
  seconds: amount(864000).optional(),
  meters: amount(1000000).optional(),
  /** Effort felt, 1 to 10. */
  effort: z.number().min(0).max(10).optional(),
  /** What the other application wrote and Movepedia has no place for. */
  mark: z.string().max(60).optional(),
})
export type SetDone = z.infer<typeof SetDone>
export const Done = z.strictObject({ slug: z.string().max(80).nullable(), name: z.string().min(1).max(200), note: z.string().max(2000).optional(), sets: z.array(SetDone).max(200) })
export type Done = z.infer<typeof Done>
export const Workout = z.strictObject({
  /** Local time of the reader: "2026-01-31T18:30". */
  at: z.string().regex(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/),
  name: z.string().max(200),
  minutes: amount(10000).optional(),
  note: z.string().max(5000).optional(),
  done: z.array(Done).max(200),
  /** Where it was imported from. */
  from: z.string().max(20).optional(),
})
export type Workout = z.infer<typeof Workout>

// Reading files of other applications ---------------------------------------

/** Reads comma or semicolon files with quotes, as spreadsheets write them. */
export function readCsv(text: string): string[][] {
  const clean = text.replace(/^\ufeff/, '')
  const head = clean.slice(0, clean.search(/\r?\n|$/))
  const mark = [';', ',', '\t'].map((m) => [m, head.split(m).length] as const).sort((a, b) => b[1] - a[1])[0][0]
  const rows: string[][] = []
  let [row, cell, quoted]: [string[], string, boolean] = [[], '', false]
  for (let i = 0; i < clean.length; i++) {
    const c = clean[i]
    if (quoted) {
      if (c !== '"') cell += c
      else if (clean[i + 1] === '"') { cell += '"'; i++ }
      else quoted = false
    } else if (c === '"' && !cell) quoted = true
    else if (c === mark) { row.push(cell); cell = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && clean[i + 1] === '\n') i++
      row.push(cell)
      if (row.length > 1 || row[0]) rows.push(row)
      ;[row, cell] = [[], '']
    } else cell += c
  }
  if (cell || row.length) rows.push([...row, cell])
  return rows
}

const MONTHS: Record<string, number> = Object.fromEntries(
  ['jan janv january janvier ene', 'feb fev fevr february fevrier', 'mar mars march mrz', 'apr avr april avril abr', 'may mai mayo', 'jun juin june', 'jul juil july juillet', 'aug aou aout august ago', 'sep sept september septembre', 'oct october octobre okt', 'nov november novembre', 'dec december decembre dez dic'].flatMap((names, i) => names.split(' ').map((n) => [n, i + 1])),
)
const two = (n: number | string) => String(n).padStart(2, '0')
/** "2024-11-28 17:36:08", "30 Jun 2025, 19:56" and "Jun 30, 2025, 7:56 PM" become "2025-06-30T19:56". */
export function readDate(text: string): string | null {
  const flat = text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
  // A day without a time is put at noon.
  const iso = /^(\d{4})-(\d\d)-(\d\d)(?:[t ](\d\d):(\d\d)|$)/.exec(flat)
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}T${iso[4] ?? '12'}:${iso[5] ?? '00'}`
  const day = /^(\d{1,2})\.? ([a-z]+)\.?,? (\d{4})/.exec(flat)
  const us = /^([a-z]+)\.? (\d{1,2}),? (\d{4})/.exec(flat)
  const time = /(\d{1,2})[:h](\d\d)(?::\d\d)? ?(am|pm)?\s*$/.exec(flat)
  const month = MONTHS[(day?.[2] ?? us?.[1]) ?? '']
  if (!month || !time) return null
  const hour = (Number(time[1]) % (time[3] ? 12 : 24)) + (time[3] === 'pm' ? 12 : 0)
  return `${day ? day[3] : us![3]}-${two(month)}-${two(day ? day[1] : us![2])}T${two(hour)}:${time[2]}`
}

/** "1h 30m", "35m", "38min", "600" (seconds) in minutes. */
function readDuration(text: string): number | undefined {
  const s = text.trim().toLowerCase()
  if (!s) return undefined
  if (/^\d+$/.test(s)) return Math.round(Number(s) / 60)
  const [h, m, sec] = [/(\d+) ?h/, /(\d+) ?m/, /(\d+) ?s/].map((r) => Number(r.exec(s)?.[1] ?? 0))
  return h || m || sec ? Math.round(h * 60 + m + sec / 60) : undefined
}
const number = (text: string | undefined) => {
  const s = text?.trim().replace(',', '.')
  if (!s) return undefined
  const n = Number(s)
  return Number.isFinite(n) && n >= 0 ? n : undefined
}

export interface Imported {
  kind: 'strong' | 'hevy'
  workouts: Workout[]
  /** Lines of the file, and lines that could not be read, with their number. */
  rows: number
  problems: { line: number; reason: 'date' | 'exercise' | 'values' }[]
  /** Names that match no exercise of Movepedia. They are kept as they are. */
  unknown: string[]
  /** The file does not say whether weights are kilograms or pounds. */
  unsure: boolean
}
const POUND = 0.45359237
const round = (x: number | undefined) => (x === undefined ? undefined : Math.round(x * 1000) / 1000)

/** Reads an export of Strong or Hevy. `unit` is used only when the file does not name one. */
export function importLog(text: string, match: (name: string) => string | null, unit: 'kg' | 'lb' = 'kg'): Imported | null {
  const [head, ...rows] = readCsv(text)
  if (!head) return null
  const names = head.map((h) => h.trim().toLowerCase())
  const at = (...options: (string | RegExp)[]) => names.findIndex((n) => options.some((o) => (typeof o === 'string' ? n === o : o.test(n))))
  const hevy = at('exercise_title') >= 0 && at('start_time') >= 0
  const strong = at('exercise name') >= 0 && at('date') >= 0
  if (!hevy && !strong) return null
  const col = hevy
    ? { date: at('start_time'), end: at('end_time'), name: at('title'), exercise: at('exercise_title'), set: at('set_type'), weight: at(/^weight/), reps: at('reps'), distance: at(/^distance/), seconds: at('duration_seconds'), effort: at('rpe'), note: at('exercise_notes'), workoutNote: at('description'), duration: -1 }
    : { date: at('date'), end: -1, name: at('workout name'), exercise: at('exercise name'), set: at('set order'), weight: at(/^weight( \(|$)/), reps: at('reps'), distance: at(/^distance( \(|$)/), seconds: at('seconds'), effort: at('rpe'), note: at('notes'), workoutNote: at('workout notes'), duration: at(/^duration/) }
  // Older files of Strong give the unit in a column of its own.
  const [weightUnit, distanceUnit] = [at('weight unit'), at('distance unit')]
  const weightHead = names[col.weight] ?? ''
  const distanceHead = names[col.distance] ?? ''
  const named = /kg|lb/.exec(weightHead)?.[0]
  const unsure = !named && weightUnit < 0
  const problems: Imported['problems'] = []
  const unknown = new Set<string>()
  const byKey = new Map<string, Workout>()
  rows.forEach((row, i) => {
    const line = i + 2
    const get = (c: number) => (c < 0 ? '' : (row[c] ?? '').trim())
    const set = get(col.set)
    const label = get(col.exercise)
    const date = readDate(get(col.date))
    if (!date || !label) {
      problems.push({ line, reason: date ? 'exercise' : 'date' })
      return
    }
    const key = `${get(col.date)}|${get(col.name)}`
    let workout = byKey.get(key)
    if (!workout) {
      const end = readDate(get(col.end))
      const minutes = hevy ? (end ? Math.max(0, Math.round((Date.parse(end) - Date.parse(date)) / 60000)) : undefined) : readDuration(get(col.duration))
      workout = { at: date, name: get(col.name).slice(0, 200), ...(minutes ? { minutes } : {}), ...(get(col.workoutNote) ? { note: get(col.workoutNote).slice(0, 5000) } : {}), done: [], from: hevy ? 'hevy' : 'strong' }
      byKey.set(key, workout)
    }
    if (/^rest timer$/i.test(set)) return
    let last = workout.done.at(-1)
    if (!last || last.name !== label) {
      const slug = match(label)
      if (!slug) unknown.add(label)
      last = { slug, name: label, sets: [] }
      workout.done.push(last)
    }
    const note = get(col.note)
    if (note && !last.note?.includes(note)) last.note = (last.note ? `${last.note}\n${note}` : note).slice(0, 2000)
    if (/^note$/i.test(set)) return
    const [w, d] = [number(get(col.weight)), number(get(col.distance))]
    const pounds = (named ?? (weightUnit >= 0 ? get(weightUnit) : unit)).toLowerCase().startsWith('lb')
    const dUnit = /km|mile|meter/.exec(distanceHead)?.[0] ?? (distanceUnit >= 0 ? get(distanceUnit).toLowerCase() : 'meter')
    const scale = dUnit.startsWith('km') ? 1000 : dUnit.startsWith('mi') ? 1609.344 : 1
    const effort = number(get(col.effort))
    const warm = /^(w|warm.?up)$/i.test(set)
    const values: SetDone = {
      kind: warm ? 'warmup' : 'work',
      weight: w ? round(w * (pounds ? POUND : 1)) : undefined,
      reps: number(get(col.reps)) || undefined,
      seconds: number(get(col.seconds)) || undefined,
      meters: d ? round(d * scale) : undefined,
      effort: effort !== undefined && effort <= 10 && effort > 0 ? effort : undefined,
      mark: warm || /^(\d+|normal|)$/i.test(set) ? undefined : set.slice(0, 60),
    }
    const kept = Object.fromEntries(Object.entries(values).filter(([, v]) => v !== undefined)) as SetDone
    if (SetDone.safeParse(kept).success) last.sets.push(kept)
    else problems.push({ line, reason: 'values' })
  })
  // Two names of one file are two exercises for the person who wrote it, even if Movepedia knows a single one: only the one used most is joined to it.
  const sets = new Map<string, Map<string, number>>()
  for (const d of [...byKey.values()].flatMap((w) => w.done)) if (d.slug) sets.set(d.slug, (sets.get(d.slug) ?? new Map<string, number>()).set(d.name, (sets.get(d.slug)?.get(d.name) ?? 0) + d.sets.length))
  for (const w of byKey.values())
    for (const d of w.done) {
      const names = d.slug ? [...sets.get(d.slug)!].sort((a, b) => b[1] - a[1]) : []
      if (names.length > 1 && names[0][0] !== d.name) { d.slug = null; unknown.add(d.name) }
    }
  return { kind: hevy ? 'hevy' : 'strong', workouts: [...byKey.values()].sort((a, b) => a.at.localeCompare(b.at)), rows: rows.length, problems, unknown: [...unknown].sort(), unsure }
}

const LIKE: Record<string, string> = { db: 'dumbbell', bb: 'barbell', kb: 'kettlebell', smith: 'smith', pulldowns: 'pulldown', pushup: 'push up', pullup: 'pull up', chinup: 'chin up', situp: 'sit up', ups: 'up', flys: 'fly', flye: 'fly', flyes: 'fly', bicep: 'biceps', tricep: 'triceps' }
const key = (name: string) => [...new Set(name.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).flatMap((w) => (LIKE[w] ?? w).split(' ')).map((w) => (/[^s]s$/.test(w) && w.length > 3 ? w.slice(0, -1) : w)).filter((w) => !['the', 'with', 'on', 'a', 'de', 'la', 'le', 'a', 'au', 'aux', 'avec', 'machine', 'weighted'].includes(w)))].sort().join(' ')

/** Finds the exercise behind the name that another application uses. Only sure matches: a wrong one would falsify the progress. */
export function matcher(entries: Entry[]): (name: string) => string | null {
  const known = new Map<string, string>()
  const here = new Set(entries.map((e) => e.slug))
  for (const [name, slug] of Object.entries(ELSEWHERE)) if (here.has(slug)) known.set(key(name), slug)
  for (const e of [...entries].sort((a, b) => +a.common - +b.common)) for (const n of [...e.aliases, e.name]) known.set(key(n), e.slug)
  return (name) => known.get(key(name)) ?? known.get(key(name.replace(/\((bodyweight|barbell)\)/i, ''))) ?? null
}

// What the log shows ----------------------------------------------------------

const DAY = 86400000
const midnight = (at: string) => Date.parse(`${at.slice(0, 10)}T00:00:00Z`)
/** The Monday of the week of a date, as "2026-01-26". */
export const monday = (at: string) => {
  const t = midnight(at)
  return new Date(t - ((new Date(t).getUTCDay() + 6) % 7) * DAY).toISOString().slice(0, 10)
}

export function weeks(workouts: Workout[], today: string, count = 12) {
  const now = midnight(monday(today))
  const list = Array.from({ length: count }, (_, i) => ({ week: new Date(now - (count - 1 - i) * 7 * DAY).toISOString().slice(0, 10), sessions: 0, minutes: 0 }))
  const by = new Map(list.map((w) => [w.week, w]))
  for (const w of workouts) {
    const of = by.get(monday(w.at))
    if (!of) continue
    of.sessions++
    of.minutes += w.minutes ?? 0
  }
  return list
}

/** Weeks in a row with at least `goal` sessions. The running week counts only once it is reached. */
export function streak(workouts: Workout[], today: string, goal = 1) {
  const per = new Map<string, number>()
  for (const w of workouts) per.set(monday(w.at), (per.get(monday(w.at)) ?? 0) + 1)
  let t = midnight(monday(today))
  const has = () => (per.get(new Date(t).toISOString().slice(0, 10)) ?? 0) >= goal
  let n = has() ? 1 : 0
  for (t -= 7 * DAY; has(); t -= 7 * DAY) n++
  return n
}

export interface Point { at: string; /** Estimated heaviest repetition. */ max?: number; weight?: number; reps?: number; seconds?: number; meters?: number; volume: number }
/** One point for each session with this exercise, oldest first. */
export function progress(workouts: Workout[], is: (d: Done) => boolean): Point[] {
  return workouts
    .flatMap((w) => {
      const sets = w.done.filter(is).flatMap((d) => d.sets).filter((s) => s.kind === 'work')
      if (!sets.length) return []
      const best = (get: (s: SetDone) => number | undefined | null) => {
        const values = sets.map(get).filter((x): x is number => typeof x === 'number' && x > 0)
        return values.length ? Math.max(...values) : undefined
      }
      return [{
        at: w.at,
        max: best((s) => (s.weight && s.reps ? oneRepMax(s.weight, s.reps)?.mean : null)),
        weight: best((s) => s.weight),
        reps: best((s) => s.reps),
        seconds: best((s) => s.seconds),
        meters: best((s) => s.meters),
        volume: sets.reduce((n, s) => n + (s.weight ?? 0) * (s.reps ?? 0), 0),
      }]
    })
    .sort((a, b) => a.at.localeCompare(b.at))
}

export interface Best { slug: string; what: 'max' | 'weight' | 'reps' | 'seconds' | 'meters'; set: SetDone }
/** Exercises of a session that beat every earlier session. The first time does not count: there is nothing to beat. */
export function records(session: Workout, before: Workout[]): Best[] {
  return [...new Set(session.done.map((d) => d.slug))].flatMap((slug): Best[] => {
    if (!slug) return []
    const is = (d: Done) => d.slug === slug
    const [now] = progress([session], is)
    const past = progress(before, is)
    const what = now && (['max', 'weight', 'reps', 'seconds', 'meters'] as const).find((k) => now[k])
    if (!what || !past.length || past.some((p) => (p[what] ?? 0) >= now[what]!)) return []
    const worth = (s: SetDone) => (what === 'max' ? (s.weight && s.reps ? (oneRepMax(s.weight, s.reps)?.mean ?? 0) : 0) : (s[what] ?? 0))
    const sets = session.done.filter(is).flatMap((d) => d.sets).filter((s) => s.kind === 'work')
    return [{ slug, what, set: sets.reduce((a, b) => (worth(b) > worth(a) ? b : a)) }]
  })
}
