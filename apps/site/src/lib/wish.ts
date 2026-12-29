/** What another page already knows about a programme: the page of programmes starts from it, after its questions about health. */
import type { Language } from '@movepedia/data/schema'
import { Profile } from '@movepedia/coach/program'
import { link } from './base'

const KEY = 'movepedia:wish'
const Wish = Profile.pick({ goal: true, level: true, days: true, minutes: true, equipment: true, quiet: true, prefer: true })
export type Wish = ReturnType<typeof Wish.parse>

/** Keeps the wish for one page, and gives the address of that page. */
export function ready(language: Language, wish: Wish) {
  sessionStorage.setItem(KEY, JSON.stringify({ ...wish, prefer: wish.prefer.slice(0, 60) }))
  return link(language, '/program/?from=wish')
}
export function readWish(): Wish | null {
  try {
    const found = Wish.safeParse(JSON.parse(sessionStorage.getItem(KEY) ?? 'null'))
    return found.success ? found.data : null
  } catch {
    return null
  }
}
