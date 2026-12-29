/** Keeps the documents of one account the same on every device. The rules are in packages/coach/src/sync.ts. */
import { MOST_BYTES, MOST_DOCS, PAGE, readChange, same, settle, SyncRequest, type Change, type Stored } from '@movepedia/coach/sync'
import { Hono } from 'hono'
import { signedIn } from './account'
import { Refusal, type App, type Ctx } from './env'
import { readJson, spend } from './limits'

interface Row { id: string; kind: Stored['kind']; data: string; changed: number; deleted: number; rev: number }
/** What a document weighs: its text and its place in the table. */
const weight = (data: string) => data.length + 100
const read = (r: Row): Stored => ({ ...r, data: JSON.parse(r.data) as unknown, deleted: !!r.deleted })

async function apply(c: Ctx, account: string, changes: Change[]): Promise<boolean> {
  const db = c.env.DB
  const [state, held] = await db.batch([
    db.prepare('SELECT rev, docs, bytes FROM account WHERE id = ?').bind(account),
    db.prepare('SELECT id, kind, data, changed, deleted, rev FROM doc WHERE account = ? AND id IN (SELECT value FROM json_each(?))').bind(account, JSON.stringify(changes.map((c) => c.id))),
  ])
  const { rev, docs, bytes } = state.results[0] as { rev: number; docs: number; bytes: number }
  const old = new Map((held.results as unknown as Row[]).map((r) => [r.id, r]))
  const now = new Map([...old].map(([id, r]) => [id, read(r)]))
  const writes = new Map<string, Omit<Stored, 'rev'>>()
  for (const change of changes) {
    for (const d of settle(now.get(change.id), change)) {
      const copy = d.id !== change.id
      // Two different copies made in the same millisecond keep two names.
      const id = copy && writes.has(d.id) && !same(writes.get(d.id)!.data, d.data) ? `${d.id}~${writes.size}` : d.id
      writes.set(id, { ...d, id })
    }
  }
  if (!writes.size) return true
  const rows = [...writes.values()].map((d) => [d.id, d.kind, JSON.stringify(d.data), d.changed, d.deleted ? 1 : 0] as const)
  let [extra, more] = [0, 0]
  for (const [id, , data, , deleted] of rows) {
    const before = old.get(id)
    extra += 1 - deleted - +!!(before && !before.deleted)
    more += weight(data) - (before ? weight(before.data) : 0)
  }
  // A change can leave two documents, when another device had changed the same one.
  if (writes.size > changes.length) await spend(c, 'sync', writes.size - changes.length)
  // Making room is always possible.
  if ((extra > 0 && docs + extra > MOST_DOCS) || (more > 0 && bytes + more > MOST_BYTES * 1.2)) throw new Refusal(413, 'full')
  // Another device may have written since the reading: then nothing happens here, and the whole step starts again.
  const [, moved] = await db.batch([
    db.prepare(`INSERT INTO doc (account, id, kind, data, changed, deleted, rev)
      SELECT ?1, value ->> 0, value ->> 1, value ->> 2, value ->> 3, value ->> 4, ?2 + 1 FROM json_each(?3) WHERE (SELECT rev FROM account WHERE id = ?1) = ?2
      ON CONFLICT (account, id) DO UPDATE SET kind = excluded.kind, data = excluded.data, changed = excluded.changed, deleted = excluded.deleted, rev = excluded.rev`).bind(account, rev, JSON.stringify(rows)),
    db.prepare('UPDATE account SET rev = rev + 1, docs = docs + ?, bytes = bytes + ? WHERE id = ? AND rev = ?').bind(extra, more, account, rev),
  ])
  return moved.meta.changes > 0
}

export const sync = new Hono<App>().post('/', signedIn, async (c) => {
  const body = SyncRequest.safeParse(await readJson(c, 1_000_000))
  if (!body.success) throw new Refusal(400, 'incomplete')
  const account = c.get('account')
  const now = Date.now()
  const refused: string[] = []
  const changes = body.data.changes.flatMap((raw) => {
    const change = readChange(raw, now)
    if (!change) refused.push(String((raw as { id?: unknown } | null)?.id ?? '').slice(0, 120))
    return change ? [change] : []
  })
  if (changes.length) {
    await spend(c, 'sync', changes.length + 2)
    let done = false
    for (let i = 0; i < 5 && !done; i++) done = await apply(c, account, changes)
    if (!done) throw new Refusal(409, 'busy')
  }
  const { since } = body.data
  // What this device just sent comes back with its number. More than that is a list to catch up with, which has its own limit.
  const usual = changes.length + 5
  const { rev, news } = (await c.env.DB.prepare('SELECT rev, (SELECT count(*) FROM (SELECT 1 FROM doc WHERE account = ?1 AND rev > ?2 LIMIT ?3)) AS news FROM account WHERE id = ?1').bind(account, since, usual + 1).first<{ rev: number; news: number }>())!
  if (news > usual) await spend(c, 'page')
  // One step can write many documents under one number: a page never cuts through it.
  const rows = !news ? [] : (await c.env.DB.prepare('SELECT id, kind, data, changed, deleted, rev FROM doc WHERE account = ?1 AND rev > ?2 AND rev <= coalesce((SELECT rev FROM doc WHERE account = ?1 AND rev > ?2 ORDER BY rev LIMIT 1 OFFSET ?3), 9e15) ORDER BY rev').bind(account, since, PAGE - 1).all<Row>()).results
  const last = rows.at(-1)?.rev ?? rev
  const more = last < rev && rows.length >= PAGE
  // The documents are kept as text and leave as they are: reading and writing them again would take most of the time of the answer.
  const docs = rows.map((r) => `{"id":${JSON.stringify(r.id)},"kind":"${r.kind}","changed":${r.changed},"deleted":${!!r.deleted},"rev":${r.rev},"data":${r.data}}`)
  return c.body(`{"rev":${more ? last : Math.max(rev, last)},"more":${more},"refused":${JSON.stringify(refused)},"docs":[${docs.join()}]}`, 200, { 'content-type': 'application/json' })
})
