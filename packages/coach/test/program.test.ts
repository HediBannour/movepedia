import fs from 'node:fs'
import path from 'node:path'
import type { Entry } from '@movepedia/data/catalogue'
import { FREE, offered } from '@movepedia/data/catalogue'
import { describe, expect, it } from 'vitest'
import { BASICS, build, duration, GOALS, HARD, JOBS, Program, seconds, STEADY, type Profile } from '../src/program'

const all: Entry[] = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, '../../../build/public/data/v1/index.en.json'), 'utf8'))
const bySlug = new Map(all.map((e) => [e.slug, e]))
const names = { program: 'Test', session: (k: string, n: number) => `${n} ${k}` }

/** 200 people: every goal, level and number of days, with eight sets of equipment and six lengths. */
const KITS: string[][] = [[], ['band'], ['dumbbell'], ['dumbbell', 'bench', 'band'], ['kettlebell'], ['pullup_bar', 'dip_bars'], ['barbell', 'rack', 'bench', 'plate'], ['barbell', 'rack', 'bench', 'incline_bench', 'plate', 'dumbbell', 'cable', 'machine', 'pullup_bar', 'dip_bars', 'treadmill', 'bike', 'rower', 'step', 'box']]
const LEVELS = ['beginner', 'intermediate', 'advanced'] as const
const people: Profile[] = Array.from({ length: 200 }, (_, i) => ({
  goal: GOALS[i % 5],
  level: LEVELS[Math.floor(i / 5) % 3],
  days: 1 + (Math.floor(i / 3) % 6),
  minutes: [15, 20, 30, 45, 60, 90][Math.floor(i / 7) % 6],
  equipment: KITS[Math.floor(i / 2) % 8],
  quiet: i % 4 === 0,
  skip: i % 9 === 0 ? ['push-up', 'bodyweight-squat'] : [],
  prefer: [],
  seed: i,
}))

describe('200 programmes', () => {
  const made = people.map((p) => ({ p, program: build(p, all, names) }))
  it('follow the format', () => made.forEach(({ program }) => Program.parse(program)))
  it('have the wanted number of sessions, none of them empty', () => {
    for (const { p, program } of made) {
      expect(program.sessions.length).toBe(p.days)
      for (const s of program.sessions) expect(s.items.filter((i) => i.part !== 'warmup').length, JSON.stringify(p)).toBeGreaterThan(0)
    }
  })
  it('never use equipment that is missing, a level that is too high, or a refused exercise', () => {
    for (const { p, program } of made)
      for (const i of program.sessions.flatMap((s) => s.items)) {
        const e = bySlug.get(i.slug)!
        expect(e.equipment.every((x) => FREE.has(x) || p.equipment.includes(x)), `${i.slug} for ${p.equipment}`).toBe(true)
        expect(LEVELS.indexOf(e.level)).toBeLessThanOrEqual(LEVELS.indexOf(p.level))
        expect(p.skip).not.toContain(i.slug)
        expect(e.flags).toEqual([])
        expect(e.audience).toEqual([])
        if (p.quiet && i.part !== 'cardio') expect([e.pattern, ...e.cautions].filter((x) => x === 'jump' || x === 'impact'), i.slug).toEqual([])
      }
  })
  it('never put forward a gesture of sport, a kick or a dance step to someone who trains', () => {
    for (const { program } of made)
      for (const i of program.sessions.flatMap((s) => s.items)) {
        const e = bySlug.get(i.slug)!
        if (i.part === 'cardio') expect(STEADY.has(i.slug) || HARD.has(i.slug), i.slug).toBe(true)
        else expect(offered(e) || (i.part === 'warmup' && e.practices.includes('dance') && e.goals.includes('warmup')), i.slug).toBe(true)
      }
  })
  it('keep every set short, however long one repetition takes', () => {
    for (const { program } of made)
      for (const i of program.sessions.flatMap((s) => s.items)) if (i.unit === 'reps') expect(seconds({ ...i, sets: 1 }, { ...bySlug.get(i.slug)!, oneSided: false }) - 40, `${i.slug} ${i.from}-${i.to}`).toBeLessThanOrEqual(80)
  })
  it('train the wanted muscles: a leg exercise for the legs, a push for the chest or the shoulders', () => {
    const wrong = made.flatMap(({ program }) => program.sessions.flatMap((s) => s.items)).filter((i) => i.part === 'main' && i.job === 'knee' && !bySlug.get(i.slug)!.primary.some((m) => m === 'quads' || m === 'glutes'))
    expect(wrong.map((i) => i.slug)).toEqual([])
  })
  it('last as long as asked, within a tenth', () => {
    const off = made.flatMap(({ p, program }) => program.sessions.map((s, n) => ({ p: `${p.goal} ${p.level} ${p.minutes} min [${p.equipment}] #${n}`, share: duration(s, bySlug) / 60 / p.minutes }))).filter((x) => Math.abs(x.share - 1) > 0.1)
    expect(off).toEqual([])
  })
  it('balance the movements over the week, or say what is missing', () => {
    for (const { p, program } of made) {
      if (p.goal === 'endurance' || p.goal === 'mobility') continue
      const patterns = new Set(program.sessions.flatMap((s) => s.items).map((i) => bySlug.get(i.slug)!.pattern))
      for (const job of ['knee', 'hip', 'push', 'pull'] as const)
        expect(JOBS[job].flat().some((x) => patterns.has(x)) || program.missing.includes(job), `${job}: ${JSON.stringify(p)}`).toBe(true)
    }
  })
  it('push in both directions over a week of three sessions, and pull with a real load when there is one', () => {
    for (const goal of ['strength', 'muscle'] as const)
      for (const level of LEVELS)
        // With a bar alone, a beginner has nothing to press overhead yet.
        for (const kit of level === 'beginner' ? [KITS[3], KITS[7]] : [KITS[3], KITS[6], KITS[7]])
          for (const seed of [0, 1, 2, 3]) {
            const { sessions } = build({ goal, level, days: 3, minutes: 45, equipment: kit, seed }, all, names)
            const main = sessions.flatMap((s) => s.items).filter((i) => i.part === 'main').map((i) => bySlug.get(i.slug)!)
            const who = `${goal} ${level} [${kit}] ${seed}: ${main.map((e) => e.slug).join(', ')}`
            expect(main.map((e) => e.pattern), who).toEqual(expect.arrayContaining(['horizontal_push', 'vertical_push']))
            // Few repetitions with an elastic band, while weights are there, make nobody strong.
            if (kit.includes('cable')) expect(main.filter((e) => e.equipment.includes('band')), who).toEqual([])
            expect(main.filter((e) => e.position === 'quadruped'), who).toEqual([])
          }
  })
  /** Sets a week of the exercises that really do a job, not of stand-ins. */
  const sets = (program: Program, job: 'knee' | 'hip' | 'push' | 'pull') =>
    program.sessions.map((s) => s.items.filter((i) => (i.part === 'main' || i.part === 'extra') && JOBS[job][0].includes(bySlug.get(i.slug)!.pattern)).reduce((n, i) => n + i.sets, 0))
  it('give each large region ten sets a week or more to build muscle, from three sessions of 45 minutes on', () => {
    // The mark of the American College of Sports Medicine, 2026: ten sets a week for a muscle group.
    for (const level of LEVELS)
      for (const kit of [KITS[2], KITS[3], KITS[6], KITS[7]])
        for (const days of [3, 4, 5, 6])
          for (const seed of [0, 1, 2, 3]) {
            const program = build({ goal: 'muscle', level, days, minutes: 45, equipment: kit, seed }, all, names)
            for (const job of ['knee', 'hip', 'push', 'pull'] as const) expect(sets(program, job).reduce((a, b) => a + b, 0), `${job}, ${level}, ${days} days [${kit}] ${seed}`).toBeGreaterThanOrEqual(10)
          }
  })
  it('come back to each large region at least twice a week, from two sessions on', () => {
    for (const goal of ['health', 'strength', 'muscle'] as const)
      for (const level of LEVELS)
        for (const kit of [KITS[3], KITS[7]])
          for (const days of [2, 3, 4, 5, 6]) {
            const program = build({ goal, level, days, minutes: 30, equipment: kit }, all, names)
            for (const job of ['knee', 'hip', 'push', 'pull'] as const) expect(sets(program, job).filter((n) => n > 0).length, `${job}, ${goal}, ${level}, ${days} days [${kit}]`).toBeGreaterThanOrEqual(2)
          }
  })
  it('start the week with a press forward, the only one that gives the chest its work', () => {
    for (const goal of ['strength', 'muscle'] as const)
      for (const level of LEVELS)
        for (const kit of [KITS[2], KITS[3], KITS[6], KITS[7]])
          for (const days of [1, 2, 3, 4]) {
            const first = build({ goal, level, days, minutes: 45, equipment: kit }, all, names).sessions.flatMap((s) => s.items).find((i) => i.job === 'push')!
            expect(bySlug.get(first.slug)!.pattern, `${goal} ${level} ${days} [${kit}]: ${first.slug}`).toBe('horizontal_push')
          }
  })
  it('leave balance exercises to other goals than strength and muscle', () => {
    for (const { p, program } of made) if (p.goal === 'strength' || p.goal === 'muscle') expect(program.sessions.flatMap((s) => s.items).filter((i) => i.job === 'balance').map((i) => i.slug), JSON.stringify(p)).toEqual([])
  })
  it('never repeat an exercise inside a session', () => {
    for (const { program } of made) for (const s of program.sessions) expect(new Set(s.items.map((i) => i.slug)).size).toBe(s.items.length)
  })
  it('are the same for the same answers', () => expect(build(people[7], all, names)).toEqual(build(people[7], all, names)))
})

describe('activities that last, and the movements that come first', () => {
  it('exist and can be seen in 3D', () => expect([...STEADY, ...HARD, ...BASICS].filter((slug) => !bySlug.get(slug)?.animated)).toEqual([]))
})
