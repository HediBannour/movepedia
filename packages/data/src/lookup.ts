/**
 * A small search for the server. The words are cut once, when the data is built: an answer then costs a few milliseconds of computing.
 * The site uses search.ts, which also forgives typing mistakes.
 */
import type { Entry } from './catalogue'
import { pack, unpack, type Packed } from './pack'
import type { Language } from './schema'
import { meant, stem, words } from './search'

const useful = (list: string[]) => list.filter((w) => w.length > 1).map(stem)
const split = (s: string) => useful(words(s))
/** The list as the server keeps it. */
export interface Table {
  list: Packed
  /** "| push up | press up |" */
  names: string[]
  /** The words for its muscles, equipment and movement. */
  other: string[]
}
export interface Row { entry: Entry; names: string; other: string }

/** `entries`: only exercises that everybody may see. */
export const table = (entries: Entry[], label: (id: string) => string): Table => ({
  // The other names are in `names`.
  list: pack(entries.map((e) => ({ ...e, aliases: [] }))),
  names: entries.map((e) => `| ${[e.name, ...e.aliases].map((n) => split(n).join(' ')).join(' | ')} |`),
  other: entries.map((e) => ` ${[...new Set([e.pattern, ...e.practices, ...e.primary, ...e.equipment].flatMap((id) => split(`${label(id)} ${id.replaceAll('_', ' ')}`)))].join(' ')} `),
})
export const rows = ({ list, names, other }: Table): Row[] => unpack(list).map((entry, i) => ({ entry, names: names[i]!, other: other[i]! }))

/** Without a word to look for, the exercises that ask the most of the fewest muscles come first. */
export function lookup(rows: Row[], query: string, language: Language, keep: (e: Entry) => boolean, limit: number): Entry[] {
  const wanted = useful(meant(query, language)).slice(0, 12)
  // Somebody who types a whole name, or another name, wants that exercise: "leg curl" is not one more curl for the arms.
  const said = words(query)
  const whole = `| ${useful(said).join(' ')} |`
  const n = Math.max(1, wanted.length)
  const scored: { e: Entry; s: number }[] = []
  for (const row of rows) {
    const { entry: e, names, other } = row
    if (!keep(e)) continue
    const near = wanted.filter((w) => names.includes(w.length > 3 ? ` ${w}` : ` ${w} `))
    let best = wanted.length ? 0 : 0.5 + 0.5 / Math.max(1, e.primary.length)
    if (near.length)
      for (const [i, name] of names.slice(1, -1).split('|').entries()) {
        const hits = near.filter((w) => name.includes(w.length > 3 ? ` ${w}` : ` ${w} `)).length
        if (hits) best = Math.max(best, (hits / n) * (2 + hits / (name.split(' ').length - 2)) * (i ? 0.9 : 1))
      }
    best += wanted.filter((w) => other.includes(` ${w} `)).length / n
    if (whole.length > 4 && names.includes(whole)) best += words(e.name).join(' ') === said.join(' ') ? 4 : 3
    if (best > 0.3) scored.push({ e, s: best + 0.25 * +e.common })
  }
  return scored.sort((a, b) => b.s - a.s || a.e.name.length - b.e.name.length).slice(0, limit).map((x) => x.e)
}
