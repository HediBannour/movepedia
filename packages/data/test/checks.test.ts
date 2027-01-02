import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { knownAs, titled } from '../src/catalogue'
import { check, load, published, standing, type Library } from '../src/files'
import { fingerprint } from '../src/review'
import { LANGUAGES, reviewIn, type Exercise } from '../src/schema'

const library = load(path.resolve(import.meta.dirname, '../../..'))
const e = library.exercises.find((x) => x.slug === 'push-up')!
const FILM = 'the movement that was seen'
const line = (of: string) => ({ by: 'Some AI 1.0', on: '2027-01-02', of })
/** The library in which an AI has checked this one page, as it is today. */
const seen: Library = { ...library, films: new Map([[e.slug, FILM]]), checks: { [e.slug]: line(fingerprint(e, library, LANGUAGES, FILM)) } }
const edited = (part: Partial<Exercise>): Library => ({ ...seen, exercises: seen.exercises.map((x) => (x === e ? { ...x, ...part } : x)) })

describe('what an AI has checked', () => {
  it('stands for the words and the movement that it read', () => {
    expect([...standing(seen).keys()]).toEqual([e.slug])
  })

  it('falls as soon as one of them changes', () => {
    const [id] = e.mistakes.map((m) => m.id)
    const { label, fix } = library.mistakes[id!]!
    const after: Record<string, Library> = {
      'a word in one language': edited({ steps: { ...e.steps, fr: [...e.steps.fr.slice(1), 'Autre chose.'] } }),
      'a muscle': edited({ muscles: e.muscles.slice(1) }),
      'a sentence that other pages share': { ...seen, mistakes: { ...seen.mistakes, [id!]: { label, fix: { ...fix, en: `${fix.en} Now.` } } } },
      'the movement': { ...seen, films: new Map([[e.slug, 'another movement']]) },
      'a movement that is gone': { ...seen, films: new Map([[e.slug, null]]) },
    }
    for (const [what, now] of Object.entries(after)) expect(standing(now).size, what).toBe(0)
  })

  it('is never a review, and publishes nothing by itself', () => {
    expect(reviewIn(seen.exercises.find((x) => x.slug === e.slug)!.reviews, 'en')).toBe(reviewIn(e.reviews, 'en'))
    expect(check(edited({ reviews: [{ status: 'peer', by: 'Claude Opus 5.6', languages: ['en', 'fr'], on: '2027-01-02', of: seen.checks[e.slug]!.of }] })).join()).toContain('only a person can review')
  })

  it('cannot open a page made for people who may be at risk', () => {
    const risk = library.exercises.find((x) => x.flags.includes('sensitive'))!
    const now: Library = { ...seen, checks: { [risk.slug]: line(fingerprint(risk, library, LANGUAGES, '')) } }
    expect(check(now).join()).toContain(`${risk.slug}: made for people who may be at risk`)
    expect(published(now).exercises.some((x) => x.slug === risk.slug)).toBe(false)
  })

  it('names pages that exist', () => {
    expect(check({ ...seen, checks: { 'no-such-page': line('0123456789ab') } }).join()).toContain('unknown exercise "no-such-page"')
  })
})

it('gives a page the name that people look for, when its own name does not say it', () => {
  expect(knownAs('Enroulement du buste', ['Crunch', 'Abdos'])).toBe('Crunch')
  expect(knownAs('Push-up', ['Press-up'])).toBe('Press-up')
  for (const [name, other] of [['Push-up', 'Pushups'], ['Développé couché à la barre', 'Développé couché'], ['Squat', 'Squats'], ['Traction', 'Tractions pronation'], ['Développé couché avec haltères', 'Développé haltères']] as const) expect(knownAs(name, [other]), name).toBeUndefined()
  expect(knownAs('Plank', [])).toBeUndefined()
})

it('leaves out another name that only says the same words in another way', () => {
  for (const [name, other] of [['Dumbbell Front Raise', 'DB Front Raise'], ['Band Pull-Apart', 'Banded Pull-Apart'], ['Jumping Lunges', 'Jump Lunges'], ['Jogging in Place', 'Jog in Place'], ['Single-Leg Glute Bridge', 'One-Leg Glute Bridge'], ["Farmer's Carry", 'Farmer Carry'], ['Genou vers la poitrine', 'Un genou à la poitrine'], ['Talons-fesses', 'Talons aux fesses'], ['Pompe à un bras', 'Pompe avec un bras']] as const) expect(knownAs(name, [other]), name).toBeUndefined()
  for (const [name, other] of [['Cable Pec Fly', 'Cable Crossover'], ['Barbell Curl', 'Barbell Bicep Curl'], ['Jab-Cross Combination', 'One-Two Combo'], ['Coquillage', 'Clamshell']] as const) expect(knownAs(name, [other]), name).toBe(other)
})

it('keeps one pair of brackets in a title', () => {
  expect(titled('Enroulement du dos (Pilates)', 'Roll-up')).toBe('Enroulement du dos (Pilates, Roll-up)')
  expect(titled('Good Mornings', 'Hinge')).toBe('Good Mornings (Hinge)')
  expect(titled('Plank', undefined)).toBe('Plank')
})
