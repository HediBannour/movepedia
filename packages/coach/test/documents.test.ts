import { describe, expect, it } from 'vitest'
import { records } from '../src/log'
import { backup, exportDue, incoming, restore, unseen, type Doc } from '../src/documents'

const docs: Doc[] = [
  { id: 'favorite:push-up', kind: 'favorite', changed: 1, data: { slug: 'push-up' } },
  { id: 'c1', kind: 'collection', changed: 2, data: { name: 'Été 2027 « maison »', slugs: ['push-up', 'squat'] } },
  { id: 'goal:week', kind: 'goal', changed: 3, data: { type: 'week', sessions: 3 } },
  { id: 'g2', kind: 'goal', changed: 4, data: { type: 'exercise', slug: 'plank', what: 'seconds', value: 90 } },
  { id: 'm1', kind: 'measure', changed: 4, data: { test: 'one-leg-balance', at: '2026-12-25', left: 41.5, right: 38 } },
  { id: 'settings', kind: 'settings', changed: 5, data: { theme: 'dark', comfort: true, body: 'female', unit: 'lb' } },
  { id: 's1', kind: 'session', changed: 6, data: { at: '2026-12-25T18:30', name: 'A', minutes: 42, done: [{ slug: 'squat', name: 'Squat', sets: [{ kind: 'work', reps: 10, weight: 42.5, effort: 7.5 }] }] } },
  { id: 'p1', kind: 'program', changed: 7, data: { version: 1, name: 'P', weeks: 8, missing: [], sessions: [{ name: 'S', items: [{ slug: 'squat', part: 'main', sets: 3, from: 8, to: 12, unit: 'reps', rest: 90 }] }] } },
]

describe('the file with everything', () => {
  it('comes back the same', () => {
    expect(restore(backup(docs, new Date(0)))).toEqual({ docs, refused: 0 })
  })
  it('leaves out what is damaged and keeps the rest', () => {
    const file = JSON.parse(backup(docs, new Date(0)))
    file.docs[1].data.slugs = ['../../etc']
    file.docs.push({ id: 'x', kind: 'unknown', changed: 1, data: {} }, null, { id: '<script>', kind: 'favorite', changed: 1, data: { slug: 'a' } })
    const back = restore(JSON.stringify(file))!
    expect(back.refused).toBe(4)
    expect(back.docs.map((d) => d.id)).toEqual(docs.filter((d) => d.id !== 'c1').map((d) => d.id))
  })
  it('refuses other files', () => {
    for (const text of ['', '{', '[]', '{"movepedia":2,"docs":[]}', 'null', '{"docs":[]}']) expect(restore(text)).toBeNull()
  })
  it('never replaces a newer document with an older one', () => {
    const here = [{ id: 'c1', changed: 10 }, { id: 'g2', changed: 4 }, { id: 's1', changed: 5 }]
    expect(incoming(here, docs).map((d) => d.id)).toEqual(['favorite:push-up', 'goal:week', 'm1', 'settings', 's1', 'p1'])
  })
})

it('does not bring the same session twice', () => {
  const w = { at: '2026-01-01T10:00', name: 'Legs', done: [] }
  expect(unseen([w], [{ ...w }, { ...w, at: '2026-01-02T10:00' }])).toHaveLength(1)
})

it('asks for an export every month', () => {
  const day = 86_400_000
  expect(exportDue(null, null, 100 * day)).toBe(false)
  expect(exportDue(0, null, 29 * day)).toBe(false)
  expect(exportDue(0, null, 31 * day)).toBe(true)
  expect(exportDue(0, 20 * day, 31 * day)).toBe(false)
  expect(exportDue(0, 20 * day, 51 * day)).toBe(true)
})

describe('best results', () => {
  const day = (at: string, sets: object[], slug: string | null = 'squat') => ({ at: `2026-01-${at}T10:00`, name: 'S', done: [{ slug, name: 'x', sets: sets.map((s) => ({ kind: 'work' as const, ...s })) }] })
  it('says nothing the first time', () => expect(records(day('02', [{ weight: 50, reps: 5 }]), [])).toEqual([]))
  it('finds the best set, not the last one', () => {
    const [best] = records(day('03', [{ weight: 60, reps: 5 }, { weight: 50, reps: 8 }]), [day('02', [{ weight: 50, reps: 5 }])])
    expect(best).toMatchObject({ slug: 'squat', what: 'max', set: { weight: 60, reps: 5 } })
  })
  it('does not count an equal result or a warm-up', () => {
    const before = [day('02', [{ reps: 12 }])]
    expect(records(day('03', [{ reps: 12 }]), before)).toEqual([])
    expect(records(day('03', [{ reps: 10 }, { reps: 20, kind: 'warmup' }]), before)).toEqual([])
    expect(records(day('03', [{ reps: 13 }]), before)).toMatchObject([{ what: 'reps', set: { reps: 13 } }])
  })
  it('leaves out names that Movepedia does not know', () => expect(records(day('03', [{ reps: 13 }], null), [day('02', [{ reps: 1 }], null)])).toEqual([]))
})
