/** Keeps Movepedia working without a network. tools/finish.mjs fills in the names between underscores and writes the result to dist/sw.js. */
const BASE = '__BASE__'
/** Files whose name changes with their content: the ones of today. */
const ASSETS = new Set(__ASSETS__)
const MEDIA = '__MEDIA__'
const FILES = 'movepedia-files'
const PAGES = 'movepedia-pages'
const HELP = __LANGUAGES__.map((l) => `${BASE}/${l}/offline/`)

addEventListener('install', (event) => {
  event.waitUntil(caches.open(PAGES).then((c) => c.addAll(HELP)).then(() => skipWaiting()))
})
addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // What belongs to an older version of the site is no longer asked for.
    const files = await caches.open(FILES)
    for (const request of await files.keys()) {
      const { pathname } = new URL(request.url)
      if (pathname.startsWith(`${BASE}/_astro/`) ? !ASSETS.has(pathname) : pathname.startsWith(`${BASE}/m/`) && !pathname.startsWith(MEDIA)) await files.delete(request)
    }
    await clients.claim()
  })())
})

const keep = async (name, request, response) => {
  if (response.ok && response.type === 'basic') await (await caches.open(name)).put(request, response.clone())
  return response
}
/** Never changes under this name: the copy is as good as the file. */
async function fixed(request) {
  const cache = await caches.open(FILES)
  const kept = await cache.match(request)
  if (kept) return kept
  try {
    return await keep(FILES, request, await fetch(request))
  } catch (e) {
    // The large pictures are not part of the offline copy: the 3D figure takes their place.
    if (request.destination === 'image') return new Response('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 1"/>', { headers: { 'content-type': 'image/svg+xml' } })
    throw e
  }
}
/** The network first, for four seconds at most when a copy exists. */
async function fresh(event, fallback) {
  const cache = await caches.open(PAGES)
  const key = new URL(event.request.url)
  key.search = ''
  key.hash = ''
  const kept = await cache.match(key.href)
  const network = fetch(event.request).then((r) => (r.redirected ? r : keep(PAGES, key.href, r)))
  event.waitUntil(network.catch(() => {}))
  try {
    return await (kept ? Promise.race([network, new Promise((_, no) => setTimeout(no, 4000))]) : network)
  } catch (e) {
    const page = kept ?? (fallback && (await cache.match(fallback)))
    if (page) return page
    throw e
  }
}

addEventListener('fetch', (event) => {
  const { request } = event
  const { origin, pathname } = new URL(request.url)
  if (request.method !== 'GET' || origin !== location.origin || request.headers.has('range')) return
  if (pathname.startsWith(`${BASE}/_astro/`) || pathname.startsWith(`${BASE}/m/`)) return event.respondWith(fixed(request))
  if (pathname.startsWith(`${BASE}/data/v1/`)) return event.respondWith(fresh(event))
  const help = request.mode === 'navigate' && HELP.find((h) => pathname.startsWith(h.replace('offline/', '')))
  if (help) event.respondWith(fresh(event, help))
})
