import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import type { Entry } from '../src/catalogue'
import { lookup, rows, type Table } from '../src/lookup'
import { unpack } from '../src/pack'

const read = <T>(name: string): T => JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, '../../../build/public/data/v1', name), 'utf8'))

describe.each(['en', 'fr'] as const)('the light lists in %s', (language) => {
  const all = read<Entry[]>(`index.${language}.json`)

  it('give our pages the same exercises as the public list', () => {
    expect(unpack(read(`list.${language}.json`))).toEqual(all)
  })

  it('give the server every exercise that anybody may see, ready to be searched', () => {
    const table = rows(read<Table>(`server.${language}.json`))
    expect(table.map((r) => r.entry)).toEqual(all.filter((e) => !e.flags.length && !e.audience.length).map((e) => ({ ...e, aliases: [] })))
    const first = (query: string) => lookup(table, query, language, () => true, 1)[0]!.slug
    expect(first(language === 'en' ? 'push-ups' : 'pompes')).toBe('push-up')
    // By another name than its own.
    const odd = all.find((e) => e.slug === 'barbell-box-squats')!
    expect(first(odd.aliases[0]!)).toBe('barbell-box-squats')
    // Not one more curl for the arms.
    expect(first('leg curl')).toBe('lying-leg-curl')
  })

  it('lead the server to an exercise by each of its names', () => {
    const table = rows(read<Table>(`server.${language}.json`))
    const some = all.filter((e, i) => i % 12 === 0 && !e.flags.length && !e.audience.length)
    const lost = some.flatMap((e) => [
      ...(lookup(table, e.name, language, () => true, 1)[0]?.slug === e.slug ? [] : [e.name]),
      ...e.aliases.filter((a) => !lookup(table, a, language, () => true, 5).some((x) => x.slug === e.slug)),
    ])
    expect(some.length).toBeGreaterThan(100)
    expect(lost).toEqual([])
  }, 60_000)
})
