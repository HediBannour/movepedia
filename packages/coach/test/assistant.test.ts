import fs from 'node:fs'
import path from 'node:path'
import type { Entry } from '@movepedia/data/catalogue'
import { describe, expect, it } from 'vitest'
import { choose, complete, musclesIn, readWish, understand } from '../src/assistant'
import { REQUESTS } from './requests'

const all = Object.fromEntries(['en', 'fr'].map((l) => [l, JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, `../../../build/public/data/v1/index.${l}.json`), 'utf8')) as Entry[]]))

const read = (m: string, mentioned: string[] = []) => understand(m, { mentioned })

describe('rules that read a message', () => {
  it.each([
    ['Je suis débutant, je veux me muscler 3 fois par semaine, 45 minutes, avec des haltères', { intent: 'program', level: 'beginner', goal: 'muscle', days: 3, minutes: 45, equipment: ['dumbbell'] }],
    ['Programme de souplesse tous les jours, un quart d\'heure, sans matériel', { intent: 'program', goal: 'mobility', days: 6, minutes: 15, equipment: [] }],
    ['deux séances par semaine d\'une heure en salle de sport pour gagner en force', { intent: 'program', goal: 'strength', days: 2, minutes: 60 }],
    ['J\'habite en appartement, je veux être en forme, une demi-heure 4 fois par semaine', { intent: 'program', goal: 'health', days: 4, minutes: 30, quiet: true }],
    ['1h30 trois fois par semaine pour prendre de la masse, je suis confirmé', { goal: 'muscle', days: 3, minutes: 90, level: 'advanced' }],
    ['un programme sans haltères mais avec un élastique', { intent: 'program', equipment: ['band'] }],
  ])('%s', (message, want) => expect(read(message)).toMatchObject(want))
  it.each([
    ['I want to get stronger, twice a week, 40 minutes, I have a kettlebell and a pull-up bar', { intent: 'program', goal: 'strength', days: 2, minutes: 40, equipment: ['kettlebell', 'pullup_bar'] }],
    ['beginner plan to run 5 km, three times a week', { intent: 'program', goal: 'endurance', level: 'beginner', days: 3 }],
    ['How do I warm up?', { intent: 'guide', guide: 'warm-up' }],
    ['How many sets should I do?', { intent: 'guide', guide: 'load' }],
    ['no equipment, quiet workout for a small flat, half an hour', { intent: 'program', quiet: true, minutes: 30, equipment: [] }],
  ])('%s', (message, want) => expect(read(message)).toMatchObject(want))
  it('says when it did not understand', () => {
    expect(read('blabla truc machin').intent).toBe('unclear')
    expect(read('quel temps fait-il demain ?').intent).toBe('unclear')
  })
  it('never guesses what was not said', () => expect(read('un programme')).toMatchObject({ goal: null, level: null, days: null, minutes: null, quiet: null }))
  it('finds the parts of the body', () => {
    expect(musclesIn('des fessiers et des abdos')).toEqual(['glutes', 'core', 'obliques'])
    expect(musclesIn('I want to come back to sport')).toEqual([])
  })
})

describe('ordinary requests', () => {
  it('understands nearly all of them, in the words that people use', () => {
    const wrong = REQUESTS.flatMap(([message, want, language = 'en']) => {
      const u = understand(message, { mentioned: choose(all[language], message).mentioned })
      const { intent, prefer, equipment, ...rest } = want
      const bad = [
        !intent.includes(u.intent) && `intent ${u.intent}`,
        prefer && !(prefer === true ? u.prefer.length : u.prefer.slice(0, 2).includes(prefer)) && `prefer ${u.prefer.slice(0, 3).join(', ') || 'nothing'}`,
        equipment?.some((x) => !u.equipment.includes(x)) && `equipment ${u.equipment.join(', ') || 'nothing'}`,
        ...Object.entries(rest).map(([k, v]) => u[k as keyof typeof rest] !== v && `${k} ${u[k as keyof typeof rest]}`),
      ].filter(Boolean)
      return bad.length ? [`${message}: ${bad.join('; ')}`] : []
    })
    expect(REQUESTS.length).toBe(240)
    expect(wrong.length, wrong.join('\n')).toBeLessThanOrEqual(3)
  })
  it('proposes common and easy exercises before rare and hard ones', () => {
    const { exact } = choose(all.en, 'show me squats')
    const levels = exact.map((slug) => all.en.find((e) => e.slug === slug)!)
    expect(levels[0].common).toBe(true)
    expect(levels[0].level).toBe('beginner')
  })
  it('takes the longest name that a message contains', () => {
    expect(choose(all.fr, 'je stagne au développé couché').exact[0]).toBe('barbell-bench-press')
    expect(choose(all.fr, 'je stagne au développé couché').exact).not.toContain('developpe')
    expect(choose(all.fr, 'développé').exact[0]).toBe('developpe')
  })
  it('does not take an ordinary word for an exercise', () => {
    expect(choose(all.fr, 'ok ça marche, merci').exact).toEqual([])
    expect(choose(all.fr, 'marche').exact[0]).toBe('brisk-walking')
    expect(choose(all.en, 'three times in a row').exact).not.toContain('barbell-bent-over-row')
  })
  it('keeps to the equipment that is there', () => {
    const { exact } = choose(all.en, 'squats with a kettlebell')
    expect(exact.length).toBeGreaterThan(2)
    for (const slug of exact) expect(all.en.find((e) => e.slug === slug)!.equipment, slug).toContain('kettlebell')
  })
})

describe('the rules, completed by an AI', () => {
  const none = { intent: 'unclear', health: false, goal: null, level: null, days: null, minutes: null, equipment: [], quiet: null, prefer: [], guide: null } as Parameters<typeof complete>[0]
  it('keeps what the rules have read', () => expect(complete({ ...none, intent: 'program', days: 3, equipment: ['band'] }, { ...none, intent: 'guide', guide: 'sleep', days: 5, goal: 'strength', equipment: ['barbell'] })).toEqual({ ...none, intent: 'program', days: 3, goal: 'strength', equipment: ['band'] }))
  it('listens to the AI when the rules have understood nothing', () => expect(complete(none, { ...none, intent: 'guide', guide: 'sleep' })).toMatchObject({ intent: 'guide', guide: 'sleep' }))
  it('never forgets a warning about health', () => {
    expect(complete({ ...none, health: true }, none).health).toBe(true)
    expect(complete(none, { ...none, health: true }).health).toBe(true)
  })
  it('does not believe a long list of equipment', () => {
    expect(complete(none, { ...none, equipment: ['treadmill', 'bike', 'sled'] }).equipment).toEqual([])
    expect(complete(none, { ...none, equipment: ['kettlebell'] }).equipment).toEqual(['kettlebell'])
  })
  it('puts first the exercises that the message names, and never more than eight', () => {
    const out = complete({ ...none, prefer: ['a', 'b'] }, { ...none, prefer: ['c', 'd', 'a'] }, ['named'])
    expect(out.prefer).toEqual(['named', 'c', 'd', 'a', 'b'])
    expect(complete({ ...none, prefer: 'abcdefgh'.split('') }, { ...none, prefer: 'ijkl'.split('') }).prefer).toHaveLength(8)
  })
})

describe('what an AI may answer', () => {
  const choices = ['squat', 'push-up', 'glute-bridge']
  const gear = new Set(['dumbbell', 'band', 'mat'])
  const fine = { intent: 'program', health: false, goal: 'muscle', level: null, days: 3, minutes: 45, equipment: ['dumbbell'], quiet: null, prefer: [2, 0], guide: null }
  it('turns numbers into the exercises of the list', () => expect(readWish(fine, choices, gear)).toMatchObject({ prefer: ['glute-bridge', 'squat'], equipment: ['dumbbell'] }))
  it('drops numbers and equipment that do not exist', () => expect(readWish({ ...fine, prefer: [7, -1, 99, 1, 1], equipment: ['laser', 'band', 'mat'] }, choices, gear)).toMatchObject({ prefer: ['push-up'], equipment: ['band'] }))
  it('keeps numbers of days and minutes within reason', () => expect(readWish({ ...fine, days: 40, minutes: 600 }, choices, gear)).toMatchObject({ days: 6, minutes: 90 }))
  it('counts an answer that leads nowhere as not understood', () => {
    expect(readWish({ ...fine, intent: 'guide', prefer: [] }, choices, gear)).toMatchObject({ intent: 'unclear' })
    expect(readWish({ ...fine, intent: 'guide', prefer: [1] }, choices, gear)).toMatchObject({ intent: 'search', prefer: ['push-up'] })
    expect(readWish({ ...fine, intent: 'search', prefer: [44] }, choices, gear)).toMatchObject({ intent: 'unclear' })
    expect(readWish({ ...fine, intent: 'guide', guide: 'sleep' }, choices, gear)).toMatchObject({ intent: 'guide', guide: 'sleep' })
    expect(readWish({ ...fine, intent: 'program', guide: 'sleep' }, choices, gear)).toMatchObject({ intent: 'program', guide: null })
  })
  it.each([
    [{ ...fine, answer: 'According to Smith et al. (2019), squats cure back pain.' }],
    [{ ...fine, goal: 'cure' }],
    [{ ...fine, prefer: ['squat'] }],
    [{ ...fine, guide: 'https://evil.example' }],
    ['Sure! Here is your plan'],
    [null],
    [[]],
  ])('refuses an answer that says anything else: %j', (raw) => expect(readWish(raw, choices, gear)).toBeNull())
  it('lets nothing invented through, 100 times', () => {
    let seed = 3
    const dice = (n: number) => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) >>> 8) % n
    for (let i = 0; i < 100; i++) {
      const out = readWish({ ...fine, prefer: Array.from({ length: dice(20) }, () => dice(200) - 100), equipment: Array.from({ length: dice(5) }, () => ['dumbbell', 'x-ray', '<script>', 'band'][dice(4)]), ...(dice(4) ? {} : { source: 'Dr Invented, 2021' }) }, choices, gear)
      if (out) {
        expect(out.prefer.every((s) => choices.includes(s))).toBe(true)
        expect(out.equipment.every((s) => gear.has(s))).toBe(true)
        expect(JSON.stringify(out)).not.toContain('Invented')
      }
    }
  })
})
