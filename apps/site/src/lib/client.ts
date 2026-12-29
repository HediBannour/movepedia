/** What the interactive parts load on demand. */
import type { Entry } from '@movepedia/data/catalogue'
import { unpack, type Packed } from '@movepedia/data/pack'
import type { Language } from '@movepedia/data/schema'
import { Search } from '@movepedia/data/search'
import { base, link } from './base'

export { base, link }

const kept = new Map<string, Promise<unknown>>()
export function load<T>(path: string): Promise<T> {
  let job = kept.get(path) as Promise<T> | undefined
  if (!job) {
    job = fetch(base + path).then((r) => {
      if (!r.ok) throw new Error(`${path}: ${r.status}`)
      return r.json() as Promise<T>
    })
    job.catch(() => kept.delete(path))
    kept.set(path, job)
  }
  return job
}

export type Names = Record<'muscles' | 'equipment' | 'patterns' | 'positions' | 'levels' | 'goals' | 'practices' | 'places' | 'regions', Record<string, string>> & { places_of: Record<string, string[]>; plain: Record<string, string>; structures: Record<string, string[]> }

export interface Catalogue {
  language: Language
  entries: Entry[]
  bySlug: Map<string, Entry>
  names: Names
  /** Made when somebody looks for a word for the first time. */
  readonly search: Search
}

let catalogues: Partial<Record<Language, Promise<Catalogue>>> = {}
export function catalogue(language: Language): Promise<Catalogue> {
  catalogues[language] ??= Promise.all([load<Packed>(`/data/v1/list.${language}.json`), load<Names>(`/data/v1/names.${language}.json`)]).then(([list, names]) => {
    const all = unpack(list)
    const entries = all.filter((e) => !e.flags.length)
    const label = (kind: 'muscle' | 'equipment' | 'pattern' | 'practice', id: string) => (kind === 'muscle' ? `${names.muscles[id]} ${names.plain[id]}` : kind === 'equipment' ? names.equipment[id] : kind === 'practice' ? names.practices[id] : names.patterns[id])
    let search: Search | undefined
    return { language, entries, bySlug: new Map(all.map((e) => [e.slug, e])), names, get search() { return (search ??= new Search(entries, language, label)) } }
  })
  catalogues[language]!.catch(() => delete catalogues[language])
  return catalogues[language]!
}

/** For a field that asks for a name: the search is ready before the first letter. */
export const wake = (all: Catalogue | null) => () => void setTimeout(() => all?.search)

export const pictureOf = (media: string, slug: string) => `${base}${media}/pictures/small/${slug}.webp`
