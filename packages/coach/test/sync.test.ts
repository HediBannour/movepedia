import { describe, expect, it } from 'vitest'
import { backup, restore, type Doc } from '../src/documents'
import { portion, readChange, same, SEND, settle, SyncAnswer, type Change, type Stored } from '../src/sync'

const program = (name: string) => ({ version: 1, name, weeks: 8, sessions: [], missing: [] })
const NOW = 1_800_000_000_000

/** A tiny server and two devices, to replay what happens when both were offline. */
class Server {
  docs = new Map<string, Stored>()
  rev = 0
  sync(changes: Change[]) {
    const writes = changes.flatMap((c) => {
      const out = settle(this.docs.get(c.id), c)
      return out.filter((d) => !(this.docs.has(d.id) && same(this.docs.get(d.id)!.data, d.data) && this.docs.get(d.id)!.deleted === d.deleted))
    })
    if (writes.length) this.rev++
    for (const w of writes) this.docs.set(w.id, { ...w, rev: this.rev })
  }
  names = () => [...this.docs.values()].filter((d) => !d.deleted).map((d) => (d.data as { name: string }).name).sort()
}
const change = (id: string, name: string, changed: number, base = 0): Change => ({ id, kind: 'program', data: program(name), changed, deleted: false, base })

describe('two devices', () => {
  it('keeps both versions of a programme changed offline on each', () => {
    const s = new Server()
    s.sync([change('p', 'first', 1)])
    s.sync([change('p', 'from the phone', 5, 1)])
    s.sync([change('p', 'from the computer', 9, 1)])
    expect(s.names()).toEqual(['from the computer', 'from the phone'])
    expect((s.docs.get('p')!.data as { name: string }).name).toBe('from the computer')
  })
  it('gives the second version a name that devices, the server and a file all accept', () => {
    const s = new Server()
    const id = 'x'.repeat(120)
    s.sync([change(id, 'first', NOW)])
    s.sync([change(id, 'from the phone', NOW + 5, 1)])
    s.sync([change(id, 'from the computer', NOW + 9, 1)])
    const docs = [...s.docs.values()]
    expect(docs).toHaveLength(2)
    expect(SyncAnswer.parse({ rev: s.rev, more: false, refused: [], docs }).docs).toHaveLength(2)
    for (const d of docs) expect(readChange({ ...d, base: d.rev }, NOW + 10), d.id).not.toBeNull()
    expect(restore(backup(docs as unknown as Doc[], new Date(NOW)))).toMatchObject({ refused: 0, docs: [{}, {}] })
    // Changed again on two devices, the second version gets a second version too.
    const copy = docs.find((d) => d.id !== id)!
    s.sync([change(copy.id, 'phone again', NOW + 20, copy.rev)])
    s.sync([change(copy.id, 'computer again', NOW + 30, copy.rev)])
    expect(SyncAnswer.parse({ rev: s.rev, more: false, refused: [], docs: [...s.docs.values()] }).docs).toHaveLength(3)
  })
  it('gives the same result when the older change arrives last', () => {
    const s = new Server()
    s.sync([change('p', 'first', 1)])
    s.sync([change('p', 'from the computer', 9, 1)])
    s.sync([change('p', 'from the phone', 5, 1)])
    expect(s.names()).toEqual(['from the computer', 'from the phone'])
    expect((s.docs.get('p')!.data as { name: string }).name).toBe('from the computer')
  })
  it('does not multiply copies when an answer was lost and the device sends again', () => {
    const s = new Server()
    s.sync([change('p', 'first', 1)])
    s.sync([change('p', 'phone', 5, 1)])
    const lost = change('p', 'computer', 9, 1)
    s.sync([lost])
    s.sync([lost])
    s.sync([lost])
    expect(s.names()).toEqual(['computer', 'phone'])
  })
  it('lets a simple change follow the version that the device knew', () => {
    const s = new Server()
    s.sync([change('p', 'first', 1)])
    s.sync([change('p', 'second', 2, 1)])
    expect(s.names()).toEqual(['second'])
  })
  it('prefers writing over deleting, in both orders', () => {
    const gone: Change = { id: 'p', kind: 'program', data: null, changed: 9, deleted: true, base: 1 }
    const a = new Server()
    a.sync([change('p', 'first', 1)])
    a.sync([gone])
    a.sync([change('p', 'edited offline', 5, 1)])
    expect(a.names()).toEqual(['edited offline'])
    const b = new Server()
    b.sync([change('p', 'first', 1)])
    b.sync([change('p', 'edited offline', 5, 1)])
    b.sync([gone])
    expect(b.names()).toEqual(['edited offline'])
  })
  it('deletes when nobody else wrote', () => {
    const s = new Server()
    s.sync([change('p', 'first', 1)])
    s.sync([{ id: 'p', kind: 'program', data: null, changed: 2, deleted: true, base: 1 }])
    expect(s.names()).toEqual([])
  })
  it('takes the last word for a favourite', () => {
    const held: Stored = { id: 'favorite:squat', kind: 'favorite', data: { slug: 'squat' }, changed: 5, deleted: false, rev: 3 }
    expect(settle(held, { id: held.id, kind: 'favorite', data: null, changed: 9, deleted: true, base: 1 })).toHaveLength(1)
    expect(settle(held, { id: held.id, kind: 'favorite', data: null, changed: 2, deleted: true, base: 1 })).toHaveLength(0)
  })
  it('loses nothing in 300 random stories of three devices', () => {
    let seed = 7
    const dice = (n: number) => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) >>> 8) % n
    for (let story = 0; story < 300; story++) {
      const s = new Server()
      const known = [0, 0, 0]
      const last: string[] = ['', '', '']
      s.sync([change('p', 'start', 1)])
      known.fill(1)
      for (let step = 2; step < 12; step++) {
        const d = dice(3)
        const name = `d${d}s${step}`
        s.sync([change('p', name, 1 + dice(50), known[d])])
        last[d] = name
        // What was just written is there, under one name or another.
        expect(s.names()).toContain(name)
        if (dice(2)) known[d] = s.docs.get('p')!.rev
      }
    }
  })
})

describe('what a device may send', () => {
  it('sends a long list in small portions, and a very long document alone', () => {
    const [short, long] = [{ data: program('x') }, { data: program('x'.repeat(80_000)) }]
    expect(portion([])).toEqual([])
    expect(portion([short, short])).toHaveLength(2)
    expect(portion(Array(500).fill(short))).toHaveLength(SEND)
    expect(portion([long, short])).toEqual([long])
    expect(portion([short, long])).toEqual([short])
    expect(portion([{ data: null }, short])).toHaveLength(2)
  })
  it('refuses results of tests, settings and broken documents', () => {
    const at = { changed: 1, base: 0, deleted: false }
    expect(readChange({ id: 'm', kind: 'measure', data: { test: 'one-leg-balance', at: '2026-12-25', value: 20 }, ...at }, NOW)).toBeNull()
    expect(readChange({ id: 's', kind: 'settings', data: { theme: 'dark' }, ...at }, NOW)).toBeNull()
    expect(readChange({ id: 'p', kind: 'program', data: { name: 1 }, ...at }, NOW)).toBeNull()
    expect(readChange({ id: '../x', kind: 'program', data: program('x'), ...at }, NOW)).toBeNull()
    expect(readChange({ id: 'p', kind: 'program', data: program('x'), ...at }, NOW)).not.toBeNull()
  })
  it('does not believe a clock that runs ahead', () => {
    expect(readChange({ id: 'p', kind: 'program', data: program('x'), changed: NOW * 2, base: 0 }, NOW)!.changed).toBe(NOW + 60_000)
  })
})
