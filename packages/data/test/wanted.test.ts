import fs from 'node:fs'
import path from 'node:path'
import { expect, it } from 'vitest'
import { parse } from 'yaml'
import { load } from '../src/files'

const root = path.resolve(import.meta.dirname, '../../..')
const wanted = parse(fs.readFileSync(path.join(root, 'data/wanted.yaml'), 'utf8')) as { family: string; en: string; fr: string }[]
const { exercises, terms } = load(root)
const plain = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

it('asks only for movements that are missing, in both languages, once', () => {
  const known = new Set(exercises.flatMap((e) => [e.name.en, e.name.fr, ...e.aliases.en, ...e.aliases.fr].map(plain)))
  expect(wanted.filter((w) => known.has(plain(w.en)) || known.has(plain(w.fr)))).toEqual([])
  expect(wanted.filter((w) => !(w.family in terms.patterns))).toEqual([])
  expect(new Set(wanted.map((w) => plain(w.en))).size).toBe(wanted.length)
  expect(new Set(wanted.map((w) => plain(w.fr))).size).toBe(wanted.length)
})
