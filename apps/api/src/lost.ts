import type { Ctx } from './env'

/** What programs ask for, never a reader: a short answer is enough. */
const FILES = /^\/(_astro|m|data|player|offline)\//
/** A film or a picture. Its folder is named after all that the folder holds: one new picture gives all of them another address. */
const MEDIA = /^(\/m\/[0-9a-f]{10})\/(.+)$/

/**
 * The same film or picture in this version, for an address of another one: that of a page that was open before the change, of a picture shared
 * elsewhere, or of a place that has the next version already. Both folders together would be more files than the free plan takes.
 */
async function here(c: Ctx, pathname: string) {
  const [, folder, file] = MEDIA.exec(pathname) ?? []
  if (!file) return null
  const index = await c.env.ASSETS.fetch(new URL('/data/v1/media.json', c.env.ORIGIN))
  const { base } = index.ok ? await index.json<{ base: string }>() : { base: folder }
  if (base === folder) return null
  const found = await c.env.ASSETS.fetch(new URL(`${base}/${file}`, c.env.ORIGIN))
  return found.ok ? new Response(found.body, { headers: { ...Object.fromEntries(found.headers), 'cache-control': 'public, max-age=300' } }) : null
}

/**
 * Everything that is not a file of this version comes here.
 *
 * Browsers keep the files of /_astro and /m for a year, because their names change with what they hold. The host would write the same year on
 * "there is no such file". While a new version spreads, one place can miss a file for some seconds: kept for a year, that answer would break
 * the page of a reader for good. So this answer comes from here, and nobody keeps it.
 */
export async function lost(c: Ctx) {
  const { pathname } = new URL(c.req.url)
  const file = await here(c, pathname)
  if (file) return file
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
