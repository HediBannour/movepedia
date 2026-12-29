import type { Context } from 'hono'

/** What Wrangler describes, and the one secret that may be missing. */
export type Bindings = Env & { GROQ_API_KEY?: string }
export interface Variables { account: string; session: string }
export interface App { Bindings: Bindings; Variables: Variables }
export type Ctx = Context<App>

/** An answer that the site knows how to put into words. */
export class Refusal extends Error {
  constructor(readonly status: 400 | 401 | 403 | 404 | 409 | 413 | 429 | 503, readonly code: string) {
    super(code)
  }
}
export const today = (now = Date.now()) => new Date(now).toISOString().slice(0, 10)
