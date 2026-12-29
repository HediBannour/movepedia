/**
 * How two devices agree. The server and the tests share these rules, and nothing a reader wrote is ever dropped without a copy.
 * `rev` counts the changes of one account; a device sends the `rev` it last saw as `base`.
 */
import { z } from './z'
import { Doc, Id, KindName, type Kind } from './documents'

/** Results of tests and settings stay on the device: they say too much about a person, or belong to the screen. */
export const LOCAL: readonly Kind[] = ['measure', 'settings']
export const MOST_DOCS = 5000
export const MOST_BYTES = 2_000_000
/** Documents in one answer. */
export const PAGE = 100
/** Documents in one request, and their letters: the free plan of the server gives it 10 ms to check them. */
export const SEND = 40
const LETTERS = 60_000

export interface Stored { id: string; kind: Kind; data: unknown; changed: number; deleted: boolean; rev: number }
export interface Change { id: string; kind: Kind; data: unknown; changed: number; deleted: boolean; base: number }

const Envelope = z.object({ id: Id, kind: KindName, data: z.unknown(), changed: z.int().nonnegative(), deleted: z.boolean().default(false), base: z.int().nonnegative().default(0) })
export const SyncRequest = z.object({ since: z.int().nonnegative(), changes: z.array(z.unknown()).max(SEND) })
export const SyncAnswer = z.object({
  rev: z.int().nonnegative(),
  more: z.boolean(),
  refused: z.array(z.string()),
  docs: z.array(z.object({ id: Id, kind: KindName, data: z.unknown(), changed: z.number(), deleted: z.boolean(), rev: z.int() })),
})
export type SyncAnswer = z.infer<typeof SyncAnswer>

/** The first documents that fit in one request: at least one, however long it is. */
export function portion<T extends { data: unknown }>(docs: T[]): T[] {
  let [end, letters] = [0, 0]
  while (end < Math.min(docs.length, SEND)) {
    letters += JSON.stringify(docs[end]!.data ?? null).length
    if (end && letters > LETTERS) break
    end++
  }
  return docs.slice(0, end)
}

/** A change that follows the rules of documents, or nothing. A clock that runs ahead must not win for ever. */
export function readChange(raw: unknown, now: number): Change | null {
  const env = Envelope.safeParse(raw)
  if (!env.success || LOCAL.includes(env.data.kind)) return null
  const { id, kind, deleted, base } = env.data
  const changed = Math.min(env.data.changed, now + 60_000)
  if (deleted) return { id, kind, data: null, changed, deleted, base }
  const doc = Doc.safeParse({ id, kind, data: env.data.data, changed })
  return doc.success ? { id, kind, data: doc.data.data, changed, deleted, base } : null
}

/** The same content, whatever the order of the keys. */
export function same(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b || Array.isArray(a) !== Array.isArray(b)) return false
  const keys = Object.keys(a)
  return keys.length === Object.keys(b).length && keys.every((k) => same((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]))
}

/** Work that took time to write is kept twice rather than lost. */
const PRECIOUS: readonly Kind[] = ['program', 'collection', 'session']
type Body = Omit<Stored, 'rev'>
const body = ({ id, kind, data, changed, deleted }: Body): Body => ({ id, kind, data, changed, deleted })

/** What the account must hold after a change. An empty list means that nothing has to be written. */
export function settle(held: Stored | undefined, change: Change): Body[] {
  if (!held) return change.deleted ? [] : [body(change)]
  if (held.deleted === change.deleted && same(held.data, change.data)) return []
  // This device had seen the latest version: its change simply follows.
  if (held.kind !== change.kind) return []
  if (held.rev === change.base) return [body(change)]
  if (held.kind === 'favorite') return change.changed > held.changed ? [body(change)] : []
  // Somebody deleted it here and wrote in it there: writing wins.
  if (held.deleted !== change.deleted) return held.deleted ? [body(change)] : []
  if (!PRECIOUS.includes(held.kind)) return change.changed > held.changed ? [body(change)] : []
  const [last, first] = change.changed > held.changed ? [change, held] : [held, change]
  const copy = { ...body(first), id: `${first.id.slice(0, 100)}~${first.changed.toString(36)}` }
  return last === held ? [copy] : [body(last), copy]
}
