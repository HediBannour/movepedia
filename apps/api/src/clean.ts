/** Every night: what is no longer needed is erased. These delays are written on the privacy page. */
import { today, type Bindings } from './env'

const DAY = 86_400_000

/** Everything about these accounts, table by table: a deletion must not depend on a setting of the database. */
export function erase(db: D1Database, accounts: string[]) {
  const theirs = 'account IN (SELECT value FROM json_each(?1))'
  return [
    `UPDATE tally SET n = n - (SELECT count(*) FROM vote WHERE vote.idea = tally.idea AND ${theirs}) WHERE idea IN (SELECT idea FROM vote WHERE ${theirs})`,
    ...['doc', 'vote', 'session', 'passkey', 'challenge'].map((table) => `DELETE FROM ${table} WHERE ${theirs}`),
    'DELETE FROM account WHERE id IN (SELECT value FROM json_each(?1))',
  ].map((q) => db.prepare(q).bind(JSON.stringify(accounts)))
}

export async function clean(env: Bindings, now = Date.now()) {
  const before = (days: number) => now - days * DAY
  await env.DB.batch([
    env.DB.prepare('DELETE FROM secret WHERE day < ?').bind(today(now)),
    env.DB.prepare('DELETE FROM quota WHERE day < ?').bind(today(now)),
    env.DB.prepare('DELETE FROM challenge WHERE expires < ?').bind(now),
    env.DB.prepare('DELETE FROM session WHERE expires < ?').bind(now),
    env.DB.prepare('UPDATE account SET old = NULL WHERE old IS NOT NULL AND old_until < ?').bind(now),
    // Marks that tell the other devices about a deletion. The accounts get their place back: 100 as in sync.ts.
    env.DB.prepare('UPDATE account SET bytes = bytes - (SELECT sum(length(data) + 100) FROM doc WHERE doc.account = account.id AND deleted = 1 AND changed < ?1) WHERE id IN (SELECT account FROM doc WHERE deleted = 1 AND changed < ?1)').bind(before(400)),
    env.DB.prepare('DELETE FROM doc WHERE deleted = 1 AND changed < ?').bind(before(400)),
    env.DB.prepare('DELETE FROM faults WHERE day < ?').bind(today(before(90))),
    env.DB.prepare('DELETE FROM visits WHERE day < ?').bind(today(before(760))),
    env.DB.prepare("DELETE FROM feedback WHERE status IN ('done', 'refused') AND changed < ?").bind(before(365)),
  ])
  // Accounts that nobody has opened for two years, a few at a time.
  const { results } = await env.DB.prepare('SELECT id FROM account WHERE seen < ? LIMIT 50').bind(before(730)).all<{ id: string }>()
  if (results.length) await env.DB.batch(erase(env.DB, results.map((r) => r.id)))
}
