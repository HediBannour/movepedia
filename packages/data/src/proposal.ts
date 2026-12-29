/**
 * An exercise proposed on the site by somebody who does not use GitHub.
 * Nothing is published from it: a person reads it, completes it and decides (`pnpm admin draft`).
 */
import { z } from './z'
import { Exercise, LANGUAGES, type Language } from './schema'

const key = z.string().regex(/^[a-z0-9]+([_-][a-z0-9]+)*$/).max(40)
/** Takes out what a terminal obeys, and what hides or turns round a text. New lines stay. */
export const clear = (text: string) => text.replace(/[^\P{C}\n]/gu, ' ')
const words = (least: number, most: number) => z.string().transform((x) => clear(x).replace(/\s+/g, ' ').trim()).pipe(z.string().min(least).max(most))
const keys = (least: number, most: number) => z.array(key).min(least).max(most).refine((x) => new Set(x).size === x.length, 'given twice')

export const Proposal = z.strictObject({
  /** The language in which it is written. The other one is translated by the person who prepares the page. */
  language: z.enum(LANGUAGES),
  name: words(3, 80),
  aliases: z.array(words(2, 80)).max(5),
  position: key,
  level: Exercise.shape.level,
  measure: Exercise.shape.measure,
  one_sided: z.boolean(),
  goals: keys(1, 4),
  equipment: keys(1, 6).refine((x) => x.length === 1 || !x.includes('none'), 'nothing and something'),
  main: keys(1, 4),
  helping: keys(0, 6),
  steps: z.array(words(5, 240)).min(3).max(6),
  mistakes: z.string().transform((x) => clear(x).trim()).pipe(z.string().max(600)),
  /** "I wrote this myself, and Movepedia may publish it under CC BY 4.0." */
  own: z.literal(true),
}).refine((p) => !p.helping.some((m) => p.main.includes(m)), 'a muscle is main or helping, not both')
export type Proposal = z.infer<typeof Proposal>

type Known = Record<'positions' | 'goals' | 'equipment' | 'muscles', Record<string, unknown>>
/** The words that a proposal uses must exist in the vocabulary. */
export const unknownWords = (p: Proposal, known: Known) =>
  [
    ...[p.position].filter((x) => !Object.hasOwn(known.positions, x)),
    ...p.goals.filter((x) => !Object.hasOwn(known.goals, x)),
    ...p.equipment.filter((x) => !Object.hasOwn(known.equipment, x)),
    ...[...p.main, ...p.helping].filter((x) => !Object.hasOwn(known.muscles, x)),
  ]

/** What a draft says where somebody still has to translate. The checks of the library refuse it. */
export const TO_TRANSLATE = 'TO TRANSLATE:'
export const slugOf = (name: string) => name.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** Known pages that look most like it, best first: same muscles, position and equipment. */
export function closest(p: Proposal, exercises: Exercise[], most = 5) {
  const score = (e: Exercise) =>
    p.main.filter((m) => e.muscles.some((x) => x.id === m && x.role === 'primary')).length * 3 +
    p.helping.filter((m) => e.muscles.some((x) => x.id === m)).length +
    (e.position === p.position ? 3 : 0) + p.equipment.filter((x) => e.equipment.includes(x)).length * 2 + (e.level === p.level ? 0.5 : 0)
  return exercises.filter((e) => !e.flags.length).map((e) => ({ e, n: score(e) })).sort((a, b) => b.n - a.n || a.e.id.localeCompare(b.e.id)).slice(0, most).map((x) => x.e)
}

/**
 * A page to complete. What the form does not ask (kind of movement, breathing, precautions, usual mistakes) comes from a page that looks like it.
 * `other` is the name in the language that the author did not write. The address of a page is made from the English name.
 */
export function draft(p: Proposal, like: Exercise, other: string, exercises: Exercise[]): Exercise {
  const both = <T extends string | string[]>(own: T, empty: T): Record<Language, T> => ({ en: p.language === 'en' ? own : empty, fr: p.language === 'fr' ? own : empty })
  const later = (x: string) => `${TO_TRANSLATE} ${x}`
  const ended = p.steps.map((s) => (/[.!?]$/.test(s) ? s : `${s}.`))
  const last = Math.max(0, ...exercises.map((e) => Number(e.id.slice(3))))
  return Exercise.parse({
    id: `mv-${String(last + 1).padStart(4, '0')}`,
    slug: slugOf(p.language === 'en' ? p.name : other),
    name: both(p.name, other),
    aliases: both(p.aliases, []),
    pattern: like.pattern,
    position: p.position,
    level: p.level,
    goals: p.goals,
    practices: like.practices,
    equipment: p.equipment,
    muscles: [...p.main.map((id) => ({ id, role: 'primary' })), ...p.helping.map((id) => ({ id, role: 'secondary' }))],
    common: false,
    one_sided: p.one_sided,
    measure: p.measure,
    steps: both(ended, ended.map(later)),
    breathing: like.breathing,
    cautions: like.cautions,
    mistakes: like.mistakes.map((m) => ({ id: m.id })),
    easier: [], harder: [],
    animation: null,
    sources: [{ id: 'movepedia', for: ['text', 'metadata'] }],
    evidence: [],
    // A page made after one for people who may be at risk stays hidden like it.
    flags: like.flags.filter((f) => f === 'sensitive'),
    audience: like.audience,
    reviews: [],
    translations: { fr: 'machine' },
  })
}
