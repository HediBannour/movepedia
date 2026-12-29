import type { Ctx } from './env'

/** What programs ask for, never a reader: a short answer is enough. */
const FILES = /^\/(_astro|m|data|player|offline)\//

/**
 * Everything that is not a file of this version comes here.
 *
 * Browsers keep the files of /_astro and /m for a year, because their names change with what they hold. The host would write the same year on
 * "there is no such file". While a new version spreads, one place can miss a file for some seconds: kept for a year, that answer would break
 * the page of a reader for good. So this answer comes from here, and nobody keeps it.
 */
export async function lost(c: Ctx) {
  const { pathname } = new URL(c.req.url)
  if (FILES.test(pathname)) return c.text('There is no such file.', 404, { 'cache-control': 'no-store', 'access-control-allow-origin': '*' })
  if (!/^(GET|HEAD)$/.test(c.req.method) || /^\/(api|mcp)(\/|$)/.test(pathname)) return c.json({ error: 'unknown' }, 404)
  // The page that says so, in the language of the address.
  const language = /^\/([a-z]{2})\//.exec(pathname)?.[1]
  for (const at of [...(language ? [`/${language}/404`] : []), '/404']) {
    const page = await c.env.ASSETS.fetch(new URL(at, c.env.ORIGIN))
    if (page.ok) return new Response(page.body, { status: 404, headers: { ...Object.fromEntries(page.headers), 'cache-control': 'no-store' } })
  }
  return c.json({ error: 'unknown' }, 404)
}
