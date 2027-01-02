/** The Movepedia data standard, version 1.0. One YAML file per exercise in data/exercises. */
import { z } from './z'

export const VERSION = '1.0.0'

/** Every language that an exercise must have. */
export const LANGUAGES = ['en', 'fr'] as const
export type Language = (typeof LANGUAGES)[number]

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'lower-case words joined by hyphens')
const key = z.string().regex(/^[a-z0-9]+([_-][a-z0-9]+)*$/)
const line = z.string().trim().min(1)

export const Text = z.strictObject({ en: line, fr: line })
export type Text = z.infer<typeof Text>
const Lines = z.strictObject({ en: z.array(line), fr: z.array(line) })

/** Licences under which outside material may enter Movepedia. */
export const LICENCES = ['MIT', 'Apache-2.0', 'BSD-3-Clause', 'BSD-2-Clause', 'CC0-1.0', 'CC-BY-4.0', 'CC-BY-3.0', 'OGL-UK-3.0', 'Unlicense', 'ISC'] as const

const signed = {
  by: line,
  /** The languages in which this person has read the page. */
  languages: z.array(z.enum(LANGUAGES)).min(1),
  on: z.iso.date(),
  /** Fingerprint of what was read (packages/data/src/review.ts). When the page changes, the review no longer holds. */
  of: z.string().regex(/^[0-9a-f]{12}$/),
}
/** One person who has read the whole page. No review is the default, and the page says it. An AI that wrote a text can never review it. */
export const Review = z.discriminatedUnion('status', [
  z.strictObject({ status: z.literal('peer'), ...signed }),
  z.strictObject({
    status: z.literal('professional'),
    ...signed,
    profession: line,
    /** Where the written agreement of the professional is kept. */
    agreement: line,
  }),
])
export type Review = z.infer<typeof Review>
/** The review that counts for the readers of one language: a professional first. */
export const reviewIn = (reviews: readonly Review[], language: Language): Review | undefined => {
  const read = reviews.filter((r) => r.languages.includes(language))
  return read.find((r) => r.status === 'professional') ?? read[0]
}
export type Status = 'unreviewed' | Review['status']

/**
 * Pages that an AI has read again, compared with the movement and corrected: data/checks.yaml, one line for each page.
 * Kept apart from the exercises and their reviews, because an AI can never review: a page that has only this still says that nobody has reviewed it.
 */
export const Checks = z.record(slug, z.strictObject({ by: line, on: signed.on, of: signed.of }))
export type Check = z.infer<typeof Checks>[string]

/** How strong a kind of study is, strongest first. */
export const LEVELS = ['meta-analysis', 'systematic-review', 'trial', 'observational', 'consensus', 'review', 'expert'] as const

export const Evidence = z.strictObject({
  doi: z.string().regex(/^10\.\d{4,9}\/\S+$/),
  authors: line,
  title: line,
  year: z.int().min(1900).max(2100),
  /** What was read before it was cited: only the abstract, or the whole text. */
  read: z.enum(['abstract', 'full']),
  /** The sentence of this page that the source supports. */
  claim: Text,
  /** The words of the source that support it. */
  passage: line,
  level: z.enum(LEVELS),
})
export type Evidence = z.infer<typeof Evidence>

export const Exercise = z.strictObject({
  /** Permanent. Never given to another exercise, even after a removal. */
  id: z.string().regex(/^mv-\d{4,}$/),
  slug,
  name: Text,
  aliases: Lines,
  pattern: key,
  position: key,
  level: z.enum(['beginner', 'intermediate', 'advanced']),
  goals: z.array(key).min(1),
  /** Disciplines that this movement belongs to, such as yoga. Most movements have none. */
  practices: z.array(key).default([]),
  equipment: z.array(key).min(1),
  /** Empty where nothing works: breathing, lying down to rest. For a stretch, the muscles that lengthen. */
  muscles: z.array(z.strictObject({ id: key, role: z.enum(['primary', 'secondary']) })),
  /** One of the movements that most people look for: shown first. */
  common: z.boolean(),
  /** One arm or one leg at a time. */
  one_sided: z.boolean(),
  /** What the exercise is counted in. */
  measure: z.enum(['reps', 'time', 'distance']),
  steps: Lines.refine((s) => s.en.length === s.fr.length && s.en.length >= 3, 'the same three steps or more in every language'),
  breathing: key,
  cautions: z.array(key).min(1),
  mistakes: z.array(z.strictObject({ id: key, /** Form of the animation that shows it. */ form: key.optional() })).min(1),
  /** The next easier and harder exercises of the same kind. */
  easier: z.array(slug),
  harder: z.array(slug),
  animation: z
    .strictObject({
      file: slug,
      /** How long the animation lasts: one repetition, or one round of a movement that never stops. */
      seconds: z.number().positive(),
      /** Angles that the animation goes through, rounded to 5 degrees. Not a norm. */
      angles: z.record(key, z.tuple([z.number(), z.number()])),
      source: key,
    })
    .nullable(),
  sources: z.array(z.strictObject({ id: key, for: z.array(z.enum(['name', 'metadata', 'motion', 'text'])).min(1) })).min(1),
  evidence: z.array(Evidence),
  /** `test`: an assessment. `sensitive`: hidden until a professional has reviewed it. `withdrawn`: hidden since a report of danger or a serious mistake, whoever reviewed it. */
  flags: z.array(z.enum(['test', 'sensitive', 'withdrawn'])),
  /** People for whom this version was made. */
  audience: z.array(key),
  reviews: z.array(Review),
  /** How each translation was made. */
  translations: z.strictObject({ fr: z.enum(['machine', 'reviewed']) }),
})
export type Exercise = z.infer<typeof Exercise>

export const Muscle = z.strictObject({ id: key, name: Text, plain: Text, region: key, structures: z.array(key).min(1), role: Text, daily: Text })
export type Muscle = z.infer<typeof Muscle>

export const Equipment = z.strictObject({ id: key, name: Text, at: z.array(key).min(1), optional: z.boolean().optional() })
export type Equipment = z.infer<typeof Equipment>

const Terms = z.record(key, Text)
export const Vocabulary = z.strictObject({
  patterns: Terms,
  positions: Terms,
  levels: Terms,
  goals: Terms,
  practices: Terms,
  places: Terms,
  regions: Terms,
  audiences: Terms,
  joints: z.record(key, Text.extend({ note: Text })),
})
export type Vocabulary = z.infer<typeof Vocabulary>

export const Guidance = z.strictObject({ breathing: Terms, cautions: Terms })
export type Guidance = z.infer<typeof Guidance>

export const Mistake = z.strictObject({ region: key, label: Text, fix: Text })
export type Mistake = z.infer<typeof Mistake>

export const BODIES = ['female', 'male', 'female-large', 'male-large', 'female-old', 'male-old'] as const
export type BodyName = (typeof BODIES)[number]

/** An exercise as people download it: the same, with every word written out. */
export const Published = Exercise.extend({
  practices: z.array(key),
  muscles: z.array(z.strictObject({ id: key, role: z.enum(['primary', 'secondary']), name: Text })),
  equipment: z.array(z.strictObject({ id: key, name: Text })).min(1),
  breathing: z.strictObject({ id: key, text: Text }),
  cautions: z.array(z.strictObject({ id: key, text: Text })).min(1),
  mistakes: z.array(z.strictObject({ id: key, form: key.optional(), ...Mistake.shape })).min(1),
  /** Bodies that can show this movement in 3D. */
  bodies: z.array(z.enum(BODIES)),
})
export type Published = z.infer<typeof Published>

export const Source = z.strictObject({
  id: key,
  title: line,
  url: z.url(),
  licence: z.enum(LICENCES),
  version: line,
  credit: line,
  used_for: Text,
})
export type Source = z.infer<typeof Source>

/** A publication that guides and tests rely on. */
export const Reference = z.strictObject({
  id: key,
  authors: line,
  title: line,
  journal: line,
  year: z.int().min(1900).max(2100),
  doi: z.string().regex(/^10\.\d{4,9}\/\S+$/).optional(),
  url: z.url().optional(),
  level: z.enum(LEVELS),
  /** What was read before it was cited here. */
  read: z.enum(['abstract', 'full']),
}).refine((r) => r.doi || r.url, 'a DOI or an address')
export type Reference = z.infer<typeof Reference>

/** Which publication supports a sentence, and with which words. */
export const Cite = z.strictObject({ ref: key, passage: line })
export type Cite = z.infer<typeof Cite>
const Said = Text.extend({ by: z.array(Cite).optional() })

export const Guide = z.strictObject({
  slug,
  title: Text,
  /** The answer in two or three sentences. */
  short: Text,
  parts: z.array(z.strictObject({ title: Text, text: z.array(Said).min(1) })).min(2),
  /** Advice from practice. Shown as such: no study is cited for it. */
  practice: z.array(Text).min(1),
  exercises: z.array(slug),
  reviews: z.array(Review),
})
export type Guide = z.infer<typeof Guide>

/** A test that adults can do alone, or that needs a professional. It never gives a diagnosis. */
export const Assessment = z.strictObject({
  id: slug,
  name: Text,
  /** Exercise whose animation shows it. */
  exercise: slug,
  measures: Text,
  alone: z.boolean(),
  need: Text.optional(),
  steps: Lines.refine((s) => s.en.length === s.fr.length, 'the same steps in every language').optional(),
  care: Text.optional(),
  unit: z.enum(['seconds', 'reps', 'cm']).optional(),
  sides: z.boolean().optional(),
  most: z.number().positive().optional(),
  /** Smaller changes than this can come from chance alone. */
  change: Said.extend({ least: z.number().positive() }).optional(),
  protocol: z.array(Cite),
  note: Text.optional(),
}).refine((a) => !a.alone || (a.steps && a.unit && a.change && a.care && a.need && a.most && a.protocol.length > 0), 'a test to do alone needs steps, unit, care, need, most, change and a protocol')
export type Assessment = z.infer<typeof Assessment>

/** An idea that readers can vote for. */
export const Idea = z.strictObject({ id: slug, status: z.enum(['idea', 'planned', 'doing', 'done']), title: Text, text: Text })
export type Idea = z.infer<typeof Idea>
export const Roadmap = z.strictObject({ ideas: z.array(Idea).min(1), changes: z.array(z.strictObject({ date: z.iso.date(), text: Text })) })
export type Roadmap = z.infer<typeof Roadmap>
/** A movement that nobody has written yet. */
export const Wanted = z.strictObject({ family: key, en: line, fr: line })
export type Wanted = z.infer<typeof Wanted>
