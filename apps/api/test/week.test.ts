import { expect, it } from 'vitest'
import { anonymous, subjects, summarise, type Report } from '../src/week'

const NOW = Date.UTC(2027, 0, 20)
const DAY = 86_400_000
let n = 0
const report = (kind: string, text: string, part: Partial<Report> = {}): Report => ({ id: `code${++n}`, kind, text, about: '', language: 'fr', status: 'new', created: NOW - DAY, changed: NOW - DAY, ...part })

it('removes what could say who wrote', () => {
  const said = anonymous('Écrivez à jean.dupont+sport@exemple.fr ou au 06 12 34 56 78, +1 (555) 010-9999, mon compte @jean_d, https://exemple.fr/jean')
  for (const secret of ['jean', 'exemple', '06 12', '555', '9999']) expect(said).not.toContain(secret)
})
it('keeps the numbers that speak about training', () => {
  expect(anonymous('3 séries de 12 à 80 kg, angle de 120 degrés, 2 x 45 s')).toBe('3 séries de 12 à 80 kg, angle de 120 degrés, 2 x 45 s')
})
it('puts together reports about the same page or the same thing, dangers first', () => {
  const groups = subjects([
    report('missing', 'Il manque le jumping jack avec élastique'),
    report('error', 'Le genou traverse le banc', { about: 'exercises/step-up' }),
    report('missing', 'Bonjour, pourriez-vous ajouter le jumping jack avec un élastique ?'),
    report('danger', 'Le dos est rond', { about: 'exercises/barbell-deadlift' }),
    report('error', 'Faute de frappe', { about: 'exercises/step-up' }),
    report('missing', 'Le salto arrière groupé'),
  ])
  expect(groups.map((g) => [g[0].kind, g.length])).toEqual([['danger', 1], ['error', 2], ['missing', 2], ['missing', 1]])
})
it('warns about a danger that has waited for more than 7 days, and publishes totals only', () => {
  const { work, draft, late } = summarise({
    reports: [report('danger', 'Dos rond, signé Camille', { about: 'exercises/barbell-deadlift', created: NOW - 8 * DAY }), report('idea', 'Une idée de Camille'), report('error', 'Corrigé', { status: 'done', changed: NOW - DAY })],
    faults: [{ message: 'x is undefined', page: '/fr/log/', count: 3 }], votes: [{ idea: 'compare', n: 4 }], visits: 1200,
  }, NOW)
  expect(late).toBe(1)
  expect(work).toContain('older than 7 days')
  expect(work).toContain('x is undefined')
  expect(draft).toBe('Week to 2027-01-20.\nReceived: 1 × mistake, 1 × idea.\nAnswered: 1 (1 led to a change).\nStill waiting: 2.\n')
  expect(draft).not.toMatch(/Camille|deadlift/)
})
it('names a proposed exercise without showing its JSON, and never mixes two of them', () => {
  const page = (name: string) => report('page', JSON.stringify({ language: 'fr', name, steps: ['Tenez une charge devant vous.', 'Descendez lentement.'] }))
  const { work, draft } = summarise({ reports: [page('Squat du déménageur'), page('Rotation du discobole'), report('page', '{broken')], faults: [], votes: [], visits: 0 }, NOW)
  expect(work).toContain('fr: Squat du déménageur')
  expect(work).toContain('unreadable')
  expect(work).not.toContain('steps')
  expect(work.match(/## Proposed page/g)).toHaveLength(3)
  expect(draft).toContain('3 × proposed page')
})
it('says so when nothing came', () => {
  expect(summarise({ reports: [], faults: [], votes: [], visits: 0 }, NOW).draft).toContain('Nothing received')
})
