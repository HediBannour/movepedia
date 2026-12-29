import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, expect, it } from 'vitest'
import { publish } from '../src/build'
import { check, load, published, visible, type Library } from '../src/files'
import type { Exercise, Review } from '../src/schema'

const library = load(path.resolve(import.meta.dirname, '../../..'))
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'movepedia-'))
afterAll(() => fs.rmSync(out, { recursive: true, force: true }))
/** The library with one exercise changed. */
const changed = (slug: string, part: Partial<Exercise>): Library => ({ ...library, exercises: library.exercises.map((e) => (e.slug === slug ? { ...e, ...part } : e)) })
const signed: Review = { status: 'professional', by: 'A. Person', profession: 'Physiotherapist', languages: ['en', 'fr'], on: '2026-12-01', of: '0123456789ab', agreement: 'letters/1' }
/** An exercise that others, a guide and the lists all name. */
const slug = library.guides.flatMap((g) => g.exercises).find((s) => { const e = library.exercises.find((x) => x.slug === s)!; return e.easier.length + e.harder.length > 0 })!

it('shows a sensitive page only after a professional has signed it', () => {
  const [e] = library.exercises
  expect(visible({ ...e, flags: ['sensitive'] })).toBe(false)
  expect(visible({ ...e, flags: ['sensitive'], reviews: [{ status: 'peer', by: 'Someone', languages: ['en', 'fr'], on: '2026-12-01', of: signed.of }] })).toBe(false)
  // A page that was only read in French is not safe in English.
  expect(visible({ ...e, flags: ['sensitive'], reviews: [{ ...signed, languages: ['fr'] }] })).toBe(false)
  expect(visible({ ...e, flags: ['sensitive'], reviews: [signed] })).toBe(true)
})

it('hides a withdrawn page whoever signed it', () => {
  expect(visible({ ...library.exercises[0], flags: ['withdrawn'], reviews: [signed] })).toBe(false)
})

it('refuses a page for people at risk that is not marked as sensitive', () => {
  for (const audience of Object.keys(library.terms.audiences))
    expect(check(changed(slug, { audience: [audience] })).join(), audience).toContain('not flagged "sensitive"')
})

it('leaves no trace of a hidden page in any public file', () => {
  const secret = changed(slug, { flags: ['sensitive'], audience: ['pregnancy'].filter((a) => a in library.terms.audiences) })
  const before = publish(library, path.join(out, 'before'))
  expect(publish(secret, path.join(out, 'after'))).toBe(before - 1)
  const { id, name } = library.exercises.find((e) => e.slug === slug)!
  const said = (folder: string) => (fs.readdirSync(path.join(out, folder), { recursive: true }) as string[]).filter((f) => {
    const file = path.join(out, folder, f)
    if (fs.statSync(file).isDirectory()) return false
    const words = fs.readFileSync(file, 'latin1')
    return path.basename(f) === `${slug}.json` || [`"${slug}"`, id, `"${name.en}"`].some((w) => words.includes(w))
  })
  expect(said('before').length).toBeGreaterThan(5)
  expect(said('after')).toEqual([])
  expect(published(secret).guides.flatMap((g) => g.exercises)).not.toContain(slug)
}, 60_000)
