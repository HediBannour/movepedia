/** Languages that translators add. Movepedia is written in English and in French; every other language is a folder of .po files: translations/<language>/<part>.po. Runs in Node only. */
import fs from 'node:fs'
import path from 'node:path'
import type { Library } from './files'
import { parsePo, type Message } from './po'
import { LANGUAGES, type Exercise, type Language } from './schema'

/** What opens a language, then the exercises, which open one by one. */
export const PARTS = ['interface', 'pages', 'words', 'guides', 'exercises'] as const
export type Part = (typeof PARTS)[number]
/** How much of a language a person must have read before search engines may show it. */
export const ENOUGH = 0.95

/** Some words to translate, and where they are used. */
export interface Place { at: string; en: string; fr: string }

type Text = Record<string, string | string[]>
const isText = (x: object): x is Text => LANGUAGES.every((l) => l in x)
/** Goes through everything that is given in all languages. */
function visit(x: unknown, at: string, see: (text: Text, at: string) => void): void {
  if (Array.isArray(x)) x.forEach((y: { slug?: string; id?: string } | null, i) => visit(y, `${at}/${y?.slug ?? y?.id ?? i}`, see))
  else if (typeof x === 'object' && x !== null) {
    if (isText(x)) see(x, at)
    else for (const [k, v] of Object.entries(x)) visit(v, at ? `${at}/${k}` : k, see)
  }
}

/** Other names have no reason to be as many from one language to the next: they are translated together. */
const NAMES = '; '
const NONE = '(no other name)'
const together = (at: string) => at.endsWith('/aliases')
function placesOf(text: Text, at: string): Place[] {
  const { en, fr } = text
  if (typeof en === 'string') return [{ at, en, fr: fr as string }]
  if (together(at)) return [{ at, en: en!.join(NAMES) || NONE, fr: (fr as string[]).join(NAMES) }]
  return en!.map((s, i) => ({ at: `${at}/${i}`, en: s, fr: en!.length === fr!.length ? fr![i]! : '' }))
}
const collect = (x: unknown, at: string) => {
  const found: Place[] = []
  visit(x, at, (t, p) => found.push(...placesOf(t, p)))
  return found
}

const WORDS = ['muscles', 'equipment', 'terms', 'guidance', 'sources'] as const
const GUIDES = ['guides', 'tests', 'roadmap'] as const
export const wordsOf = (library: Library) => WORDS.flatMap((k) => collect(library[k], k))
export const guidesOf = (library: Library) => GUIDES.flatMap((k) => collect(library[k], k))
/** The words of one exercise, with the mistakes that its page shows. */
export const exerciseOf = (e: Exercise, library: Library) => [...collect(e, `exercises/${e.slug}`), ...e.mistakes.flatMap((m) => collect(library.mistakes[m.id], `mistakes/${m.id}`))]
/** The same for a table of words written in the code of the site: `both` is what the function of that name gives. */
export function interfaceOf(name: string, both: Record<string, unknown>): Place[] {
  const found: Place[] = []
  const walk = (en: unknown, fr: unknown, at: string): void => {
    if (typeof en === 'string') found.push({ at, en, fr: String(fr) })
    else if (typeof en === 'object' && en !== null) for (const [k, v] of Object.entries(en)) walk(v, (fr as Record<string, unknown>)[k], `${at}/${k}`)
  }
  walk(both.en, both.fr, name)
  return found
}

/** The same words, whatever the shape of the apostrophes and the width of the spaces. */
const same = (a: string, b: string) => a === b || flat(a) === flat(b)
const flat = (s: string) => s.replaceAll('\u2019', "'").replaceAll('\u00a0', ' ')

/** What a translation must keep: the holes that the site fills, the tags and the addresses. */
const marks = (s: string) => (s.match(/\{\w+\}|<\/?[a-z]\w*|\]\([^)]*\)|`[^`]*`|href="[^"]*"/g) ?? []).sort().join(' ')
export function faults(m: Message): string[] {
  if (!m.text) return []
  return [
    ...(marks(m.en) !== marks(m.text) ? [`${m.at}: must keep ${marks(m.en) || 'no sign of its own'}, and has ${marks(m.text) || 'none'}`] : []),
    ...(/[{}]/.test(m.text.replace(/\{\w+\}/g, '')) ? [`${m.at}: a lonely brace`] : []),
    ...(/^\s|\s$/.test(m.text) !== /^\s|\s$/.test(m.en) ? [`${m.at}: a space too many at an end`] : []),
    ...(/<script|javascript:|\son\w+=/i.test(m.text) ? [`${m.at}: code has no place in a translation`] : []),
  ]
}

/** Every translation of a language, by place. */
export type Said = Map<string, Message>
export const folder = (root: string, language: string) => path.join(root, 'translations', language)
export function readLanguage(root: string, language: string): Said {
  const said: Said = new Map()
  for (const part of PARTS) {
    const file = path.join(folder(root, language), `${part}.po`)
    if (!fs.existsSync(file)) continue
    for (const m of parsePo(fs.readFileSync(file, 'utf8')).messages) {
      if (said.has(m.at)) throw new Error(`${language}/${part}.po: "${m.at}" is given twice`)
      const wrong = faults(m)
      if (wrong.length) throw new Error(`${language}/${part}.po: ${wrong.join('\n')}`)
      said.set(m.at, m)
    }
  }
  return said
}

/** The translation of some words, when there is one, made from the English that we have today. `drafts` also gives those that nobody has read. */
export const sayer = (said: Said, drafts: boolean) => ({ at, en }: Place): Message | undefined => {
  const m = said.get(at)
  return m?.text && (m.read || drafts) && same(m.en, en) ? m : undefined
}
export type Say = ReturnType<typeof sayer>

/** Adds a language to the library. A text without translation stays in English; an exercise enters the language only when all its words are there, those of its mistakes, muscles and equipment included. */
export function speak(library: Library, language: Language, say: Say) {
  const give = (text: Text, at: string) => {
    const said = placesOf(text, at).map((p) => say(p)?.text ?? p.en)
    text[language] = typeof text.en === 'string' ? said[0]! : together(at) ? said[0]!.split(';').map((s) => s.trim()).filter((s) => s && s !== '-' && s !== NONE) : said
  }
  /** Null when something is missing, else whether a person has read everything. */
  const state = (text: Text, at: string) => {
    const said = placesOf(text, at).map(say)
    return said.some((m) => !m) ? null : said.every((m) => m!.read)
  }
  const words = new Map<string, boolean | null>()
  const { exercises, films: _films, ...rest } = library
  visit(rest, '', (text, at) => { words.set(at, state(text, at)); give(text, at) })
  for (const e of exercises) {
    const own: [Text, string][] = []
    visit(e, `exercises/${e.slug}`, (text, at) => own.push([text, at]))
    const states = [
      ...own.map(([text, at]) => state(text, at)),
      ...[...e.mistakes.flatMap((m) => [`mistakes/${m.id}/label`, `mistakes/${m.id}/fix`]), ...e.cautions.map((c) => `guidance/cautions/${c}`), `guidance/breathing/${e.breathing}`, ...e.muscles.map((m) => `muscles/${m.id}/name`), ...e.equipment.map((x) => `equipment/${x}/name`)].map((at) => words.get(at) ?? null),
    ]
    if (states.includes(null)) continue
    for (const [text, at] of own) give(text, at)
    // Who has read the English page vouches for the movement; who has read the translation, for the words.
    if (states.every(Boolean)) e.reviews = e.reviews.map((r) => (r.languages.includes('en') ? { ...r, languages: [...r.languages, language] } : r))
  }
}

/** The languages that a build adds, named by the people who publish: MOVEPEDIA_LANGUAGES="es pt". With MOVEPEDIA_DRAFTS=1, to look at them at home, also what nobody has read. */
export function wanted(root: string, env: NodeJS.ProcessEnv = process.env): Language[] {
  const names = (env.MOVEPEDIA_LANGUAGES ?? '').split(/[\s,]+/).filter(Boolean)
  for (const l of names) {
    if (!/^[a-z]{2,3}$/.test(l) || (LANGUAGES as readonly string[]).includes(l)) throw new Error(`MOVEPEDIA_LANGUAGES: "${l}" is not a language to add`)
    if (!fs.existsSync(folder(root, l))) throw new Error(`MOVEPEDIA_LANGUAGES: there is no folder translations/${l}`)
  }
  return names as Language[]
}
export const drafts = (env: NodeJS.ProcessEnv = process.env) => env.MOVEPEDIA_DRAFTS === '1'
/** Adds the languages of this build to the library, and gives the whole list. */
export function addLanguages(library: Library, root: string): Language[] {
  const more = wanted(root)
  for (const l of more) speak(library, l, sayer(readLanguage(root, l), drafts()))
  return [...LANGUAGES, ...more]
}

export interface Progress { texts: number; words: number; translated: number; read: number }
const count = (s: string) => s.split(/\s+/).filter(Boolean).length
/** How far a list of words is, counted in English words. */
export function progress(places: Place[], said: Said): Progress {
  const p: Progress = { texts: places.length, words: 0, translated: 0, read: 0 }
  const [all, only] = [sayer(said, true), sayer(said, false)]
  for (const place of places) {
    const n = count(place.en)
    p.words += n
    if (all(place) !== undefined) p.translated += n
    if (only(place) !== undefined) p.read += n
  }
  return p
}
/** Search engines may show a language when a person has read nearly all of it, exercises apart. */
export const open = (parts: Progress[]) => {
  const [words, read] = [parts.reduce((n, p) => n + p.words, 0), parts.reduce((n, p) => n + p.read, 0)]
  return words > 0 && read / words >= ENOUGH
}

/** Yesterday's translations put back on today's words. */
export function renew(places: Place[], said: Said): Message[] {
  const above = (at: string) => at.replace(/\/[^/]*$/, '')
  const memory = new Map<string, Message>()
  for (const m of said.values()) if (m.text) { memory.set(`${above(m.at)} ${flat(m.en)}`, m); if (!memory.has(flat(m.en))) memory.set(flat(m.en), m) }
  return places.map(({ at, en, fr }) => {
    const note = fr && flat(fr) !== flat(en) ? { note: `French: ${fr}` } : {}
    const old = said.get(at)
    const base = { at, en, ...note, ...(old?.remark && { remark: old.remark }) }
    if (old?.text && same(old.en, en)) return { ...base, text: old.text, read: old.read, ...(old.before !== undefined && !old.read && { before: old.before }) }
    // A step or a paragraph that has moved keeps its translation as it was; the same words elsewhere are only a proposal.
    const moved = memory.get(`${above(at)} ${flat(en)}`)
    if (moved) return { ...base, text: moved.text, read: moved.read }
    if (old?.text) return { ...base, text: old.text, read: false, before: old.before ?? old.en }
    const twin = memory.get(flat(en))
    return twin ? { ...base, text: twin.text, read: false } : { ...base, text: '', read: false }
  })
}
