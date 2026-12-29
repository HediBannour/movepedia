import { describe, expect, it } from 'vitest'
import { both, fill, typeset, ui } from '../src/i18n/ui'

const en = { title: "The body's name", count: { one: '{n} day', other: '{n} days' }, list: ['One', 'Two'], n: 3 } as const
const fr = { title: "L'essai : oui ?", count: { one: '{n} jour', other: '{n} jours' }, list: ['Un', 'Deux'], n: 3 } as const
const spoken = (x: unknown, l: string) => (x as Record<string, unknown>)[l]

describe('the words of the site', () => {
  it('stay in two languages when nobody adds one', () => {
    expect(Object.keys(both(en, fr))).toEqual(['en', 'fr'])
    expect(Object.keys(ui)).toEqual(['en', 'fr'])
  })
  it('take a third language, and fall back to English for each text that is missing', () => {
    const t = both(en, fr, JSON.stringify({ es: { title: 'El nombre', count: { other: '{n} días' }, list: { 1: 'Dos' } } }))
    expect(spoken(t, 'es')).toEqual({ title: 'El nombre', count: { one: '{n} day', other: '{n} días' }, list: ['One', 'Dos'], n: 3 })
    expect(t.en.title).toBe('The body\u2019s name')
  })
  it('never take what is not a text', () => {
    const t = both(en, fr, JSON.stringify({ es: { title: { bad: 1 }, n: 'seven', extra: 'x' } }))
    expect(spoken(t, 'es')).toEqual({ ...en, title: 'The body\u2019s name' })
  })
  it('are set as a printer would', () => {
    expect(typeset("L'essai : « oui » ?", 'fr')).toBe('L\u2019essai\u00a0: «\u00a0oui\u00a0»\u00a0?')
    expect(typeset("don't stop: now", 'en')).toBe('don\u2019t stop: now')
    expect(fill('{n} of {all}', { n: 1, all: 2 })).toBe('1 of 2')
  })
  it('have the same holes in both languages', () => {
    const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join()
    const walk = (a: unknown, b: unknown, at: string): string[] =>
      typeof a === 'string' ? (holes(a) === holes(b as string) ? [] : [at]) : Object.keys(a as object).flatMap((k) => walk((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], `${at}/${k}`))
    expect(walk(ui.en, ui.fr, 'ui')).toEqual([])
  })
})
