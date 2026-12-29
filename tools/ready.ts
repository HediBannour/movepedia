/** Is this copy ready to go online? Run after `pnpm build`. Prints what is missing and fails. */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { project } from '../apps/site/src/lib/project'
import { check, load, visible } from '../packages/data/src/files'
import { ENOUGH } from '../packages/data/src/translations'

const root = path.resolve(import.meta.dirname, '..')
const at = (...p: string[]) => path.join(root, ...p)
const missing: string[] = []
const need = (ok: boolean, what: string) => void (ok || missing.push(what))

// What only the people who publish can decide.
need(!!project.repository, 'apps/site/src/lib/project.ts: the address of the public repository')
need(!!project.contact, 'apps/site/src/lib/project.ts: an address for questions about personal data and legal requests')
const wrangler = fs.readFileSync(at('apps/api/wrangler.jsonc'), 'utf8')
need(!/"database_id": "0{8}-/.test(wrangler), 'apps/api/wrangler.jsonc: the identifier printed by `wrangler d1 create movepedia`')

const library = load(root)
const problems = check(library)
need(!problems.length, `data: ${problems.length} problem(s), see \`pnpm data\``)
need(library.roadmap.changes.length > 0, 'data/roadmap.yaml: a first line in "changes", the public log')

// A language opens when a person has read nearly all of it. Drafts are for the eyes of the translator.
const added = at('build/translations/site.json')
if (fs.existsSync(added)) {
  const { languages } = JSON.parse(fs.readFileSync(added, 'utf8')) as { languages: Record<string, { name: string; open: boolean; read: number }> }
  for (const [l, { name, open, read }] of Object.entries(languages)) need(open, `translations/${l}: ${name} is in this build, and a person has read ${Math.floor(read * 100)} % of it. ${ENOUGH * 100} % are needed: see docs/TRANSLATING.md`)
}

const dist = at('apps/site/dist')
if (!fs.existsSync(path.join(dist, '_headers'))) missing.push('apps/site/dist: run `pnpm build`')
else {
  const files = (fs.readdirSync(dist, { recursive: true, withFileTypes: true })).filter((f) => f.isFile()).map((f) => path.join(f.parentPath, f.name))
  need(files.length < 20_000, `${files.length} files, and the free plan of Cloudflare takes 20,000`)
  const large = files.filter((f) => fs.statSync(f).size > 25 * 1024 * 1024)
  need(!large.length, `larger than 25 MiB: ${large.join(', ')}`)
  const hidden = library.exercises.filter((e) => !visible(e)).map((e) => e.slug)
  const names = new Set(files.flatMap((f) => [path.basename(f).replace(/\.\w+$/, ''), path.basename(path.dirname(f))]))
  need(!hidden.some((s) => names.has(s)), `hidden pages in the build: ${hidden.filter((s) => names.has(s)).join(', ')}`)
  const blanks = files.filter((f) => f.endsWith('.html') && /\{(contact|publisher|repository|donations|updated|site)\}/.test(fs.readFileSync(f, 'utf8')))
  need(!blanks.length, `words left to fill in: ${blanks.slice(0, 3).map((f) => path.relative(dist, f)).join(', ')}`)
}

// Keys and private notes must never be in the repository.
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean)
const PRIVATE = /(^|\/)(\.env(\..*)?|\.dev\.vars|id_rsa|.*\.pem|A-LIRE\.html|ETAT\.md)$/
const KEY = /gsk_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9_-]{24,}|gh[pousr]_[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----/
for (const f of tracked) {
  if (PRIVATE.test(f)) missing.push(`${f} is private and must not be in the repository`)
  const file = at(f)
  if (fs.existsSync(file) && fs.statSync(file).size < 2_000_000 && !/\.(mvm|mvb|webp|png|jpg)$/.test(f) && KEY.test(fs.readFileSync(file, 'utf8'))) missing.push(`${f} looks as if it holds a key`)
}

for (const m of missing) console.error(`- ${m}`)
console.log(missing.length ? `Not ready: ${missing.length} thing(s) missing` : 'Ready')
process.exit(missing.length ? 1 : 0)
