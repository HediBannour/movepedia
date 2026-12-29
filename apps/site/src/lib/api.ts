/** Talks to the one server of the site. Without a network, or on a copy that has no server, every call says so. */
import { base } from './base'

export class Refused extends Error {
  constructor(readonly code: string, readonly status = 0) {
    super(code)
  }
}
export async function api<T = void>(method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown): Promise<T> {
  let r: Response
  try {
    r = await fetch(`${base}/api${path}`, { method, credentials: 'same-origin', headers: method === 'GET' ? {} : { 'content-type': 'application/json' }, ...(method === 'GET' ? {} : { body: JSON.stringify(body ?? {}) }) })
  } catch {
    throw new Refused('offline')
  }
  if (r.status === 204) return undefined as T
  const json: unknown = r.headers.get('content-type')?.includes('json') ? await r.json().catch(() => null) : null
  // Cloudflare may refuse too many requests before they reach our server: its answer is a page, not our own words.
  if (!r.ok || json === null) throw new Refused((json as { error?: string } | null)?.error ?? (r.status === 429 ? 'slow_down' : r.status === 404 || r.ok ? 'offline' : 'server'), r.status)
  return json as T
}
export const codeOf = (e: unknown) => (e instanceof Refused ? e.code : 'server')
