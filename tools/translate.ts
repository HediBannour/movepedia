/**
 * Movepedia in another language, with the programs that translators already use. See docs/TRANSLATING.md.
 *   pnpm translate start es              makes translations/es: the interface, the pages, the words, the guides and the first 50 exercises
 *   pnpm translate add es push-up 100    adds exercises, by name or by number: the next ones that people look for most
 *   pnpm translate update [es]           after a change of the English text: what has changed waits for a new reading
 *   pnpm translate status [es]           how much is translated, and how much a person has read
 *   pnpm translate check                 says what is wrong in the files, and which ones need an update
 *   pnpm translate build                 before the site is made: gives it the languages named in MOVEPEDIA_LANGUAGES
 */
import fs from 'node:fs'
import path from 'node:path'
import { entry, usual } from '../packages/data/src/catalogue'
import { load, visible } from '../packages/data/src/files'
import { headPo, parsePo, printPo } from '../packages/data/src/po'
import { drafts, ENOUGH, exerciseOf, folder, guidesOf, interfaceOf, open, PARTS, progress, readLanguage, renew, sayer, wanted, wordsOf, type Part, type Place, type Progress } from '../packages/data/src/translations'
import { SETS } from './review/sets'

const root = path.resolve(import.meta.dirname, '..')
const stop = (text: string): never => { console.error(text); process.exit(1) }
const library = load(root)
const shown = library.exercises.filter(visible)
const bySlug = new Map(shown.map((e) => [e.slug, e]))
const plain = (p: Place): Place => ({ ...p, en: p.en.replaceAll('\u2019', "'"), fr: p.fr.replaceAll('\u2019', "'").replaceAll('\u00a0', ' ') })
const nameOf = (l: string, by = 'en') => { const n = new Intl.DisplayNames([by], { type: 'language' }).of(l) ?? l; return n.charAt(0).toLocaleUpperCase(by) + n.slice(1) }

// What the site says ---------------------------------------------------------
const code = path.join(root, 'apps/site/src/i18n')
const tables = await Promise.all(fs.readdirSync(code).sort().map((f) => import(path.join(code, f)) as Promise<Record<string, unknown>>))
const isTable = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && 'en' in x && 'fr' in x
const words = tables.flatMap((t) => Object.entries(t).filter(([, x]) => isTable(x)).flatMap(([name, x]) => interfaceOf(name, x as Record<string, unknown>))).map(plain)

/** The long pages: title, first sentence, then one text for each paragraph. Examples of code stay as they are. */
const texts = path.join(root, 'apps/site/src/texts')
function cut(file: string) {
  const [, title = '', lead = '', body = ''] = /^---\ntitle: (.*)\nlead: (.*)\n---\n([\s\S]*)$/.exec(fs.readFileSync(path.join(texts, file), 'utf8')) ?? stop(`${file} must begin with a title and a lead`)
  const blocks: string[] = []
  for (const block of body.trim().split(/\n{2,}/)) {
    if (blocks.length && (blocks.at(-1)!.match(/^```/gm)?.length ?? 0) % 2) blocks[blocks.length - 1] += `\n\n${block}`
    else blocks.push(block)
  }
  return { title, lead, blocks }
}
const pages = fs.readdirSync(texts).filter((f) => f.endsWith('.en.md')).map((f) => f.replace('.en.md', '')).sort()
const isCode = (block: string) => block.startsWith('```')
const paragraphs = pages.flatMap((page): Place[] => {
  const [en, fr] = [cut(`${page}.en.md`), cut(`${page}.fr.md`)]
  return [
    { at: `pages/${page}/title`, en: en.title, fr: fr.title }, { at: `pages/${page}/lead`, en: en.lead, fr: fr.lead },
    ...en.blocks.map((b, i) => ({ at: `pages/${page}/${i}`, en: b, fr: en.blocks.length === fr.blocks.length ? fr.blocks[i]! : '' })).filter((p) => !isCode(p.en)),
  ]
})

// The files ------------------------------------------------------------------
const languages = () => (fs.existsSync(path.join(root, 'translations')) ? fs.readdirSync(path.join(root, 'translations'), { withFileTypes: true }).filter((f) => f.isDirectory()).map((f) => f.name).sort() : [])
const once = (places: Place[]) => [...new Map(places.map((p) => [p.at, p])).values()]
const ABOUT: Record<Part, string> = { interface: 'the words of the site', pages: 'the long pages', words: 'muscles, equipment and other words', guides: 'guides and tests', exercises: 'exercises and their mistakes' }
const fileOf = (language: string, part: Part) => path.join(folder(root, language), `${part}.po`)
const old = (language: string, part: Part) => (fs.existsSync(fileOf(language, part)) ? parsePo(fs.readFileSync(fileOf(language, part), 'utf8')) : null)
const chosen = (language: string) => (old(language, 'exercises')?.messages ?? []).flatMap((m) => /^exercises\/([^/]+)\/name$/.exec(m.at)?.[1] ?? []).filter((s) => bySlug.has(s))
const placesOf = (part: Part, slugs: string[]): Place[] =>
  ({ interface: () => words, pages: () => paragraphs, words: () => wordsOf(library), guides: () => guidesOf(library), exercises: () => once(slugs.flatMap((s) => exerciseOf(bySlug.get(s)!, library))) })[part]()

/** The files as they should be today. */
const today = (language: string, slugs: string[]) => {
  const said = readLanguage(root, language)
  return PARTS.map((part) => ({ part, text: printPo(renew(placesOf(part, slugs), said), old(language, part)?.head || headPo(language, `Movepedia in ${nameOf(language)}: ${ABOUT[part]}.`)) }))
}
function write(language: string, slugs: string[]) {
  const files = today(language, slugs)
  fs.mkdirSync(folder(root, language), { recursive: true })
  for (const { part, text } of files) fs.writeFileSync(fileOf(language, part), text)
}

const percent = (n: number, of: number) => `${of ? Math.floor((100 * n) / of) : 0} %`
function state(language: string) {
  const said = readLanguage(root, language)
  const slugs = chosen(language)
  const first = PARTS.filter((p) => p !== 'exercises').map((part) => ({ part, ...progress(placesOf(part, slugs), said) }))
  const whole = (drafts: boolean) => slugs.filter((s) => exerciseOf(bySlug.get(s)!, library).every((p) => sayer(said, drafts)(p))).length
  return { first, slugs, translated: whole(true), read: whole(false), open: open(first) }
}
const sum = (list: Progress[], key: 'words' | 'translated' | 'read') => list.reduce((n, p) => n + p[key], 0)
function report(language: string) {
  const { first, slugs, translated, read, open: ready } = state(language)
  console.log(`${nameOf(language)} (${language})`)
  for (const p of first) console.log(`  ${p.part.padEnd(10)} ${String(p.words).padStart(6)} words   ${percent(p.translated, p.words).padStart(5)} translated   ${percent(p.read, p.words).padStart(5)} read by a person`)
  console.log(`  exercises  ${translated} translated and ${read} read, of the ${slugs.length} in the file and the ${shown.length} of Movepedia`)
  console.log(ready ? '  Search engines may show this language.' : `  Closed to search engines: a person has read ${percent(sum(first, 'read'), sum(first, 'words'))} of the words, ${ENOUGH * 100} % are needed.`)
}

// What the site needs --------------------------------------------------------
function build() {
  const out = path.join(root, 'build/translations')
  fs.rmSync(out, { recursive: true, force: true })
  fs.mkdirSync(path.join(out, 'pages'), { recursive: true })
  const site: { languages: Record<string, { name: string; open: boolean; read: number }>; words: Record<string, Record<string, unknown>> } = { languages: {}, words: {} }
  for (const language of wanted(root)) {
    const say = sayer(readLanguage(root, language), drafts())
    const { first, open: ready } = state(language)
    site.languages[language] = { name: nameOf(language, language), open: ready && !drafts(), read: sum(first, 'read') / sum(first, 'words') }
    for (const place of words) {
      const text = say(place)?.text
      if (text === undefined) continue
      const [table, ...keys] = place.at.split('/') as [string, ...string[]]
      let node = ((site.words[table] ??= {})[language] ??= {}) as Record<string, unknown>
      for (const k of keys.slice(0, -1)) node = (node[k] ??= {}) as Record<string, unknown>
      node[keys.at(-1)!] = text
    }
    for (const page of pages) {
      const { title, lead, blocks } = cut(`${page}.en.md`)
      const said = (key: string | number, en: string) => say({ at: `pages/${page}/${key}`, en, fr: '' })?.text ?? en
      fs.writeFileSync(path.join(out, 'pages', `${page}.${language}.md`), `---\ntitle: ${JSON.stringify(said('title', title))}\nlead: ${JSON.stringify(said('lead', lead))}\n---\n${blocks.map((b, i) => (isCode(b) ? b : said(i, b))).join('\n\n')}\n`)
    }
    console.log(`${nameOf(language)} added${drafts() ? ', with what nobody has read: for your eyes only' : ''}`)
  }
  fs.writeFileSync(path.join(out, 'site.json'), JSON.stringify(site))
}

const [task, language, ...rest] = process.argv.slice(2)
const known = () => (language && languages().includes(language) ? language : stop(`Name one of: ${languages().join(', ') || 'no translation yet, begin with "pnpm translate start es"'}`))
if (task === 'start') {
  if (!language || !/^[a-z]{2,3}$/.test(language) || ['en', 'fr'].includes(language)) stop('Give the code of a language, two or three letters: pnpm translate start es')
  if (languages().includes(language!)) stop(`translations/${language} exists: pnpm translate update ${language}`)
  write(language!, Object.values(SETS).flatMap((s) => s.split(' ')))
  report(language!)
} else if (task === 'add') {
  const slugs = chosen(known())
  const next = shown.filter((e) => !slugs.includes(e.slug) && !e.flags.length).map((e) => entry(e, 'en')).sort(usual('en')).map((e) => e.slug)
  const more = rest.flatMap((x) => (/^\d+$/.test(x) ? next.slice(0, Number(x)) : bySlug.has(x) ? [x] : stop(`No exercise is called ${x}`)))
  write(known(), [...new Set([...slugs, ...more])])
  report(known())
} else if (task === 'update') for (const l of language ? [known()] : languages()) { write(l, chosen(l)); report(l) }
else if (task === 'status') { if (!languages().length) console.log('No translation yet'); for (const l of language ? [known()] : languages()) report(l) }
else if (task === 'check') {
  const late = languages().flatMap((l) => today(l, chosen(l)).filter(({ part, text }) => parsePo(text).messages.length !== (old(l, part)?.messages.length ?? 0) || JSON.stringify(parsePo(text).messages.map((m) => [m.at, m.en, m.read])) !== JSON.stringify(old(l, part)!.messages.map((m) => [m.at, m.en, m.read]))).map(({ part }) => `translations/${l}/${part}.po`))
  if (late.length) stop(`The English text has changed: run "pnpm translate update". ${late.join(', ')}`)
  console.log(languages().length ? `${languages().join(', ')}: nothing wrong` : 'No translation yet')
} else if (task === 'build') build()
else stop('pnpm translate start | add | update | status | check | build')
