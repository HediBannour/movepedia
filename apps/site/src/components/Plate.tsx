import type { Entry } from '@movepedia/data'

export interface PlateWords { levels: Record<string, string>; equipment: Record<string, string>; blank: string }
export type PlateEntry = Pick<Entry, 'slug' | 'name' | 'level' | 'equipment' | 'animated' | 'primary'>
interface Props {
  items: PlateEntry[]
  words: PlateWords
  /** Addresses, ready to use. */
  page: string
  pictures: string
  /** The first pictures of a page are loaded at once. */
  eager?: number
}

/** Figures side by side on one floor line. */
export function Plate({ items, words, page, pictures, eager = 0 }: Props) {
  return (
    <ul class="plate">
      {items.map((e, i) => (
        <li key={e.slug}>
          <a href={`${page}${e.slug}/`}>
            {e.animated
              ? <img src={`${pictures}${e.slug}.webp`} alt="" width={300} height={300} loading={i < eager ? 'eager' : 'lazy'} decoding="async" />
              // No animation yet: the figure stands still and shows the main muscle.
              : <span class="blank"><img src={`${pictures.replace(/small\/$/, 'body/')}${e.primary[0] ?? 'front'}-small.webp`} alt="" width={260} height={520} loading={i < eager ? 'eager' : 'lazy'} decoding="async" /><small>{words.blank}</small></span>}
            <span class="name">{e.name}</span>
          </a>
          <span class="meta">{words.levels[e.level]}, {e.equipment.map((x) => words.equipment[x].replace(/ \(.*\)/, '')).join(', ').toLowerCase()}</span>
        </li>
      ))}
    </ul>
  )
}
