import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { entry } from '../src/catalogue'
import { load } from '../src/files'
import { Search } from '../src/search'
import { EVERYDAY } from './everyday'
import { QUERIES } from './queries'

const library = load(path.resolve(import.meta.dirname, '../../..'))

describe.each(['en', 'fr'] as const)('search in %s', (language) => {
  const words = (kind: 'patterns' | 'practices') => Object.fromEntries(Object.entries(library.terms[kind]).map(([k, v]) => [k, v[language]]))
  const names = { muscle: Object.fromEntries(library.muscles.map((m) => [m.id, `${m.name[language]} ${m.plain[language]}`])), equipment: Object.fromEntries(library.equipment.map((e) => [e.id, e.name[language]])), pattern: words('patterns'), practice: words('practices') }
  const search = new Search(library.exercises.map((e) => entry(e, language)), language, (kind, id) => names[kind][id])

  it('finds the exercise among the first five for 95 % of the queries', () => {
    const missed = QUERIES[language].filter(([q, good]) => !search.find(q).slice(0, 5).some((s) => good.includes(s)))
    const report = missed.map(([q]) => `${q} -> ${search.find(q).slice(0, 5).join(', ')}`)
    expect(report.length, report.join('\n')).toBeLessThanOrEqual(QUERIES[language].length * 0.05)
  })

  it('puts the page that everybody expects first', () => {
    expect(EVERYDAY[language].filter(([name, slug]) => search.find(name)[0] !== slug).map(([name, slug]) => `${name}: ${search.find(name)[0]} instead of ${slug}`)).toEqual([])
  })

  it('finds a whole discipline by its name', () => {
    const word = { en: { yoga: 'yoga', pilates: 'pilates', water: 'aquafit', martial_arts: 'boxing' }, fr: { yoga: 'yoga', pilates: 'pilates', water: 'aquagym', martial_arts: 'boxe' } }[language]
    for (const [practice, query] of Object.entries(word)) {
      const members = library.exercises.filter((e) => e.practices.includes(practice)).map((e) => e.slug)
      const found = search.find(query, 200)
      expect(members.length, practice).toBeGreaterThan(10)
      expect(members.filter((m) => !found.includes(m)), query).toEqual([])
    }
    const swims = library.exercises.filter((e) => e.pattern === 'swim').map((e) => e.slug)
    const swimming = search.find(language === 'fr' ? 'natation' : 'swimming', 200)
    expect(swims.filter((s) => !swimming.includes(s))).toEqual([])
    // An existing word is not taken for a mistake: "natation" once brought "rotation".
    if (language === 'fr') expect(search.find('natation').filter((s) => /rotation/.test(s))).toEqual([])
  })

  it('answers within 50 ms', () => {
    const start = performance.now()
    for (const [q] of QUERIES[language]) search.find(q)
    expect((performance.now() - start) / QUERIES[language].length).toBeLessThan(50)
  })

  it('returns nothing for nothing and survives odd input', () => {
    expect(search.find('')).toEqual([])
    expect(search.find('   ')).toEqual([])
    expect(search.find('🏋️ <script> \\ ((')).toBeInstanceOf(Array)
    expect(search.find('x'.repeat(5000)).length).toBeLessThanOrEqual(50)
  })
})
