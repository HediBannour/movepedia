/** Totals that everybody asks for: each copy of the server reads them from the database once a minute at most. */
const kept = new Map<string, { until: number; value: unknown }>()
export async function minute<T>(what: string, read: () => Promise<T>): Promise<T> {
  const known = kept.get(what)
  if (known && known.until > Date.now()) return known.value as T
  const value = await read()
  kept.set(what, { until: Date.now() + 60_000, value })
  return value
}
/** Something changed: the next answer is read again here, and within a minute everywhere else. */
export const changed = (what: string) => void kept.delete(what)
