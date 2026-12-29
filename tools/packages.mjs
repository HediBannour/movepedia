/** Lists the free programs that end up in the browser or on the server, with the text of their licences: pnpm packages. With --check, only says whether the list is still true. */
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'))
/** Used while building only: nothing of them is published. */
const TOOLS = new Set(['astro', '@astrojs/preact', 'yaml'])
const found = new Map()
function add(folder, name, direct = false) {
  if (TOOLS.has(name) || name.startsWith('@types/')) return
  // pnpm links each package next to the packages it needs.
  let at = folder
  while (!fs.existsSync(path.join(at, 'node_modules', name, 'package.json'))) {
    const up = path.dirname(at)
    if (up === at) return
    at = up
  }
  const home = fs.realpathSync(path.join(at, 'node_modules', name))
  const p = read(path.join(home, 'package.json'))
  if (p.name.startsWith('@movepedia/')) return Object.keys(p.dependencies ?? {}).forEach((d) => add(home, d, true))
  const key = `${p.name}@${p.version}`
  if (found.has(key)) return void (found.get(key).direct ||= direct)
  const licence = fs.readdirSync(home).find((f) => /^(licen[cs]e|copying)/i.test(f))
  const author = typeof p.author === 'string' ? p.author : p.author?.name
  const repository = typeof p.repository === 'string' ? p.repository : p.repository?.url
  found.set(key, { direct, name: p.name, version: p.version, license: typeof p.license === 'string' ? p.license : '?', author: (author ?? p.contributors?.[0]?.name ?? p.contributors?.[0] ?? '').replace(/\s*[<(].*$/, ''), url: p.homepage ?? `https://www.npmjs.com/package/${p.name}`, repository, text: licence ? fs.readFileSync(path.join(home, licence), 'utf8').trim() : '' })
  Object.keys(p.dependencies ?? {}).forEach((d) => add(home, d))
}
for (const app of ['apps/site', 'apps/api']) Object.keys(read(path.join(root, app, 'package.json')).dependencies).forEach((d) => add(path.join(root, app), d, true))
const list = [...found.values()].sort((a, b) => a.name.localeCompare(b.name))
const free = /^\(?(MIT|ISC|Apache-2\.0|BSD-[23]-Clause|0BSD|MPL-2\.0|CC0-1\.0|Unlicense|BlueOak-1\.0\.0|OFL-1\.1)/
const strange = list.filter((p) => !free.test(p.license))
if (strange.length) throw new Error(`Licences to look at: ${strange.map((p) => `${p.name} ${p.license}`).join(', ')}`)
const files = {
  'data/packages.json': `${JSON.stringify(list.filter((p) => p.direct).map(({ name, version, license, author, url }) => ({ name, version, license, author, url })), null, 1)}\n`,
  'apps/site/public/third-party.txt': `Free programs used by Movepedia, with their licences.\n\n${list.map((p) => `${'='.repeat(72)}\n${p.name} ${p.version} (${p.license})\n${p.url}\n\n${p.text || `Licence: ${p.license}. ${p.author}`}\n`).join('\n')}`,
}
for (const [name, text] of Object.entries(files)) {
  const file = path.join(root, name)
  if (!process.argv.includes('--check')) fs.writeFileSync(file, text)
  else if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text) throw new Error(`${name} is no longer true: run "pnpm packages"`)
}
console.log(`${list.length} packages: ${[...new Set(list.map((p) => p.license))].join(', ')}; without a licence file: ${list.filter((p) => !p.text).map((p) => p.name).join(', ') || 'none'}`)
