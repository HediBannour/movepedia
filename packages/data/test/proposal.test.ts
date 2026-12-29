import path from 'node:path'
import { expect, it } from 'vitest'
import { check, load } from '../src/files'
import { closest, draft, Proposal, unknownWords } from '../src/proposal'

const library = load(path.resolve(import.meta.dirname, '../../..'))
const like = library.exercises.find((e) => e.slug === 'jefferson-squat')!
const sent = {
  language: 'fr', name: 'Squat  du   déménageur', aliases: ['Squat au carton'], position: 'standing', level: 'beginner', measure: 'reps', one_sided: false, goals: ['strength'], equipment: ['none'], main: ['quads', 'glutes'], helping: ['forearms'],
  steps: ['Tenez un carton contre vous', 'Descendez en gardant le dos droit.', 'Remontez en poussant dans le sol.'], mistakes: '', own: true,
}
const problems = (e: ReturnType<typeof draft>) => check({ ...library, exercises: [...library.exercises, e] }).filter((p) => p.startsWith(e.slug))

it('becomes a page that waits for its translation, then is complete', () => {
  const page = draft(Proposal.parse(sent), like, "Mover's Squat", library.exercises)
  expect(page).toMatchObject({ slug: 'mover-s-squat', name: { en: "Mover's Squat", fr: 'Squat du déménageur' }, pattern: 'squat', cautions: like.cautions, animation: null, reviews: [] })
  expect(library.exercises.map((e) => e.id)).not.toContain(page.id)
  expect(page.steps.fr[0]).toBe('Tenez un carton contre vous.')
  expect(problems(page)).toEqual(['mover-s-squat: a draft: something still has to be translated'])
  page.steps.en = ['Hold a box against you.', 'Go down with a straight back.', 'Stand up by pushing the floor.']
  expect(problems(page)).toEqual([])
})
it('stays hidden when it looks like a page for people who may be at risk', () => {
  const page = draft(Proposal.parse(sent), library.exercises.find((e) => e.audience.includes('wheelchair'))!, "Mover's Squat", library.exercises)
  expect(page.flags).toEqual(['sensitive'])
})
it('names the pages that look like it', () => {
  const near = closest(Proposal.parse(sent), library.exercises)
  expect(near).toHaveLength(5)
  for (const e of near) expect(e.muscles.filter((m) => m.role === 'primary').some((m) => ['quads', 'glutes'].includes(m.id))).toBe(true)
})
it.each([
  ['somebody else\'s text', { own: false }], ['no step', { steps: [] }], ['a muscle twice', { main: ['quads', 'quads'] }], ['a muscle in both lists', { helping: ['quads'] }],
  ['nothing and a bar', { equipment: ['none', 'barbell'] }], ['a very long step', { steps: ['x'.repeat(300), 'Two two', 'Three'] }], ['a field that does not exist', { flags: [] }], ['a program', { main: ['<script>'] }],
])('refuses %s', (_, part) => expect(Proposal.safeParse({ ...sent, ...part }).success).toBe(false))
it('knows which words do not exist', () => {
  const { positions, goals } = library.terms
  const of = (list: { id: string }[]) => Object.fromEntries(list.map((x) => [x.id, 1]))
  const words = { positions, goals, equipment: of(library.equipment), muscles: of(library.muscles) }
  expect(unknownWords(Proposal.parse(sent), words)).toEqual([])
  expect(unknownWords(Proposal.parse({ ...sent, position: 'constructor', main: ['wings'] }), words)).toEqual(['constructor', 'wings'])
})
