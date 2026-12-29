/**
 * Accounts without a name, an address or a password: a passkey opens the account, and a recovery code if the passkey is lost.
 * The person says that they are 15 or older before anything is created.
 */
import { generateAuthenticationOptions, generateRegistrationOptions, verifyAuthenticationResponse, verifyRegistrationResponse } from '@simplewebauthn/server'
import { Hono, type MiddlewareHandler } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { z } from 'zod'
import { erase } from './clean'
import { Refusal, type App, type Ctx } from './env'
import { readJson, spend } from './limits'
import { changed } from './minute'
import { code, fingerprint, readCode } from './random'

const DAY = 86_400_000
const SESSION = 90 * DAY
const CEREMONY = 5 * 60_000
const MOST_KEYS = 10
/** How long the last recovery code still works after a new one was asked for. */
const GRACE = 15 * 60_000

const secure = (c: Ctx) => c.env.ORIGIN.startsWith('https:')
const cookie = (c: Ctx, name: 'session' | 'ceremony') => (secure(c) ? `__Host-${name}` : name)
const options = (c: Ctx, age: number) => ({ path: '/', httpOnly: true, secure: secure(c), sameSite: 'Strict' as const, maxAge: Math.floor(age / 1000) })
const host = (c: Ctx) => new URL(c.env.ORIGIN).hostname

async function open(c: Ctx, account: string) {
  const token = code(40)
  await c.env.DB.prepare('INSERT INTO session (hash, account, expires) VALUES (?, ?, ?)').bind(await fingerprint(token), account, Date.now() + SESSION).run()
  setCookie(c, cookie(c, 'session'), token, options(c, SESSION))
}

/** A device keeps this next to its documents, to notice that another account opens there. It gives no access to anything. */
const tagOf = (account: string) => account.slice(0, 8)

/**
 * Gives the account a new recovery code. The one it replaces works a few more minutes, in case this answer never arrives. `typed` is
 * the code that opened the account just now: when it already was the replaced one, its minutes go on.
 */
async function renew(c: Ctx, account: string, typed = '') {
  const next = code(26)
  await c.env.DB.prepare('UPDATE account SET old = CASE WHEN old = ?2 THEN old ELSE recovery END, old_until = CASE WHEN old = ?2 THEN old_until ELSE ?3 END, recovery = ?4 WHERE id = ?1').bind(account, typed, Date.now() + GRACE, await fingerprint(next)).run()
  return { recovery: next, tag: tagOf(account) }
}

/** Lets a request through when it carries a session that is still valid. */
export const signedIn: MiddlewareHandler<App> = async (c, next) => {
  const token = getCookie(c, cookie(c, 'session'))
  if (!token) throw new Refusal(401, 'signed_out')
  const hash = await fingerprint(token)
  const now = Date.now()
  const row = await c.env.DB.prepare('SELECT session.account, session.expires, account.seen FROM session JOIN account ON account.id = session.account WHERE hash = ? AND expires > ?').bind(hash, now).first<{ account: string; expires: number; seen: number }>()
  if (!row) {
    deleteCookie(c, cookie(c, 'session'), options(c, 0))
    throw new Refusal(401, 'signed_out')
  }
  c.set('account', row.account)
  c.set('session', hash)
  // Once a day is enough to know that an account is still used, and to make the session of each device last.
  if (now - row.seen > DAY) await c.env.DB.prepare('UPDATE account SET seen = ? WHERE id = ?').bind(now, row.account).run()
  if (now + SESSION - row.expires > DAY) {
    await c.env.DB.prepare('UPDATE session SET expires = ? WHERE hash = ?').bind(now + SESSION, hash).run()
    setCookie(c, cookie(c, 'session'), token, options(c, SESSION))
  }
  await next()
}

type Purpose = 'create' | 'enter' | 'add'
/** Remembers a challenge for this browser only, for five minutes. */
async function begin(c: Ctx, purpose: Purpose, challenge: string, account = '') {
  const token = code(32)
  await c.env.DB.prepare('INSERT INTO challenge (hash, challenge, purpose, account, expires) VALUES (?, ?, ?, ?, ?)').bind(await fingerprint(token), challenge, purpose, account, Date.now() + CEREMONY).run()
  setCookie(c, cookie(c, 'ceremony'), token, options(c, CEREMONY))
}
/** Gives the challenge back once, and forgets it. */
async function finish(c: Ctx, purpose: Purpose) {
  const token = getCookie(c, cookie(c, 'ceremony'))
  deleteCookie(c, cookie(c, 'ceremony'), options(c, 0))
  const row = token ? await c.env.DB.prepare('DELETE FROM challenge WHERE hash = ? AND purpose = ? RETURNING challenge, account, expires').bind(await fingerprint(token), purpose).first<{ challenge: string; account: string; expires: number }>() : null
  if (!row || row.expires < Date.now()) throw new Refusal(400, 'too_late')
  return row
}

const text = z.string().max(20_000)
const Extensions = z.looseObject({}).default({})
const Created = z.object({
  id: text, rawId: text, type: z.literal('public-key'), clientExtensionResults: Extensions, authenticatorAttachment: z.enum(['platform', 'cross-platform']).nullish().transform((x) => x ?? undefined),
  response: z.object({ clientDataJSON: text, attestationObject: text, transports: z.array(z.enum(['ble', 'cable', 'hybrid', 'internal', 'nfc', 'smart-card', 'usb'])).max(10).optional().catch(undefined) }),
})
const Entered = z.object({
  id: text, rawId: text, type: z.literal('public-key'), clientExtensionResults: Extensions, authenticatorAttachment: z.enum(['platform', 'cross-platform']).nullish().transform((x) => x ?? undefined),
  response: z.object({ clientDataJSON: text, authenticatorData: text, signature: text, userHandle: text.optional() }),
})

function creation(c: Ctx, account: string, known: string[]) {
  return generateRegistrationOptions({
    rpName: 'Movepedia',
    rpID: host(c),
    // Shown by the browser in its list of passkeys. It says nothing about the person.
    userName: `Movepedia ${account.slice(0, 4)}`,
    userDisplayName: `Movepedia ${account.slice(0, 4)}`,
    userID: new TextEncoder().encode(account),
    attestationType: 'none',
    excludeCredentials: known.map((id) => ({ id })),
    authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
  })
}
async function checkCreated(c: Ctx, body: unknown, challenge: string) {
  const response = Created.safeParse(body)
  if (!response.success) throw new Refusal(400, 'passkey')
  const result = await verifyRegistrationResponse({ response: response.data, expectedChallenge: challenge, expectedOrigin: c.env.ORIGIN, expectedRPID: host(c), requireUserVerification: true }).catch(() => null)
  if (!result?.verified) throw new Refusal(400, 'passkey')
  const { id, publicKey, counter } = result.registrationInfo.credential
  return { id, key: publicKey, counter, transports: JSON.stringify(response.data.response.transports ?? []) }
}

export const account = new Hono<App>()
  .post('/create/options', async (c) => {
    const body = z.object({ age15: z.literal(true) }).safeParse(await readJson(c, 200))
    if (!body.success) throw new Refusal(403, 'too_young')
    await spend(c, 'account')
    const id = code(26)
    const o = await creation(c, id, [])
    await begin(c, 'create', o.challenge, id)
    return c.json(o)
  })
  .post('/create', async (c) => {
    const body = await readJson(c, 40_000)
    const { challenge, account } = await finish(c, 'create')
    const key = await checkCreated(c, body, challenge)
    const recovery = code(26)
    const now = Date.now()
    await c.env.DB.batch([
      c.env.DB.prepare('INSERT INTO account (id, recovery, created, seen) VALUES (?, ?, ?, ?)').bind(account, await fingerprint(recovery), now, now),
      c.env.DB.prepare('INSERT INTO passkey (id, account, key, counter, transports, created) VALUES (?, ?, ?, ?, ?, ?)').bind(key.id, account, key.key, key.counter, key.transports, now),
    ])
    await open(c, account)
    return c.json({ recovery, tag: tagOf(account) }, 201)
  })
  .post('/enter/options', async (c) => {
    await spend(c, 'enter')
    const o = await generateAuthenticationOptions({ rpID: host(c), userVerification: 'required' })
    await begin(c, 'enter', o.challenge)
    return c.json(o)
  })
  .post('/enter', async (c) => {
    const body = Entered.safeParse(await readJson(c, 40_000))
    const { challenge } = await finish(c, 'enter')
    if (!body.success) throw new Refusal(400, 'passkey')
    const key = await c.env.DB.prepare('SELECT id, account, key, counter FROM passkey WHERE id = ?').bind(body.data.id).first<{ id: string; account: string; key: ArrayBuffer | number[]; counter: number }>()
    // The passkey is on the device, but its account was deleted here.
    if (!key) throw new Refusal(404, 'no_account')
    const result = await verifyAuthenticationResponse({
      response: body.data,
      expectedChallenge: challenge,
      expectedOrigin: c.env.ORIGIN,
      expectedRPID: host(c),
      credential: { id: key.id, publicKey: new Uint8Array(key.key), counter: key.counter },
      requireUserVerification: true,
    }).catch(() => null)
    if (!result?.verified) throw new Refusal(400, 'passkey')
    const { newCounter } = result.authenticationInfo
    if (newCounter !== key.counter) await c.env.DB.prepare('UPDATE passkey SET counter = ? WHERE id = ?').bind(newCounter, key.id).run()
    await open(c, key.account)
    return c.body(null, 204)
  })
  /** Each use gives the next code, which replaces this one: see `renew` for the few minutes when both work. */
  .post('/recover', async (c) => {
    await spend(c, 'recover')
    const body = z.object({ code: z.string().max(60) }).safeParse(await readJson(c, 400))
    if (!body.success) throw new Refusal(400, 'incomplete')
    const typed = await fingerprint(readCode(body.data.code))
    const row = await c.env.DB.prepare('SELECT id FROM account WHERE recovery = ?1 UNION ALL SELECT id FROM account WHERE old = ?1 AND old_until > ?2').bind(typed, Date.now()).first<{ id: string }>()
    if (!row) throw new Refusal(404, 'wrong_code')
    await spend(c, 'enter')
    const next = await renew(c, row.id, typed)
    await open(c, row.id)
    return c.json(next)
  })
  /** For somebody who has lost the code, but whose passkey still opens the account. */
  .post('/recovery', signedIn, async (c) => {
    await spend(c, 'key')
    return c.json(await renew(c, c.get('account')))
  })
  .get('/', signedIn, async (c) => {
    const id = c.get('account')
    const [about, keys] = await c.env.DB.batch([
      c.env.DB.prepare('SELECT created, docs FROM account WHERE id = ?').bind(id),
      c.env.DB.prepare('SELECT id, created FROM passkey WHERE account = ? ORDER BY created').bind(id),
    ])
    return c.json({ ...(about.results[0] as { created: number; docs: number }), tag: tagOf(id), passkeys: keys.results })
  })
  .post('/passkeys/options', signedIn, async (c) => {
    const id = c.get('account')
    const { results } = await c.env.DB.prepare('SELECT id FROM passkey WHERE account = ?').bind(id).all<{ id: string }>()
    if (results.length >= MOST_KEYS) throw new Refusal(409, 'too_many_passkeys')
    await spend(c, 'key')
    const o = await creation(c, id, results.map((r) => r.id))
    await begin(c, 'add', o.challenge, id)
    return c.json(o)
  })
  .post('/passkeys', signedIn, async (c) => {
    const body = await readJson(c, 40_000)
    const { challenge, account } = await finish(c, 'add')
    if (account !== c.get('account')) throw new Refusal(400, 'too_late')
    const key = await checkCreated(c, body, challenge)
    await c.env.DB.prepare('INSERT INTO passkey (id, account, key, counter, transports, created) VALUES (?, ?, ?, ?, ?, ?)').bind(key.id, account, key.key, key.counter, key.transports, Date.now()).run()
    return c.body(null, 204)
  })
  .delete('/passkeys/:id', signedIn, async (c) => {
    // The last one stays: without it the recovery code would be the only way in.
    const done = await c.env.DB.prepare('DELETE FROM passkey WHERE id = ?1 AND account = ?2 AND (SELECT count(*) FROM passkey WHERE account = ?2) > 1').bind(c.req.param('id'), c.get('account')).run()
    if (!done.meta.changes) throw new Refusal(409, 'last_passkey')
    return c.body(null, 204)
  })
  .post('/leave', signedIn, async (c) => {
    const everywhere = z.object({ everywhere: z.boolean().default(false) }).safeParse(await readJson(c, 200))
    if (everywhere.data?.everywhere) await c.env.DB.prepare('DELETE FROM session WHERE account = ?').bind(c.get('account')).run()
    else await c.env.DB.prepare('DELETE FROM session WHERE hash = ?').bind(c.get('session')).run()
    deleteCookie(c, cookie(c, 'session'), options(c, 0))
    return c.body(null, 204)
  })
  /** Everything the server holds about this account, with the documents that `/api/sync` gives in pages from `since: 0`. Nothing else exists. */
  .get('/export', signedIn, async (c) => {
    const id = c.get('account')
    const [about, keys, votes] = await c.env.DB.batch([
      c.env.DB.prepare('SELECT id, created, seen, rev, docs FROM account WHERE id = ?').bind(id),
      c.env.DB.prepare('SELECT id, transports, counter, created FROM passkey WHERE account = ?').bind(id),
      c.env.DB.prepare('SELECT idea FROM vote WHERE account = ?').bind(id),
    ])
    return c.json({ account: about.results[0], passkeys: keys.results, votes: votes.results })
  })
  .delete('/', signedIn, async (c) => {
    await c.env.DB.batch(erase(c.env.DB, [c.get('account')]))
    changed('votes')
    deleteCookie(c, cookie(c, 'session'), options(c, 0))
    return c.body(null, 204)
  })
