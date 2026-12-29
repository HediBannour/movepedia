/**
 * The list of exercises as columns, with each distinct value given once: a quarter lighter to download than one object for each
 * exercise, and five times faster to read. For our own pages and our server; everybody else reads index.<language>.json.
 */
import type { Entry } from './catalogue'

/** Different for almost every exercise: kept as they are. */
const OWN = ['id', 'slug', 'name', 'seconds'] as const
type Own = (typeof OWN)[number]
export interface Packed {
  values: unknown[]
  own: { [K in Own]: Entry[K][] }
  shared: Record<Exclude<keyof Entry, Own>, number[]>
}

export function pack(list: Entry[]): Packed {
  const values: unknown[] = []
  const at = new Map<string, number>()
  const code = (value: unknown) => {
    const text = JSON.stringify(value)
    let n = at.get(text)
    if (n === undefined) at.set(text, (n = values.push(value) - 1))
    return n
  }
  const column = <K extends keyof Entry>(k: K) => list.map((e) => e[k])
  const keys = (Object.keys(list[0] ?? {}) as (keyof Entry)[]).filter((k): k is Exclude<keyof Entry, Own> => !(OWN as readonly string[]).includes(k))
  return {
    values,
    own: { id: column('id'), slug: column('slug'), name: column('name'), seconds: column('seconds') },
    shared: Object.fromEntries(keys.map((k) => [k, column(k).map(code)])) as Packed['shared'],
  }
}

/** The list again. Equal lists are one list in memory: nobody may change them. Written out field by field, because a phone reads it much faster that way. */
export function unpack({ values, own, shared: s }: Packed): Entry[] {
  // A column only points at values of its own kind.
  const v = values as never[]
  return own.slug.map((slug, i) => ({
    id: own.id[i]!,
    slug,
    name: own.name[i]!,
    aliases: v[s.aliases[i]!]!,
    pattern: v[s.pattern[i]!]!,
    position: v[s.position[i]!]!,
    level: v[s.level[i]!]!,
    goals: v[s.goals[i]!]!,
    practices: v[s.practices[i]!]!,
    equipment: v[s.equipment[i]!]!,
    primary: v[s.primary[i]!]!,
    secondary: v[s.secondary[i]!]!,
    common: v[s.common[i]!]!,
    oneSided: v[s.oneSided[i]!]!,
    measure: v[s.measure[i]!]!,
    seconds: own.seconds[i]!,
    cautions: v[s.cautions[i]!]!,
    easier: v[s.easier[i]!]!,
    harder: v[s.harder[i]!]!,
    audience: v[s.audience[i]!]!,
    flags: v[s.flags[i]!]!,
    review: v[s.review[i]!]!,
    animated: v[s.animated[i]!]!,
  }))
}
