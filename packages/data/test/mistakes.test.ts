import path from 'node:path'
import { expect, it } from 'vitest'
import { ALIKE, check, load } from '../src/files'

const library = load(path.resolve(import.meta.dirname, '../../..'))

it('refuses a page that tells the same mistake twice in other words', () => {
  for (const id of ALIKE.flat()) expect(library.mistakes, id).toHaveProperty(id)
  const [first, ...others] = library.exercises
  const mistakes = [{ id: 'hips-sag', form: 'sag' }, { id: 'hips-drop' }]
  expect(check({ ...library, exercises: [{ ...first!, mistakes }, ...others] })).toEqual([`${first!.slug}: the same mistake in other words: hips-sag, hips-drop`])
})
