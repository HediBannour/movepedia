/** After Astro: error pages, security of every page, plan of the site, files for robots, offline copy. Runs from anywhere, works on apps/site/dist. */
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { promisify } from 'node:util'
import { gzip } from 'node:zlib'

const root = path.resolve(import.meta.dirname, '..')
const dist = path.join(root, 'apps/site/dist')
const site = (process.env.SITE_URL ?? 'https://movepedia.sillageresearch.com').replace(/\/$/, '')
const base = (process.env.BASE_PATH ?? '/').replace(/\/$/, '')
const media = JSON.parse(fs.readFileSync(path.join(root, 'build/media.json'), 'utf8')).base
/** What tools/translate.ts prepared for the languages that translators add. */
const added = JSON.parse(fs.readFileSync(path.join(root, 'build/translations/site.json'), 'utf8'))
const LANGUAGES = ['en', 'fr', ...Object.keys(added.languages)]
const walk = (folder) => fs.readdirSync(folder, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(path.join(folder, f.name)) : [path.join(folder, f.name)]))
const address = (file) => `${base}/${path.relative(dist, file).replace(/index\.html$/, '')}`
const write = (name, text) => fs.writeFileSync(path.join(dist, name), text)

// The server shows the nearest 404.html.
for (const l of LANGUAGES) {
  const from = path.join(dist, l, '404/index.html')
  if (fs.existsSync(from)) { fs.renameSync(from, path.join(dist, l, '404.html')); fs.rmdirSync(path.dirname(from)) }
}

const scripts = walk(path.join(dist, '_astro')).filter((f) => f.endsWith('.js')).map((f) => ({ name: path.basename(f), code: fs.readFileSync(f, 'utf8') }))
/** What each script asks for before it can start. */
const needs = new Map(scripts.map((s) => [s.name, [...s.code.matchAll(/\b(?:import|from)\s*["']\.\/([^"']+)["']/g)].map(([, name]) => name)]))
const pieces = (name, seen = new Set()) => {
  if (seen.has(name)) return seen
  if (!needs.has(name)) throw new Error(`A script asks for ${name}, which was not built`)
  seen.add(name)
  for (const next of needs.get(name)) pieces(next, seen)
  return seen
}

// Only the scripts that were built may run: each page names the fingerprints of its own.
const pages = [path.join(dist, 'index.html'), path.join(dist, '404.html'), ...LANGUAGES.flatMap((l) => walk(path.join(dist, l)))].filter((f) => f.endsWith('.html'))
const open = []
for (const file of pages) {
  let html = fs.readFileSync(file, 'utf8')
  if (!html.includes('http-equiv="content-security-policy"')) {
    const hashes = new Set([...html.matchAll(/<script(?![^>]*\ssrc=)([^>]*)>([\s\S]*?)<\/script>/g)].filter(([, attributes]) => !/type="application\/(ld\+)?json"/.test(attributes)).map(([, , code]) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`))
    const policy = `default-src 'self'; script-src 'self' 'wasm-unsafe-eval' ${[...hashes].join(' ')}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; worker-src 'self' blob:; connect-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'self'`
    const before = html.length
    html = html.replace(/<meta charset="utf-8"\s*\/?>/i, (m) => `${m}<meta http-equiv="content-security-policy" content="${policy}">`)
    if (html.length === before) throw new Error(`No place for the policy in ${file}`)
    // A script discovers its pieces one step at a time, and on a slow connection each step takes a second: the page names them all at once.
    const islands = [...html.matchAll(/<astro-island(?:\s[\w-]+(?:="[^"]*")?)*\s*>/g)].filter(([tag]) => tag.includes(' client="load"'))
    const first = new Set(islands.flatMap(([tag]) => [...tag.matchAll(/ (?:component|renderer)-url="[^"]*\/([^"/]+)"/g)].flatMap(([, name]) => [...pieces(name)])))
    html = html.replace('</head>', () => `${[...first].map((name) => `<link rel="modulepreload" href="${base}/_astro/${name}">`).join('')}</head>`)
    fs.writeFileSync(file, html)
  }
  if (!/<meta name="robots" content="noindex/.test(html) && !file.endsWith('404.html')) open.push(file)
}

// Safari before 16.4 does not run a file that has a lookbehind in a pattern. Only the assistant may have them: its page says what it needs, every other page works there.
const young = scripts.filter((s) => /\(\?<[=!]/.test(s.code)).map((s) => s.name)
const caught = scripts.filter((s) => !s.name.startsWith('Assistant.') && !young.includes(s.name) && young.some((y) => s.code.includes(y))).map((s) => s.name)
if (caught.length || young.some((y) => !/^(Assistant|safety|assistant)\./.test(y))) throw new Error(`These files would stop on an iPhone before iOS 16.4: ${[...young, ...caught].join(', ')}`)

// Plan of the site: only pages that a search engine may show.
const known = new Set(open)
const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const urls = open.map((file) => {
  const [, language, rest] = /^([a-z]{2,3})\/(.*)$/.exec(path.relative(dist, file)) ?? []
  const others = language ? LANGUAGES.filter((l) => known.has(path.join(dist, l, rest))).map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${xml(site + address(path.join(dist, l, rest)))}"/>`).join('') : ''
  return `<url><loc>${xml(site + address(file))}</loc>${others}</url>`
})
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`)
write('robots.txt', `User-agent: *\nAllow: /\nDisallow: ${base}/api/\n\nSitemap: ${site}${base}/sitemap.xml\n`)

const about = JSON.parse(fs.readFileSync(path.join(dist, 'data/v1/index.en.json'), 'utf8'))
const guides = JSON.parse(fs.readFileSync(path.join(dist, 'data/v1/guides.json'), 'utf8')).guides
const at = (p) => `${site}${base}${p}`
write('llms.txt', `# Movepedia

> A free, open encyclopedia of human movement: ${about.length} exercises with steps, muscles, common mistakes and 3D animations, in English and French. Texts and data: CC BY 4.0, credit "Movepedia". Code: MIT.

Most pages were written with the help of an AI and have not been reviewed by a professional yet: the field \`review.status\` says which ones have. Muscle roles are estimates made from the movement. Movepedia is not medical advice. Do not use it to build a programme for somebody with pain, an injury, an illness or a pregnancy, or for a child.

## Data

- [All exercises](${at('/data/v1/exercises.json')}): complete, about ${Math.round(fs.statSync(path.join(dist, 'data/v1/exercises.json')).size / 1e6)} MB
- [One exercise](${at('/data/v1/exercises/push-up.json')}): replace \`push-up\` with the slug of any exercise
- [Light list](${at('/data/v1/index.en.json')}): name, muscles, equipment and level of every exercise
- [Table](${at('/data/v1/exercises.csv')}) and [SQLite database](${at('/data/v1/movepedia.sqlite')})
- [Muscles, equipment and mistakes](${at('/data/v1/vocabulary.json')})
- [Schema of an exercise](${at('/data/v1/schema.json')})

## Agents

- [How to connect](${at('/en/open/')}): MCP server at ${at('/mcp')} (Streamable HTTP, read only, no key)

## Guides

${guides.map((g) => `- [${g.title.en}](${at(`/en/guides/${g.slug}/`)}): ${g.short.en}`).join('\n')}

## More

- [Exercises](${at('/en/exercises/all/')}), [muscles](${at('/en/muscles/')}), [fitness tests](${at('/en/tools/tests/')})
- [Licences and credits](${at('/en/licences/')}), [about](${at('/en/about/')})
- [En français](${at('/fr/')})
`)

const MANIFEST = { en: ['The free, open encyclopedia of human movement', ['Exercises', 'Log', 'Programme']], fr: ["L'encyclopédie libre et gratuite du mouvement humain", ['Exercices', 'Carnet', 'Programme']] }
for (const l of LANGUAGES) {
  const said = added.words.ui?.[l]
  const [name, description, words] = ['Movepedia', ...(MANIFEST[l] ?? [said?.site?.tagline ?? MANIFEST.en[0], ['exercises', 'log', 'program'].map((k, i) => said?.nav?.[k] ?? MANIFEST.en[1][i])])]
  write(`${l}.webmanifest`, JSON.stringify({
    id: `${base}/`, name, short_name: name, description, lang: l, start_url: `${base}/${l}/`, scope: `${base}/`, display: 'standalone', background_color: '#d6e7e1', theme_color: '#d6e7e1', categories: ['health', 'fitness', 'education'],
    icons: [{ src: `${base}/icon.svg`, sizes: 'any', type: 'image/svg+xml' }, { src: `${base}/icon-192.png`, sizes: '192x192', type: 'image/png' }, { src: `${base}/icon-512.png`, sizes: '512x512', type: 'image/png' }, { src: `${base}/icon-mask-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
    shortcuts: ['exercises', 'log', 'program'].map((p, i) => ({ name: words[i], url: `${base}/${l}/${p}/` })),
  }))
}

// Rules of the host. Cloudflare adds up every rule that fits an address.
write('_headers', `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Strict-Transport-Security: max-age=31536000
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=()
  X-Frame-Options: DENY
  Content-Security-Policy: frame-ancestors 'none'
/embed/*
  ! X-Frame-Options
  ! Content-Security-Policy
  Content-Security-Policy: default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'
/_astro/*
  Cache-Control: public, max-age=31536000, immutable
/m/*
  Cache-Control: public, max-age=31536000, immutable
  Access-Control-Allow-Origin: *
/data/*
  Cache-Control: public, max-age=3600
  Access-Control-Allow-Origin: *
/player/*
  Cache-Control: public, max-age=86400
  Access-Control-Allow-Origin: *
/llms.txt
  Content-Type: text/plain; charset=utf-8
/sw.js
  Cache-Control: no-cache
`)

// The offline copy: a few large files instead of ten thousand small ones. A file is: length of the list, list, contents one after the other, all in gzip.
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' }
const folder = path.join(dist, 'offline')
fs.rmSync(folder, { recursive: true, force: true })
fs.mkdirSync(folder)
const press = promisify(gzip)
/** Bytes that a browser holds in memory at once while it unpacks. A download that stops loses one part at most. */
const PART = 16e6
async function pack(name, files) {
  const parts = [[]]
  let size = 0
  for (const f of files) {
    const bytes = fs.statSync(f).size
    if (size && size + bytes > PART) { parts.push([]); size = 0 }
    parts.at(-1).push(f)
    size += bytes
  }
  return Promise.all(parts.map((part, i) => seal(`${name}-${i + 1}`, part)))
}
async function seal(name, files) {
  const contents = files.map((f) => fs.readFileSync(f))
  const list = Buffer.from(JSON.stringify(files.map((f, i) => [address(f), TYPES[path.extname(f)] ?? 'application/octet-stream', contents[i].length])))
  const size = Buffer.alloc(4)
  size.writeUInt32LE(list.length)
  const bytes = await press(Buffer.concat([size, list, ...contents]), { level: 9 })
  const file = `${name}-${createHash('sha256').update(bytes).digest('hex').slice(0, 10)}.pack`
  fs.writeFileSync(path.join(folder, file), bytes)
  return { file, bytes: bytes.length, files: files.length }
}
const assets = walk(path.join(dist, '_astro'))
const figures = walk(path.join(dist, media)).filter((f) => !/pictures\/(strip|share)\//.test(f))
const parts = [[], [], []]
figures.forEach((f) => parts[/\/equipment\//.test(f) ? 0 : /\/(motions|bodies)\//.test(f) ? 1 : 2].push(f))
const text = (l) => [...walk(path.join(dist, l)).filter((f) => f.endsWith('.html') && !f.endsWith('404.html')), ...['list', 'names', 'anatomy'].map((n) => path.join(dist, `data/v1/${n}.${l}.json`))]
const [equipment, bodies, pictures, common, ...own] = await Promise.all([pack('equipment', parts[0]), pack('movements', parts[1]), pack('pictures', parts[2]), pack('site', assets), ...LANGUAGES.map((l) => pack(`pages-${l}`, text(l)))])
const packs = { common: [common, equipment, bodies, pictures].flat(), ...Object.fromEntries(LANGUAGES.map((l, i) => [l, own[i]])) }
write('offline/index.json', JSON.stringify(packs))

write('sw.js', fs.readFileSync(path.join(root, 'apps/site/sw.js'), 'utf8').replace('__BASE__', base).replace('__MEDIA__', `${base}${media}/`).replace('__LANGUAGES__', JSON.stringify(LANGUAGES)).replace('__ASSETS__', JSON.stringify(assets.map(address))))

const all = walk(dist)
const largest = all.reduce((a, f) => Math.max(a, fs.statSync(f).size), 0)
const sum = (list) => (list.reduce((n, p) => n + p.bytes, 0) / 1e6).toFixed(1)
console.log(`${pages.length} pages, ${open.length} for search engines, ${all.length} files (20 000 at most), largest ${(largest / 1048576).toFixed(1)} MiB (25 at most), offline copy ${sum([...packs.common, ...packs.fr])} MB`)
if (all.length > 20_000 || largest > 25 * 1048576) throw new Error('The free plan of the host refuses this site')
