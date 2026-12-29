import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { entry } from '../src/catalogue'
import { load } from '../src/files'
import { Search } from '../src/search'
import { EVERYDAY } from './everyday'

const library = load(path.resolve(import.meta.dirname, '../../..'))

/** One slip of the finger in the longest word: two letters swapped, one left out, one typed twice. */
const slips = (name: string) => {
  const word = name.split(' ').sort((a, b) => b.length - a.length)[0]!
  if (word.length < 5) return []
  const at = (n: number) => [word[n] === word[n + 1] ? '' : word.slice(0, n) + word[n + 1] + word[n] + word.slice(n + 2), word.slice(0, n) + word.slice(n + 1), word.slice(0, n + 1) + word.slice(n)]
  return [...word].slice(0, -1).flatMap((_, n) => at(n).map((w, kind) => ({ kind: ['swapped', 'left out', 'twice'][kind]!, typed: w && name.replace(word, w) }))).filter((s) => s.typed)
}

describe.each(['en', 'fr'] as const)('a slip of the finger in %s', (language) => {
  const words = (kind: 'patterns' | 'practices') => Object.fromEntries(Object.entries(library.terms[kind]).map(([k, v]) => [k, v[language]]))
  const names = { muscle: Object.fromEntries(library.muscles.map((m) => [m.id, `${m.name[language]} ${m.plain[language]}`])), equipment: Object.fromEntries(library.equipment.map((e) => [e.id, e.name[language]])), pattern: words('patterns'), practice: words('practices') }
  const search = new Search(library.exercises.map((e) => entry(e, language)), language, (kind, id) => names[kind][id]!)

  it.each(['swapped', 'left out', 'twice'])('still brings the page that everybody expects: a letter %s', (kind) => {
    const tried = EVERYDAY[language].flatMap(([name, slug]) => slips(name).filter((s) => s.kind === kind).map((s) => ({ ...s, slug })))
    const missed = tried.filter(({ typed, slug }) => !search.find(typed).slice(0, 5).includes(slug))
    expect(tried.length).toBeGreaterThan(100)
    expect(missed.length / tried.length, `${missed.length} of ${tried.length}: ${missed.slice(0, 40).map((m) => `${m.typed} -> ${m.slug}`).join(', ')}`).toBeLessThan(0.03)
  })

  it('answers from the first letter to the last', () => {
    const begun = [...new Set(EVERYDAY[language].flatMap(([name]) => [...name].map((_, n) => name.slice(0, n + 1))))]
    expect(begun.filter((b) => !search.find(b).length)).toEqual([])
  })
})
