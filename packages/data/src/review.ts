/** Who has read a page, and what they read. Runs in Node only. */
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { z } from './z'
import type { Library } from './files'
import { LANGUAGES, type Exercise, type Guide, type Language, type Review } from './schema'

/** What a reader sees of a page in some languages: the part that a review is about. Links, classification and sources are left out. */
export function content(e: Exercise, lib: Library, languages: readonly Language[]) {
  const words = (t: Record<Language, string>) => Object.fromEntries(languages.map((l) => [l, t[l]]))
  const named = new Map([...lib.muscles, ...lib.equipment].map((x) => [x.id, x.name]))
  return {
    name: words(e.name),
    level: e.level,
    position: e.position,
    audience: e.audience,
    steps: Object.fromEntries(languages.map((l) => [l, e.steps[l]])),
    breathing: words(lib.guidance.breathing[e.breathing]!),
    cautions: e.cautions.map((c) => words(lib.guidance.cautions[c]!)),
    mistakes: e.mistakes.map((m) => ({ label: words(lib.mistakes[m.id]!.label), fix: words(lib.mistakes[m.id]!.fix), form: m.form })),
    muscles: e.muscles.map((m) => ({ role: m.role, name: words(named.get(m.id)!) })),
    equipment: e.equipment.map((x) => words(named.get(x)!)),
    angles: e.animation?.angles,
  }
}
/** The movement itself, for both bodies. Null when a file is missing. */
export function film(root: string, e: Exercise): string | null {
  if (!e.animation) return ''
  const hash = createHash('sha256')
  for (const sex of ['m', 'f']) {
    const file = path.join(root, 'data/motions', sex, `${e.animation.file}.mvm`)
    if (!fs.existsSync(file)) return null
    hash.update(fs.readFileSync(file))
  }
  return hash.digest('hex')
}
const short = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 12)
/** Twelve signs that change as soon as a word or the movement changes: a signature is only worth something for what was read. */
export const fingerprint = (e: Exercise, lib: Library, languages: readonly Language[], film: string) => short([content(e, lib, [...languages].sort()), film])
export const fingerprintGuide = (g: Guide, languages: readonly Language[]) => {
  const only = (value: unknown): unknown => (Array.isArray(value) ? value.map(only) : value && typeof value === 'object' ? ('en' in value && 'fr' in value ? Object.fromEntries([...languages].sort().map((l) => [l, (value as Record<string, unknown>)[l]])) : Object.fromEntries(Object.entries(value).map(([k, v]) => [k, only(v)]))) : value)
  return short(only([g.title, g.short, g.parts, g.practice]))
}

/** A program can write and correct; it can never vouch. */
export const machine = (name: string) => /\b(ai|ia|a\.i\.|llm|chat ?gpt|gpt|claude|gemini|copilot|mistral|llama|grok|deepseek|bot|robot)\b/i.test(name)

/** What is wrong with the reviews of a page. */
export function doubts(reviews: readonly Review[], now: (languages: readonly Language[]) => string | null): string[] {
  return reviews.flatMap((r) => [
    ...(machine(r.by) ? [`"${r.by}" looks like a program: only a person can review`] : []),
    ...(new Date(r.on).getTime() > Date.now() + 86_400_000 ? [`reviewed in the future, on ${r.on}`] : []),
    ...(now(r.languages) === r.of ? [] : [`changed since ${r.by} read it on ${r.on}: ask them again, or take their review away`]),
  ])
}

/** What comes back from the page that tools/review.ts makes for a reader. */
export const Answers = z.strictObject({
  format: z.literal('movepedia-review'),
  version: z.literal(1),
  language: z.enum(LANGUAGES),
  on: z.iso.date(),
  reader: z.strictObject({ name: z.string().trim().min(2).max(100), status: z.enum(['peer', 'professional']), profession: z.string().trim().min(2).max(200).optional(), interest: z.string().max(1000).optional(), agreed: z.literal(true) }),
  pages: z.array(z.strictObject({ slug: z.string().regex(/^[a-z0-9-]{1,80}$/), of: z.string().regex(/^[0-9a-f]{12}$/), verdict: z.enum(['approve', 'correct', 'refuse']), unknown: z.array(z.string().max(20)).max(10), notes: z.array(z.strictObject({ part: z.string().max(20), text: z.string().max(4000) })).max(10) })).min(1).max(200),
}).refine((a) => a.reader.status === 'peer' || a.reader.profession, 'a professional without a profession').refine((a) => !machine(a.reader.name), 'only a person can review, never a program')
export type Answers = z.infer<typeof Answers>
/** Why a page cannot be signed. Null when it can. `now` is the fingerprint of the page today, null when the page is gone. */
export const refusal = (page: Answers['pages'][number], now: string | null) =>
  now === null ? 'this page does not exist any more'
  : now !== page.of ? 'the page has changed since: it must be read again'
  : page.verdict === 'correct' ? 'to correct first'
  : page.verdict === 'refuse' ? 'should not be published'
  : page.unknown.length || page.notes.some((n) => n.part !== 'other') ? 'approved, but not in all its parts: ask again'
  : null
/** Adds a signature. The same person who comes back for one language replaces what they signed before. */
export const add = (reviews: readonly Review[], one: Review): Review[] => [...reviews.flatMap((r) => (r.by !== one.by ? [r] : r.languages.some((l) => !one.languages.includes(l)) ? [{ ...r, languages: r.languages.filter((l) => !one.languages.includes(l)) }] : [])), one]
