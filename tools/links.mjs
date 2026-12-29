/**
 * Follows every link of the finished site: does the page exist, and the place inside it?
 *   node tools/links.mjs            links inside the site
 *   node tools/links.mjs --outside  also asks the other sites whether their pages still answer
 */
import fs from 'node:fs'
import path from 'node:path'

const dist = path.resolve(import.meta.dirname, '../apps/site/dist')
const base = (process.env.BASE_PATH ?? '').replace(/\/$/, '')
const site = 'https://movepedia.sillageresearch.com'
/** Answered by the server, not by a file. */
const SERVED = /^\/(api\/|mcp$)/
const pages = fs.readdirSync(dist, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html'))
const ids = new Map()
const text = (s) => s.replace(/&#x2F;/g, '/').replace(/&amp;/g, '&').replace(/&#38;/g, '&')
const fileOf = (address) => {
  const at = path.join(dist, decodeURIComponent(address))
  if (address.endsWith('/')) return path.join(at, 'index.html')
  return fs.existsSync(at) && fs.statSync(at).isDirectory() ? path.join(at, 'index.html') : at
}
const idsOf = (file) => {
  if (!ids.has(file)) ids.set(file, new Set([...fs.readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => text(m[1]))))
  return ids.get(file)
}
const broken = new Map()
const outside = new Map()
let seen = 0
for (const page of pages) {
  const html = fs.readFileSync(path.join(dist, page), 'utf8')
  const own = '/' + page.replace(/index\.html$/, '')
  // Codes shown as examples are not links of the page.
  for (const [, , raw] of html.replace(/<(pre|script)\b[\s\S]*?<\/\1>/g, '').matchAll(/<(?:a|link|img|script|source|iframe)\b[^>]*?\s(href|src)="([^"]*)"/g)) {
    const link = text(raw)
    if (!link || /^(mailto|tel|data|javascript|blob):/.test(link)) continue
    const url = new URL(link, site + base + own)
    if (url.origin !== site) { if (!outside.has(url.href)) outside.set(url.href, page); continue }
    seen++
    const address = url.pathname.slice(base.length) || '/'
    if (SERVED.test(address)) continue
    const file = fileOf(address)
    const why = !fs.existsSync(file) ? 'no such page' : url.hash.length > 1 && !/^#(p=|start|[0-9a-f-]{36})/.test(url.hash) && file.endsWith('.html') && !idsOf(file).has(decodeURIComponent(url.hash.slice(1))) ? 'no such place in the page' : ''
    if (why) broken.set(`${link}: ${why}`, [...(broken.get(`${link}: ${why}`) ?? []), page])
  }
}
for (const [what, where] of broken) console.error(`${what} (${where.length} page(s), first: ${where[0]})`)
console.log(`${pages.length} pages, ${seen} links inside, ${broken.size} broken; ${outside.size} addresses outside`)
let dead = 0
if (process.argv.includes('--outside')) {
  for (const [href, page] of outside) {
    // A DOI that exists sends elsewhere. The publisher behind it often refuses programs, which says nothing about the DOI.
    const doi = href.startsWith('https://doi.org/')
    const ask = (method) => fetch(href, { method, redirect: doi ? 'manual' : 'follow', signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; link check)' } }).then((r) => r.status, (e) => e.cause?.code ?? e.name)
    let status = await ask('HEAD')
    const fine = () => (doi ? status >= 300 && status < 400 : status >= 200 && status < 300)
    if (!fine()) status = await ask('GET')
    if (!fine()) { dead++; console.log(`${status}  ${href}  (${page})`) }
  }
  console.log(`${dead} address(es) outside to look at by hand`)
}
process.exit(broken.size ? 1 : 0)
