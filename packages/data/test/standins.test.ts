/** "Instead of this exercise": what a page, a programme and an agent propose. */
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { alternatives, entry, FIRST, FREE, offered, usual } from '../src/catalogue'
import { load } from '../src/files'

const all = load(path.resolve(import.meta.dirname, '../../..')).exercises.map((e) => entry(e, 'en'))
const by = new Map(all.map((e) => [e.slug, e]))
const of = (slug: string, steps = false) => alternatives(by.get(slug)!, all, 6, steps)
const slugs = (slug: string, steps = false) => of(slug, steps).map((e) => e.slug)

describe('stand-ins', () => {
  it('gives a real choice for the exercises that everybody knows', () => {
    const poor = all.filter((e) => e.common && offered(e) && !e.practices.length && of(e.slug, true).length < 3).map((e) => e.slug)
    expect(poor).toEqual([])
  })
  it('does not replace an exercise with a kick, a dance step or a massage, nor the other way round', () => {
    const apart = ['martial_arts', 'dance', 'sports', 'massage', 'breathing']
    const kinds = (practices: string[]) => practices.filter((p) => apart.includes(p))
    const wrong = all.flatMap((e) => of(e.slug).filter((x) => (kinds(e.practices).length ? !x.practices.some((p) => e.practices.includes(p)) : kinds(x.practices).length && offered(e))).map((x) => `${e.slug} -> ${x.slug}`))
    expect(wrong).toEqual([])
  })
  it('never answers strength work with a mere stretch', () => {
    expect(slugs('dumbbell-goblet-squat')).not.toContain('capoeira-squat-guard')
    for (const slug of ['dumbbell-goblet-squat', 'barbell-squat', 'forward-lunge']) for (const e of of(slug)) expect(e.goals.some((g) => ['strength', 'muscle', 'endurance', 'power', 'conditioning'].includes(g)), `${slug} -> ${e.slug}`).toBe(true)
  })
  it('does not send someone who presses a bar to the push-up against a wall', () => {
    expect(slugs('barbell-bench-press')).not.toContain('wall-push-up')
    expect(slugs('barbell-bench-press', true)).not.toContain('wall-push-up')
  })
  it('shows other equipment on a page, and the closest exercises first in a programme', () => {
    const gear = (e: { equipment: string[] }) => e.equipment.filter((x) => !FREE.has(x)).sort().join('+')
    const page = of('barbell-bench-press').map(gear)
    expect(new Set(page).size).toBe(page.length)
    // The page has its own lists for the steps; a programme has none.
    expect(slugs('dumbbell-goblet-squat')).not.toContain('bodyweight-squat')
    expect(slugs('dumbbell-goblet-squat', true)).toContain('dumbbell-front-squat')
  })
  it('keeps a pose, a kick and a massage among their own', () => {
    expect(slugs('warrior-ii')[0]).toBe('warrior-i')
    expect(slugs('roller-calves')).toEqual(['ball-foot-massage'])
    expect(slugs('jab')).toContain('shadow-boxing')
  })
  it('leads from one way of breathing to another, although no muscle works there', () => {
    expect(by.get('box-breathing')!.primary).toEqual([])
    expect(slugs('box-breathing').length).toBeGreaterThan(2)
    for (const e of of('box-breathing')) expect(e.practices).toContain('breathing')
  })
})

it('begins a list with the movements that everybody knows', () => {
  const list = [...all].sort(usual('en'))
  expect(list.slice(0, FIRST.length).map((e) => e.slug)).toEqual(FIRST)
  expect(FIRST.filter((s) => !by.get(s)?.common || !by.get(s)?.animated)).toEqual([])
})
