/**
 * Everything that a reader keeps: favourites, collections, programmes, sessions, goals.
 * One small document each, in the browser. The same documents can be exported, imported and, with an account, kept on two devices.
 */
import type { Kind } from '@movepedia/coach/documents'
export type { Kind }

export interface Doc<T = unknown> {
  id: string
  kind: Kind
  data: T
  /** When it was last changed here, in milliseconds. */
  changed: number
  deleted?: boolean
  /** Version known by the server. Missing: never sent. */
  rev?: number
  /** Changed here since the last sync. */
  dirty?: boolean
}

const NAME = 'movepedia'
let opening: Promise<IDBDatabase> | null = null

function open() {
  opening ??= new Promise((done, fail) => {
    const request = indexedDB.open(NAME, 1)
    request.onupgradeneeded = () => {
      const docs = request.result.createObjectStore('docs', { keyPath: 'id' })
      docs.createIndex('kind', 'kind')
      request.result.createObjectStore('meta')
    }
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close()
      done(request.result)
    }
    request.onerror = () => {
      opening = null
      fail(request.error ?? new Error('Storage is not available'))
    }
  })
  return opening
}

async function run<T>(store: 'docs' | 'meta', mode: IDBTransactionMode, act: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T> {
  const db = await open()
  return new Promise((done, fail) => {
    const transaction = db.transaction(store, mode)
    const request = act(transaction.objectStore(store))
    transaction.oncomplete = () => done((request as IDBRequest<T> | undefined)?.result as T)
    transaction.onerror = transaction.onabort = () => fail(transaction.error ?? new Error('Storage refused the change'))
  })
}

const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(NAME)
const listeners = new Set<() => void>()
channel?.addEventListener('message', () => listeners.forEach((f) => f()))
const tell = () => {
  listeners.forEach((f) => f())
  channel?.postMessage('changed')
}
/** Called after every change, also from another tab. */
export function watch(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export const newId = (): string => crypto.randomUUID()
export const get = <T>(id: string) => run<Doc<T> | undefined>('docs', 'readonly', (s) => s.get(id)).then((d) => (d?.deleted ? undefined : d))
export const every = () => run<Doc[]>('docs', 'readonly', (s) => s.getAll())
export const list = async <T>(kind: Kind): Promise<Doc<T>[]> =>
  (await run<Doc<T>[]>('docs', 'readonly', (s) => s.index('kind').getAll(kind))).filter((d) => !d.deleted).sort((a, b) => b.changed - a.changed)

export async function put<T>(kind: Kind, data: T, id = newId()): Promise<Doc<T>> {
  const before = await run<Doc<T> | undefined>('docs', 'readonly', (s) => s.get(id))
  const doc: Doc<T> = { id, kind, data, changed: Date.now(), dirty: true, ...(before?.rev ? { rev: before.rev } : {}) }
  await run('docs', 'readwrite', (s) => s.put(doc))
  void keep()
  tell()
  return doc
}

/** Leaves an empty mark, so that the deletion reaches the other devices too. */
export async function remove(id: string) {
  const before = await run<Doc | undefined>('docs', 'readonly', (s) => s.get(id))
  if (!before) return
  if (before.rev) await run('docs', 'readwrite', (s) => s.put({ ...before, data: null, deleted: true, dirty: true, changed: Date.now() }))
  else await run('docs', 'readwrite', (s) => s.delete(id))
  tell()
}

export async function write(docs: Doc[]) {
  await run('docs', 'readwrite', (s) => docs.forEach((d) => s.put(d)))
  tell()
}

/** Reads and changes documents in one step, so that nothing written meanwhile is lost. `null` removes, `ids` null means all. */
export async function changeEach(ids: string[] | null, act: (id: string, doc: Doc | undefined) => Doc | null | undefined) {
  const db = await open()
  await new Promise<void>((done, fail) => {
    const transaction = db.transaction('docs', 'readwrite')
    const docs = transaction.objectStore('docs')
    const apply = (id: string, before: Doc | undefined) => {
      const after = act(id, before)
      if (after === null) { if (before) docs.delete(id) } else if (after && after !== before) docs.put(after)
    }
    if (ids) for (const id of ids) {
      const request: IDBRequest<Doc | undefined> = docs.get(id)
      request.onsuccess = () => apply(id, request.result)
    }
    else {
      const request: IDBRequest<Doc[]> = docs.getAll()
      request.onsuccess = () => request.result.forEach((d) => apply(d.id, d))
    }
    transaction.oncomplete = () => done()
    transaction.onerror = transaction.onabort = () => fail(transaction.error ?? new Error('Storage refused the change'))
  })
  tell()
}

export async function clear() {
  await run('docs', 'readwrite', (s) => s.clear())
  await run('meta', 'readwrite', (s) => s.clear())
  tell()
}

export const meta = <T>(key: string) => run<T | undefined>('meta', 'readonly', (s) => s.get(key))
export const setMeta = (key: string, value: unknown) => run('meta', 'readwrite', (s) => s.put(value, key))
/**
 * Keeps the code of something just sent, the newest first. To wait for before a link that leaves the page shows: what is still being written is lost with the page.
 * It was sent in any case: a storage that refuses, or never answers, does not hold the page.
 */
export const keepCode = (id: string): Promise<unknown> => Promise.race([
  meta<string[]>('sent').then((ids) => setMeta('sent', [id, ...(ids ?? [])].slice(0, 20))).catch(() => {}),
  new Promise((done) => setTimeout(done, 2000)),
])

/** Asks the browser not to clear this site when space runs low. */
let asked = false
async function keep() {
  if (asked) return
  asked = true
  try {
    if (!(await navigator.storage?.persisted?.())) await navigator.storage?.persist?.()
  } catch {
    // Not offered here: the page about the log tells how to export.
  }
}

// Favourites ----------------------------------------------------------------
export const favoriteId = (slug: string) => `favorite:${slug}`
export const isFavorite = async (slug: string) => !!(await get(favoriteId(slug)))
export const favorites = async () => (await list<{ slug: string }>('favorite')).map((d) => d.data.slug)
/** In one step: two quick clicks give two answers, and leaving the page at once loses nothing. */
export async function toggleFavorite(slug: string) {
  let on = false
  await changeEach([favoriteId(slug)], (id, before) => {
    on = !before || !!before.deleted
    const rev = before?.rev ? { rev: before.rev } : {}
    if (!on && !before!.rev) return null
    return { id, kind: 'favorite', data: on ? { slug } : null, changed: Date.now(), dirty: true, ...(on ? {} : { deleted: true }), ...rev }
  })
  if (on) void keep()
  return on
}
