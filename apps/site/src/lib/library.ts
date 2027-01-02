/** Everything the pages need while the site is built. Never sent to the browser. */
import fs from 'node:fs'
import path from 'node:path'
import { alternatives, entry, speaks, type Entry, type Exercise, type Language } from '@movepedia/data'
import { load, published, standing } from '@movepedia/data/files'
import { addLanguages } from '@movepedia/data/translations'
import { typeset, ui } from '@/i18n/ui'

// The build runs from apps/site, also when the files are bundled.
const root = path.resolve(process.cwd(), '../..')
const raw = load(root)
/** The pages that an AI has checked, in English and in French, and that have not changed since. */
export const checked = standing(raw)
/** English, French, and the languages that translators add to this build. */
export const languages: readonly Language[] = addLanguages(raw, root)
/** Without the hidden pages. */
export const library = published(raw)
export const media: { base: string; files: number; bytes: number } = JSON.parse(fs.readFileSync(path.join(root, 'build/media.json'), 'utf8'))

/** Shown in lists. Tests have their own page. */
export const exercises: Exercise[] = library.exercises
export const listed = exercises.filter((e) => !e.flags.includes('test'))
export const bySlug = new Map(exercises.map((e) => [e.slug, e]))
export const muscles = new Map(library.muscles.map((m) => [m.id, m]))
export const equipment = new Map(library.equipment.map((e) => [e.id, e]))
export const sources = new Map(library.sources.map((s) => [s.id, s]))

const lists = Object.fromEntries(languages.map((l) => [l, listed.filter((e) => speaks(e, l)).map((e) => entry(e, l))])) as Record<Language, Entry[]>
export const entries = (language: Language) => lists[language]
/** What the site says of itself: all that can be opened, the tests too, and how many of them are in 3D. */
export const counts = (language: Language) => {
  const open = exercises.filter((e) => speaks(e, language)), text = (list: Exercise[]) => list.length.toLocaleString(language)
  return { n: text(open), seen: text(open.filter((e) => e.animation)) }
}

export function instead(e: Exercise, language: Language, count = 6) {
  return alternatives(entry(e, language), lists[language], count)
}

interface Added { name: string; open: boolean; read: number }
const site = path.join(root, 'build/translations/site.json')
const added: Record<string, Added> = fs.existsSync(site) ? JSON.parse(fs.readFileSync(site, 'utf8')).languages : {}
/** An added language: how it calls itself, how much of it a person has read, and whether search engines may show it. English and French are not in this list. */
export const addition = (language: Language): Added | undefined => added[language]
export const nameOf = (language: Language) => added[language]?.name ?? { en: 'English', fr: 'Français' }[language]
/** The languages that search engines and new visitors may meet. */
export const ready = languages.filter((l) => added[l]?.open ?? true)
/** Those in which an exercise has its page. */
export const spoken = (e: Exercise) => languages.filter((l) => speaks(e, l))
export const say = (text: Record<Language, string>, language: Language) => typeset(text[language] ?? text.en, language)
export const structures = (ids: string[]) => ids.flatMap((id) => muscles.get(id)?.structures ?? [])

const pictures = new Set(fs.existsSync(path.join(root, 'data/pictures/small')) ? fs.readdirSync(path.join(root, 'data/pictures/small')).map((f) => f.replace('.webp', '')) : [])
export const picture = (slug: string, kind: 'small' | 'strip' = 'small') => (pictures.has(slug) ? `${media.base}/pictures/${kind}/${slug}.webp` : null)

const base = import.meta.env.BASE_URL.replace(/\/$/, '')
/** What a plate of exercises needs, besides the exercises. */
export const plate = (language: Language) => ({
  page: `${base}/${language}/exercises/`,
  pictures: `${base}${media.base}/pictures/small/`,
  words: {
    levels: Object.fromEntries(Object.entries(library.terms.levels).map(([k, v]) => [k, v[language]])),
    equipment: Object.fromEntries(library.equipment.map((e) => [e.id, e.name[language]])),
    blank: ui[language].list.noPicture,
  },
})
