/** The public data, read once by each copy of the server and kept in memory. */
import { rows as read, type Row, type Table } from '@movepedia/data/lookup'
import type { Language } from '@movepedia/data/schema'
import type { Ctx } from './env'

/** Only finished answers: a request that waits for the work of another one would wait for ever if that one is cut off. */
const kept = new Map<string, unknown>()
/** One of the files that everybody can download. */
export async function file<T>(c: Ctx, path: string, keep = false, read = (x: unknown) => x as T): Promise<T | null> {
  const known = kept.get(path) as T | undefined
  if (known !== undefined) return known
  const r = await c.env.ASSETS.fetch(new URL(`/data/v1/${path}`, c.env.ORIGIN))
  if (!r.ok || !r.headers.get('content-type')?.includes('json')) return null
  const value = read(await r.json())
  if (keep) kept.set(path, value)
  return value
}
export async function rows(c: Ctx, language: Language) {
  const all = await file<Row[]>(c, `server.${language}.json`, true, (x) => read(x as Table))
  if (!all) throw new Error('The list of exercises is missing')
  return all
}
