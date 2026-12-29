import fs from 'node:fs'
import path from 'node:path'
import type { Entry } from '@movepedia/data/catalogue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { inflate } from '../../player/src/inflate'
import { needs, resting } from '../src/energy'
import { highest, zones } from '../src/heart'
import { importLog, matcher, monday, progress, readCsv, readDate, streak, weeks, Workout } from '../src/log'
import { ELSEWHERE } from '../src/names'
import { build } from '../src/program'
import { calendar, pack, unpack } from '../src/share'
import { loadFor, oneRepMax, plates } from '../src/strength'
import { at, elapsed, hold, length, PRESETS, run, steps, still } from '../src/timer'

const all: Entry[] = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, '../../../build/public/data/v1/index.en.json'), 'utf8'))

describe('energy', () => {
  it('gives the values of the published formula', () => {
    // 10 x 80 + 6.25 x 180 - 5 x 30 + 5 and 10 x 60 + 6.25 x 165 - 5 x 40 - 161
    expect(resting({ sex: 'male', age: 30, weight: 80, height: 180 })).toBe(1780)
    expect(resting({ sex: 'female', age: 40, weight: 60, height: 165 })).toBe(1270.25)
  })
  it('refuses minors and impossible values', () => {
    expect(resting({ sex: 'male', age: 17, weight: 70, height: 175 })).toBeNull()
    expect(resting({ sex: 'male', age: 30, weight: 7, height: 175 })).toBeNull()
  })
  it('never suggests less than the body uses at rest, nor less food to a thin person', () => {
    for (const sex of ['male', 'female'] as const)
      for (let age = 18; age <= 90; age += 9)
        for (let weight = 40; weight <= 160; weight += 12)
          for (const activity of ['low', 'active', 'very'] as const) {
            const p = { sex, age, weight, height: 170 }
            const n = needs(p, activity)!
            if (n.gentle) expect(n.gentle.less).toBeGreaterThanOrEqual(Math.floor(n.rest / 10) * 10)
            if (weight / 1.7 ** 2 < 18.5) expect(n.gentle).toBeNull()
          }
  })
})

describe('strength', () => {
  it('estimates one repetition with both formulas', () => {
    const e = oneRepMax(100, 5)!
    expect(e.high).toBeCloseTo(116.67, 2)
    expect(e.low).toBeCloseTo(112.5, 2)
    expect(oneRepMax(100, 1)).toEqual({ low: 100, high: 100, mean: 100 })
  })
  it('refuses more than ten repetitions, halves and nonsense', () => {
    for (const [w, r] of [[100, 11], [100, 0], [100, 2.5], [0, 5], [-5, 5], [Number.NaN, 5]]) expect(oneRepMax(w, r)).toBeNull()
  })
  it('turns back to a load', () => expect(loadFor(100, 10)!).toBeCloseTo((75 + 75) / 2, 0))
  it('loads the bar exactly, with few plates, and never above the target', () => {
    const own = [25, 20, 15, 10, 5, 2.5, 1.25].map((weight) => ({ weight, pairs: 4 }))
    expect(plates(100, 20, own)).toMatchObject({ total: 100, missing: 0 })
    expect(plates(100, 20, own)!.perSide).toHaveLength(2)
    expect(plates(62.5, 20, own)).toEqual({ perSide: [20, 1.25], total: 62.5, missing: 0 })
    expect(plates(61, 20, own)!).toMatchObject({ total: 60, missing: 1 })
    expect(plates(15, 20, own)).toBeNull()
    // Greedy would take 25 and stop at 25: 20 + 20 is exact.
    expect(plates(100, 20, [{ weight: 25, pairs: 1 }, { weight: 20, pairs: 2 }])).toEqual({ perSide: [20, 20], total: 100, missing: 0 })
  })
})

describe('effort zones', () => {
  it('uses 208 - 0.7 x age', () => expect([20, 40, 60].map(highest)).toEqual([194, 180, 166]))
  it('gives zones from the highest rate, or from the reserve', () => {
    expect(zones(40)).toEqual({ light: [103, 113], moderate: [115, 137], vigorous: [139, 171] })
    expect(zones(40, 60)!.moderate).toEqual([108, 131])
    expect(zones(15)).toBeNull()
    expect(zones(40, 200)).toBeNull()
  })
})

describe('timer', () => {
  const list = steps(PRESETS.tabata)
  it('makes the steps', () => {
    expect(list.length).toBe(1 + 8 + 7)
    expect(length(list)).toBe(10 + 160 + 70)
  })
  it('knows the place at any moment', () => {
    expect(at(list, 0)).toMatchObject({ index: 0, left: 10000 })
    expect(at(list, 10000)).toMatchObject({ index: 1, left: 20000 })
    expect(at(list, 240000)).toEqual({ done: true })
  })
  it('does not drift in 30 minutes, whatever the ticks do', () => {
    let clock = run(still, 1_000_000)
    let now = 1_000_000
    // Uneven ticks, a pause of 5 s, and a screen asleep for 12 minutes.
    for (let i = 0; i < 5000; i++) now += 7 + (i % 31)
    clock = hold(clock, now)
    now += 5000
    clock = run(clock, now)
    now += 12 * 60000
    const target = 1_000_000 + 30 * 60000 + 5000
    now = target
    expect(Math.abs(elapsed(clock, now) - 30 * 60000)).toBeLessThan(100)
  })
})

describe('log', () => {
  const match = matcher(all)
  it('reads files with quotes, line breaks and semicolons', () => {
    expect(readCsv('a;b\r\n"x;1";"y ""z""\nw"\r\n')).toEqual([['a', 'b'], ['x;1', 'y "z"\nw']])
    expect(readCsv('\ufeffa,b\n1,2')).toEqual([['a', 'b'], ['1', '2']])
  })
  it('reads the dates of both applications', () => {
    expect(readDate('2024-11-28 17:36:08')).toBe('2024-11-28T17:36')
    expect(readDate('30 Jun 2025, 19:56')).toBe('2025-06-30T19:56')
    expect(readDate('3 févr. 2025, 07:05')).toBe('2025-02-03T07:05')
    expect(readDate('Jun 30, 2025, 7:56 PM')).toBe('2025-06-30T19:56')
    expect(readDate('2024-01-01')).toBe('2024-01-01T12:00')
    expect(readDate('2024-01-01 broken')).toBeNull()
    expect(readDate('yesterday')).toBeNull()
  })
  it('imports Strong', () => {
    const file = `Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps,Distance,Seconds,Notes,Workout Notes,RPE
2022-09-21 10:26:28,"Legs, heavy",1h 5m,"Squat (Barbell)",W,45.0,10,0,0,"","felt good",
2022-09-21 10:26:28,"Legs, heavy",1h 5m,"Squat (Barbell)",1,100.0,5,0,0,"slow",,8.5
2022-09-21 10:26:28,"Legs, heavy",1h 5m,"Running",1,0,0,5000,1800,,,
2022-09-21 10:26:28,"Legs, heavy",1h 5m,"My own thing",D,10,12,0,0,,,
2022-09-23 broken,"X",5m,"Squat (Barbell)",1,100.0,5,0,0,,,`
    const r = importLog(file, match)!
    expect(r).toMatchObject({ kind: 'strong', rows: 5, unsure: true, problems: [{ line: 6, reason: 'date' }] })
    expect(r.unknown).toContain('My own thing')
    expect(r.workouts).toHaveLength(1)
    expect(r.workouts[0]).toMatchObject({ at: '2022-09-21T10:26', name: 'Legs, heavy', minutes: 65, note: 'felt good' })
    expect(r.workouts[0].done[0]).toEqual({ slug: 'barbell-squat', name: 'Squat (Barbell)', note: 'slow', sets: [{ kind: 'warmup', weight: 45, reps: 10 }, { kind: 'work', weight: 100, reps: 5, effort: 8.5 }] })
    expect(r.workouts[0].done[1].sets).toEqual([{ kind: 'work', seconds: 1800, meters: 5000 }])
    expect(r.workouts[0].done[2].sets).toEqual([{ kind: 'work', weight: 10, reps: 12, mark: 'D' }])
    expect(importLog(file, match, 'lb')!.workouts[0].done[0].sets[1].weight).toBeCloseTo(45.359, 3)
  })
  it('imports Hevy', () => {
    const file = `"title","start_time","end_time","description","exercise_title","superset_id","exercise_notes","set_index","set_type","weight_kg","reps","distance_km","duration_seconds","rpe"
"Morning","22 Dec 2025, 08:00","22 Dec 2025, 08:37","","Bench Press (Barbell)",,"",0,"warmup",40,10,,,
"Morning","22 Dec 2025, 08:00","22 Dec 2025, 08:37","","Bench Press (Barbell)",,"",1,"dropset",80,5,,,8
"Morning","22 Dec 2025, 08:00","22 Dec 2025, 08:37","","Treadmill",,"",0,"normal",,,2.5,900,`
    const r = importLog(file, match)!
    expect(r).toMatchObject({ kind: 'hevy', unsure: false, problems: [] })
    expect(r.workouts[0]).toMatchObject({ at: '2025-12-22T08:00', minutes: 37 })
    expect(r.workouts[0].done[0]).toMatchObject({ slug: 'barbell-bench-press', sets: [{ kind: 'warmup', weight: 40, reps: 10 }, { kind: 'work', weight: 80, reps: 5, effort: 8, mark: 'dropset' }] })
    expect(r.workouts[0].done[1].sets).toEqual([{ kind: 'work', seconds: 900, meters: 2500 }])
  })
  it('knows what other applications call our exercises', () => {
    const slugs = new Set(all.filter((e) => e.animated && !e.flags.length).map((e) => e.slug))
    expect(Object.entries(ELSEWHERE).filter(([, slug]) => !slugs.has(slug))).toEqual([])
    expect(['Goblet Squat', 'Face Pull', 'Lat Pulldown (Cable)', 'Incline Push Ups', 'Triceps Pushdown', 'Leg Press (Machine)', 'Romanian Deadlift (Barbell)'].filter((n) => !match(n))).toEqual([])
    expect(match('My own thing')).toBeNull()
  })
  it('never joins two exercises of one file, even if Movepedia knows a single one', () => {
    const line = (name: string, kg: number) => `2024-01-05 10:00:00,"A",1h,"${name}",1,${kg},8,0,0,,,`
    const r = importLog(['Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps,Distance,Seconds,Notes,Workout Notes,RPE', line('Face Pull', 20), line('Face Pull (Cable)', 45), line('Face Pull (Cable)', 45)].join('\n'), match)!
    expect(r.workouts[0].done.map((d) => [d.name, d.slug])).toEqual([['Face Pull', null], ['Face Pull (Cable)', 'cable-rope-face-pulls']])
    expect(r.unknown).toEqual(['Face Pull'])
  })
  it('refuses other files', () => expect(importLog('name,age\nx,3', match)).toBeNull())
  it('keeps 500 sessions exactly', () => {
    const many: Workout[] = Array.from({ length: 500 }, (_, i) => ({ at: `20${10 + (i % 15)}-0${1 + (i % 9)}-1${i % 10}T0${i % 10}:30`, name: `S ${i}`, done: [{ slug: 'push-up', name: 'Push-up', sets: [{ kind: 'work' as const, reps: i }] }] }))
    expect(JSON.parse(JSON.stringify(many)).map((w: unknown) => Workout.parse(w))).toEqual(many)
  })
  it('counts weeks from Monday, and weeks in a row', () => {
    expect(monday('2026-02-01T10:00')).toBe('2026-01-26')
    expect(monday('2026-01-26T00:00')).toBe('2026-01-26')
    const on = (d: string): Workout => ({ at: `${d}T10:00`, name: '', minutes: 30, done: [] })
    const log = [on('2026-01-26'), on('2026-01-20'), on('2026-01-15'), on('2026-01-01')]
    expect(streak(log, '2026-01-28')).toBe(3)
    // Nothing yet this week: the row is not broken.
    expect(streak(log, '2026-02-03')).toBe(3)
    expect(streak(log, '2026-02-10')).toBe(0)
    expect(weeks(log, '2026-01-28', 4).map((w) => w.sessions)).toEqual([0, 1, 1, 1])
  })
  it('follows an exercise', () => {
    const w = (at: string, weight: number, reps: number): Workout => ({ at, name: '', done: [{ slug: 'x', name: 'x', sets: [{ kind: 'warmup', weight: 200, reps: 1 }, { kind: 'work', weight, reps }] }] })
    const p = progress([w('2026-02-01T10:00', 100, 5), w('2026-01-01T10:00', 100, 3)], (d) => d.slug === 'x')
    expect(p.map((x) => x.at.slice(0, 7))).toEqual(['2026-01', '2026-02'])
    expect(p[1]).toMatchObject({ weight: 100, reps: 5, volume: 500 })
  })
})

describe('sharing', () => {
  afterEach(() => vi.unstubAllGlobals())
  const program = build({ goal: 'health', level: 'beginner', days: 3, minutes: 45, equipment: ['dumbbell'] }, all, { program: 'Été à la maison', session: (k, n) => `${n} ${k}` })
  it('comes back the same from a link', async () => {
    const text = await pack(program)
    expect(text.length).toBeLessThan(2000)
    expect(await unpack(text, inflate)).toEqual(program)
  })
  it('refuses broken, foreign and huge links', async () => {
    expect(await unpack('hello', inflate)).toBeNull()
    expect(await unpack('<script>', inflate)).toBeNull()
    const bomb = async (o: unknown) => {
      const bytes = new Uint8Array(await new Response(new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer())
      return Buffer.from(bytes).toString('base64url')
    }
    expect(await unpack(await bomb({ version: 1, name: 'x'.repeat(5_000_000) }), inflate)).toBeNull()
    expect(await unpack(await bomb({ ...program, extra: 1 }), inflate)).toBeNull()
  })
  it('works in both directions with a browser that can neither pack nor unpack', async () => {
    const usual = await pack(program)
    vi.stubGlobal('CompressionStream', undefined)
    const plain = await pack(program)
    vi.unstubAllGlobals()
    expect(await unpack(plain, inflate)).toEqual(program)
    vi.stubGlobal('DecompressionStream', undefined)
    for (const text of [usual, plain]) expect(await unpack(text, inflate)).toEqual(program)
    expect(await unpack('hello', inflate)).toBeNull()
  })
  it('writes a calendar', () => {
    const file = calendar([{ title: 'Séance 1, jambes; dos', text: 'Squat\nPompe '.repeat(12), at: '2026-01-26T18:00', minutes: 45, id: 'a' }], 8, new Date('2026-01-01T00:00:00Z'))
    expect(file).toContain('DTSTART:20260126T180000\r\n')
    expect(file).toContain('DTEND:20260126T184500\r\n')
    expect(file).toContain('SUMMARY:Séance 1\\, jambes\\; dos')
    expect(file).toContain('RRULE:FREQ=WEEKLY;COUNT=8')
    for (const line of file.split('\r\n')) expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75)
  })
})
