/** What a reader keeps, and the file that holds all of it. The browser, the export and the server share these rules. */
import { z } from './z'
import { Workout } from './log'
import { Program } from './program'

const slug = z.string().regex(/^[a-z0-9-]{1,80}$/)
export const Collection = z.strictObject({ name: z.string().min(1).max(120), slugs: z.array(slug).max(500) })
export type Collection = z.infer<typeof Collection>
export const Goal = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('week'), sessions: z.int().min(1).max(14) }),
  /** Weight in kilograms, seconds, repetitions or metres. */
  z.strictObject({ type: z.literal('exercise'), slug, what: z.enum(['weight', 'reps', 'seconds', 'meters']), value: z.number().positive().max(1_000_000) }),
])
export type Goal = z.infer<typeof Goal>
export const Settings = z.strictObject({ theme: z.enum(['light', 'dark']).optional(), comfort: z.boolean().optional(), body: z.enum(['male', 'female', 'male-large', 'female-large', 'male-old', 'female-old']).optional(), unit: z.enum(['kg', 'lb']).optional() })
export type Settings = z.infer<typeof Settings>

/** One result of a test of balance, strength or mobility. */
export const Measure = z.strictObject({ test: slug, at: z.iso.date(), value: z.number().nonnegative().max(1000).optional(), left: z.number().nonnegative().max(1000).optional(), right: z.number().nonnegative().max(1000).optional() }).refine((m) => m.value !== undefined || m.left !== undefined || m.right !== undefined)
export type Measure = z.infer<typeof Measure>

const KINDS = { favorite: z.strictObject({ slug }), collection: Collection, program: Program, session: Workout, goal: Goal, measure: Measure, settings: Settings } as const
export type Kind = keyof typeof KINDS
export const KindName = z.enum(Object.keys(KINDS) as [Kind, ...Kind[]])
/** `~` opens the end of the name of a second version, kept when two devices changed the same thing: see `settle` in sync.ts. */
export const Id = z.string().regex(/^[\w:~-]{1,120}$/)

const About = { id: Id, changed: z.number().int().nonnegative() }
export const Doc = z.discriminatedUnion('kind', [
  z.object({ ...About, kind: z.literal('favorite'), data: KINDS.favorite }),
  z.object({ ...About, kind: z.literal('collection'), data: Collection }),
  z.object({ ...About, kind: z.literal('program'), data: Program }),
  z.object({ ...About, kind: z.literal('session'), data: Workout }),
  z.object({ ...About, kind: z.literal('goal'), data: Goal }),
  z.object({ ...About, kind: z.literal('measure'), data: Measure }),
  z.object({ ...About, kind: z.literal('settings'), data: Settings }),
])
export type Doc = z.infer<typeof Doc>

export const MOST = 20_000
const Backup = z.object({ movepedia: z.literal(1), exported: z.string().max(40), docs: z.array(z.unknown()).max(MOST) })

export const backup = (docs: Doc[], now: Date) =>
  JSON.stringify({ movepedia: 1, exported: now.toISOString(), docs: docs.map(({ id, kind, data, changed }) => ({ id, kind, data, changed })) }, null, 1)

/** Reads a backup. One damaged document never costs the others: it is counted and left out. */
export function restore(text: string): { docs: Doc[]; refused: number } | null {
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    return null
  }
  const file = Backup.safeParse(json)
  if (!file.success) return null
  const docs = file.data.docs.flatMap((d) => {
    const doc = Doc.safeParse(d)
    return doc.success ? [doc.data] : []
  })
  return { docs, refused: file.data.docs.length - docs.length }
}

/** Documents of a file that are missing here, or newer than here. */
export function incoming(here: { id: string; changed: number }[], file: Doc[]): Doc[] {
  const known = new Map(here.map((d) => [d.id, d.changed]))
  return file.filter((d) => (known.get(d.id) ?? -1) < d.changed)
}

/** Sessions of another application that are not in the log yet. */
export const unseen = (here: Workout[], found: Workout[]) => {
  const key = (w: Workout) => `${w.at}|${w.name}`
  const known = new Set(here.map(key))
  return found.filter((w) => !known.has(key(w)))
}

/** Days since the last export, or since the first session when nothing was ever exported. */
export function exportDue(first: number | null, last: number | null, now: number, days = 30) {
  if (first === null) return false
  return now - (last ?? first) > days * 86_400_000
}
