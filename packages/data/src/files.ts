/** Reads the YAML files of Movepedia and checks them. Runs in Node only. */
import fs from 'node:fs'
import path from 'node:path'
import { Document, isCollection, isMap, parse, visit } from 'yaml'
import { z } from './z'
import { TO_TRANSLATE } from './proposal'
import { doubts, film, fingerprint, fingerprintGuide } from './review'
import { Assessment, BODIES, Checks, Equipment, Exercise, Guidance, Guide, LANGUAGES, Mistake, Muscle, Reference, reviewIn, Roadmap, Source, Vocabulary, Wanted, type BodyName, type Check, type Cite } from './schema'

export interface Library {
  exercises: Exercise[]
  muscles: Muscle[]
  equipment: Equipment[]
  terms: Vocabulary
  guidance: Guidance
  mistakes: Record<string, Mistake>
  sources: Source[]
  anatomy: Record<string, string>
  references: Reference[]
  guides: Guide[]
  tests: Assessment[]
  roadmap: Roadmap
  wanted: Wanted[]
  /** For each body of another shape, the movements that it cannot show: an arm would go through it (measured by packages/player/check/shapes.ts). */
  shapes: Record<string, { not: string[] }>
  /** Pages that an AI says it has checked. Those that have changed since no longer count: see `standing`. */
  checks: Record<string, Check>
  /** For the pages that somebody has reviewed or an AI has checked: a fingerprint of the movement that they saw. */
  films: Map<string, string | null>
}

/** One YAML file, with short lists on one line so that a change reads well in a pull request. */
export function print(exercise: Exercise) {
  // "off" and "no" are words here, but false for the programs that read YAML 1.1: they get quotes.
  const doc = new Document(exercise, { compat: 'yaml-1.1' })
  visit(doc, {
    Collection(_, node, parents) {
      const depth = parents.length
      if (depth > 3 && isCollection(node) && node.items.every((i) => !isCollection(isMap(node) ? (i as { value: unknown }).value : i))) {
        const long = JSON.stringify(node.toJSON()).length > 150
        if (!long) node.flow = true
      } else if (depth === 3 && isCollection(node) && !JSON.stringify(node.toJSON()).includes('. ')) {
        const flat = node.items.every((i) => !isCollection(isMap(node) ? (i as { value: unknown }).value : i))
        if (flat) node.flow = true
      }
    },
  })
  return doc.toString({ lineWidth: 0, flowCollectionPadding: false })
}

function read<T>(file: string, schema: z.ZodType<T>): T {
  const result = schema.safeParse(parse(fs.readFileSync(file, 'utf8')))
  if (!result.success) throw new Error(`${path.basename(file)}\n${z.prettifyError(result.error)}`)
  return result.data
}

/** Reads everything. Throws on the first file that does not follow the standard. */
export function load(root: string): Library {
  const at = (name: string) => path.join(root, 'data/vocabulary', name)
  const folder = path.join(root, 'data/exercises')
  const exercises = fs
    .readdirSync(folder)
    .filter((f) => f.endsWith('.yaml'))
    .map((f) => {
      const e = read(path.join(folder, f), Exercise)
      if (f !== `${e.slug}.yaml`) throw new Error(`${f}: the file name must be the slug (${e.slug})`)
      return e
    })
    .sort((a, b) => a.id.localeCompare(b.id))
  // A copy of the library may live without this file, or with nothing but its first lines.
  const file = path.join(root, 'data/checks.yaml')
  const checks = (fs.existsSync(file) && read(file, Checks.nullable())) || {}
  return {
    exercises,
    checks,
    films: new Map(exercises.filter((e) => e.reviews.length || e.slug in checks).map((e) => [e.slug, film(root, e)])),
    muscles: read(at('muscles.yaml'), z.array(Muscle)),
    equipment: read(at('equipment.yaml'), z.array(Equipment)),
    terms: read(at('terms.yaml'), Vocabulary),
    guidance: read(at('guidance.yaml'), Guidance),
    mistakes: read(at('mistakes.yaml'), z.record(z.string(), Mistake)),
    sources: read(at('sources.yaml'), z.array(Source)),
    anatomy: read(at('anatomy.yaml'), z.record(z.string(), z.string().min(1))),
    references: read(path.join(root, 'data/references.yaml'), z.array(Reference)),
    guides: fs.readdirSync(path.join(root, 'data/guides')).sort().map((f) => {
      const g = read(path.join(root, 'data/guides', f), Guide)
      if (f !== `${g.slug}.yaml`) throw new Error(`${f}: the file name must be the slug (${g.slug})`)
      return g
    }),
    tests: read(path.join(root, 'data/tests.yaml'), z.array(Assessment)),
    roadmap: read(path.join(root, 'data/roadmap.yaml'), Roadmap),
    wanted: read(path.join(root, 'data/wanted.yaml'), z.array(Wanted)),
    shapes: read(path.join(root, 'data/bodies/shapes.json'), z.record(z.string(), z.strictObject({ not: z.array(z.string()) }))),
  }
}

/** The checks by an AI that still stand: every word and the movement are those that it read. A page that has changed since is as if nobody had looked at it. Give it the library as `load` returns it: `published` curls the apostrophes, and no page is then the one that was read. */
export const standing = (library: Library): Map<string, Check> => new Map(library.exercises.flatMap((e) => {
  const check = library.checks[e.slug], seen = library.films.get(e.slug)
  return check && seen != null && check.of === fingerprint(e, library, LANGUAGES, seen) ? [[e.slug, check] as const] : []
}))

/** The bodies that a reader may choose. The body of a child and the body of a pregnant woman wait for pages reviewed by a professional. */
export const bodiesOf = (e: Exercise, library: Library): BodyName[] =>
  e.animation ? BODIES.filter((b) => !b.includes('-') || (library.shapes[b] && !library.shapes[b].not.includes(e.animation!.file))) : []

/** Mistakes that say the same thing, each in the words of its own kind of movement: a page shows only one of them. */
export const ALIKE = [
  'hips-sag hips-drop',
  'hips-bend body-bends-at-the-hips shape-is-lost',
  'hips-stop-too-low hips-stay-too-low',
  'hips-are-too-high hips-rise-above-the-shoulders',
  'hips-rotate hips-turn-as-well hips-turn-with-the-leg hips-turn-with-the-row body-turns',
  'hips-lift-to-help hips-lift-off-the-floor hips-come-off-the-bench hip-lifts-to-help',
  'knees-cave-in knee-caves-in knee-turns-in',
  'knees-bend knees-do-not-straighten back-leg-stays-bent standing-leg-stays-bent stretched-leg-stays-bent lifted-leg-bends leg-does-not-straighten front-knee-bends',
  'heel-comes-off-the-floor heels-come-off-the-floor heels-leave-the-wedge standing-heel-lifts front-heel-lifts',
  'back-rounds back-loses-its-length back-rounds-in-the-pull upper-back-slouches folding-over-yourself chest-sinks-to-the-floor',
  'lower-back-arches lower-back-arches-too-much ribs-lift-and-the-back-arches leaning-back-at-the-top',
  'lower-back-arches lower-back-lifts-off-the-floor lower-back-lifts-off-the-bench',
  'back-stays-flat back-stays-straight back-moves-in-one-piece',
  'chest-falls-forward torso-leans-forward torso-leans-too-far-forward torso-tips-over-the-front-leg body-leans-forward-to-help',
  'leaning-back leaning-back-at-the-top leaning-back-to-help leaning-back-to-pull leaning-far-back torso-leans-back body-falls-back',
  'body-tips-to-one-side body-tilts-with-the-weight body-leans-to-the-side',
  'chest-leaves-the-pad chest-swings-up',
  'trunk-gives-way-to-the-pull torso-turns-as-well',
  'shoulders-sink shoulders-sink-to-the-ears shoulders-creep-up-to-the-ears',
  'shoulders-roll-forward shoulders-round-forward',
  'arms-do-not-straighten arms-stop-short arms-do-not-lock-out arm-does-not-straighten arm-stops-short',
  'arms-stop-above-the-floor arm-stops-above-the-floor',
  'elbow-drops elbows-drop elbows-fall-in-the-rack elbows-sink elbow-drops-below-the-shoulder upper-arms-drop',
  'elbows-flare-out elbow-flares-out elbows-spread-apart elbow-opens-to-the-side',
  'elbows-bend elbow-bends elbows-bend-too-much elbow-bends-too-much',
  'elbows-bend-into-a-press elbow-bends-into-a-press',
  'elbows-stop-too-early elbow-stops-too-early',
  'elbows-drift-forward elbow-drifts-forward upper-arms-move',
  'wrists-bend-back wrist-bends-back',
  'hands-stop-too-high hand-stops-too-high',
  'arms-pull-too-early swinging-the-weight-with-the-arms',
  'head-pushes-forward head-pokes-forward head-drops-forward',
  'head-is-thrown-back head-falls-back head-drops-back head-hangs-back neck-folds-back',
  'head-lifts-out-of-the-water head-lifts-too-high-to-breathe head-lifts-on-the-back head-lifts-on-the-side head-lifts-in-the-glide',
  'looking-at-the-feet eyes-go-to-the-floor',
  'body-swings body-swings-to-help using-momentum body-does-not-stay-still',
  'legs-kick-to-help legs-swing-to-help',
  'leg-lifts-only-a-little leg-stops-halfway legs-lift-only-a-little',
  'chin-stays-below-the-bar chin-stays-below-the-rings chin-stays-below-the-hands',
  'chin-reaches-for-the-bar chin-reaches-for-the-rings',
  'arms-go-too-high arm-goes-too-high arm-goes-past-the-vertical',
  'arms-go-too-low arm-goes-too-low',
  'body-leans-away trunk-lifts-to-help',
  'body-sinks-in-the-water chin-sinks-into-the-water',
  'steps-are-too-long steps-are-too-big',
  'hip-drops-to-the-side standing-hip-pushes-out',
  'going-up-too-far leaning-too-far-back',
  'going-up-too-far lifting-too-high',
  'catching-with-stiff-legs landing-on-stiff-legs',
  'rushing-the-reps dropping-instead-of-lowering',
  'dropping-down dropping-instead-of-lowering dropping-onto-the-box dropping-onto-the-floor lowering-too-fast',
  'hips-start-too-low squatting-instead-of-hinging',
  'pressing-too-hard forcing-until-it-hurts',
  'hands-drop-from-the-face guard-hand-drops',
  'rushing-the-reps rushing-the-steps rolling-too-fast speed-without-control going-in-too-fast steps-too-quick moving-ahead-of-the-breath rolling-down-too-fast stages-run-together swing-is-forced lowering-too-fast',
].map((x) => x.split(' '))

/** Everything that a schema cannot see. An empty list means that the library is sound. */
export function check(library: Library): string[] {
  const { exercises, terms, guidance, mistakes } = library
  const problems: string[] = []
  const say = (slug: string, message: string) => problems.push(`${slug}: ${message}`)
  const ids = new Set(library.muscles.map((m) => m.id))
  const gear = new Set(library.equipment.map((e) => e.id))
  const sources = new Set(library.sources.map((s) => s.id))
  const bySlug = new Map(exercises.map((e) => [e.slug, e]))

  const once = (what: string, value: (e: Exercise) => string) => {
    const seen = new Map<string, string>()
    for (const e of exercises) {
      const v = value(e).toLowerCase()
      if (seen.has(v)) say(e.slug, `${what} "${v}" is already used by ${seen.get(v)}`)
      seen.set(v, e.slug)
    }
  }
  once('id', (e) => e.id)
  once('English name', (e) => e.name.en)
  once('French name', (e) => e.name.fr)

  const known = (slug: string, what: string, list: string[], has: (x: string) => boolean) => {
    for (const x of list) if (!has(x)) say(slug, `unknown ${what} "${x}"`)
    if (new Set(list).size !== list.length) say(slug, `${what} given twice`)
  }
  for (const e of exercises) {
    if (JSON.stringify(e).includes(TO_TRANSLATE)) say(e.slug, 'a draft: something still has to be translated')
    known(e.slug, 'pattern', [e.pattern], (x) => x in terms.patterns)
    known(e.slug, 'position', [e.position], (x) => x in terms.positions)
    known(e.slug, 'goal', e.goals, (x) => x in terms.goals)
    known(e.slug, 'equipment', e.equipment, (x) => gear.has(x))
    known(e.slug, 'muscle', e.muscles.map((m) => m.id), (x) => ids.has(x))
    known(e.slug, 'breathing', [e.breathing], (x) => x in guidance.breathing)
    known(e.slug, 'caution', e.cautions, (x) => x in guidance.cautions)
    known(e.slug, 'mistake', e.mistakes.map((m) => m.id), (x) => x in mistakes)
    for (const same of ALIKE) {
      const both = same.filter((x) => e.mistakes.some((m) => m.id === x))
      if (both.length > 1) say(e.slug, `the same mistake in other words: ${both.join(', ')}`)
    }
    known(e.slug, 'practice', e.practices, (x) => x in terms.practices)
    known(e.slug, 'audience', e.audience, (x) => x in terms.audiences)
    known(e.slug, 'source', e.sources.map((s) => s.id), (x) => sources.has(x))
    known(e.slug, 'joint', Object.keys(e.animation?.angles ?? {}), (x) => x in terms.joints)
    if (e.equipment.includes('none') && e.equipment.length > 1) say(e.slug, '"none" together with other equipment')
    if (!e.muscles.some((m) => m.role === 'primary') && (e.muscles.length || !e.practices.includes('breathing'))) say(e.slug, 'no primary muscle')
    for (const [name, back] of [['easier', 'harder'], ['harder', 'easier']] as const) {
      known(e.slug, name, e[name], (x) => bySlug.has(x))
      for (const x of e[name]) if (bySlug.has(x) && !bySlug.get(x)![back].includes(e.slug)) say(e.slug, `${name} ${x}, but ${x} does not name it back`)
    }
    for (const text of doubts(e.reviews, (l) => (library.films.get(e.slug) == null ? null : fingerprint(e, library, l, library.films.get(e.slug)!)))) say(e.slug, text)
    // People who may be at risk only see what a named professional has approved.
    if (e.audience.length && !e.flags.includes('sensitive')) say(e.slug, 'made for a sensitive audience but not flagged "sensitive"')
    for (const language of ['en', 'fr'] as const) {
      for (const s of e.steps[language]) {
        if (!/[.!?]$/.test(s)) say(e.slug, `a ${language} step does not end with a full stop: "${s}"`)
        if (/[{}~|]| {2}/.test(s)) say(e.slug, `leftover sign in a ${language} step: "${s}"`)
      }
    }
  }

  for (const slug of Object.keys(library.checks)) {
    const e = bySlug.get(slug)
    if (!e) say('checks.yaml', `unknown exercise "${slug}"`)
    else if (e.audience.length || e.flags.includes('sensitive')) say(slug, 'made for people who may be at risk: only a professional can open it, never the check of an AI')
  }

  // Guides and tests: a number needs a publication, and a publication needs its words.
  const refs = new Set(library.references.map((r) => r.id))
  if (refs.size !== library.references.length) say('references.yaml', 'an id is given twice')
  const used = new Set<string>()
  const cited = (slug: string, by: z.infer<typeof Cite>[]) => {
    for (const c of by) {
      used.add(c.ref)
      if (!refs.has(c.ref)) say(slug, `unknown publication "${c.ref}"`)
    }
  }
  for (const g of library.guides) {
    for (const text of doubts(g.reviews, (l) => fingerprintGuide(g, l))) say(g.slug, text)
    for (const p of g.parts) for (const t of p.text) {
      cited(g.slug, t.by ?? [])
      if (!t.by?.length && /\d/.test(t.en + t.fr)) say(g.slug, `a number without a publication: "${t.en}"`)
    }
    for (const t of [g.short, ...g.practice]) if (/\d/.test(t.en + t.fr)) say(g.slug, `a number outside the cited text: "${t.en}"`)
    known(g.slug, 'exercise', g.exercises, (x) => bySlug.has(x))
  }
  for (const t of library.tests) {
    known(t.id, 'exercise', [t.exercise], (x) => bySlug.has(x))
    cited(t.id, [...t.protocol, ...(t.change?.by ?? [])])
    if (t.alone && !t.change?.by?.length) say(t.id, 'no publication for the smallest change')
  }
  for (const r of refs) if (!used.has(r)) say('references.yaml', `"${r}" is never cited`)

  // The list of missing movements shrinks when a page is written.
  const names = new Set(exercises.map((e) => e.name.en.toLowerCase()))
  const wanted = library.wanted.map(wantedId)
  if (new Set(wanted).size !== wanted.length) say('wanted.yaml', 'a movement is given twice')
  for (const w of library.wanted) {
    known('wanted.yaml', 'pattern', [w.family], (x) => x in terms.patterns)
    if (names.has(w.en.toLowerCase())) say('wanted.yaml', `"${w.en}" has a page now`)
  }
  if (new Set(library.roadmap.ideas.map((i) => i.id)).size !== library.roadmap.ideas.length) say('roadmap.yaml', 'an id is given twice')

  // "Harder" must never lead back to where it started.
  const state = new Map<string, 'open' | 'done'>()
  const walk = (slug: string, trail: string[]): void => {
    if (state.get(slug) === 'done') return
    if (state.get(slug) === 'open') return void say(slug, `goes round in circles: ${[...trail, slug].join(' > ')}`)
    state.set(slug, 'open')
    for (const next of bySlug.get(slug)?.harder ?? []) walk(next, [...trail, slug])
    state.set(slug, 'done')
  }
  for (const e of exercises) walk(e.slug, [])

  const rank = { beginner: 0, intermediate: 1, advanced: 2 }
  for (const e of exercises) for (const h of e.harder) {
    const other = bySlug.get(h)
    if (other && rank[other.level] < rank[e.level]) say(e.slug, `${e.level}, but its harder version ${h} is ${other.level}`)
  }
  return problems
}

/** Sensitive pages stay hidden until a professional has reviewed them in every language; withdrawn ones until the flag goes away. */
export const visible = (e: Exercise) => !e.flags.includes('withdrawn') && (!e.flags.includes('sensitive') || LANGUAGES.every((l) => reviewIn(e.reviews, l)?.status === 'professional'))

/** Straight apostrophes are easy to type in the files; readers get the curved ones. */
export const curl = (s: string) => s.replace(/([\p{L}\p{N}])'(?=[\p{L}\p{N}])/gu, '$1\u2019')
/** The same for every text given in all languages. Titles and quotations of studies stay as they were printed. */
function curled<T>(x: T, text = false): T {
  if (typeof x === 'string') return (text ? curl(x) : x) as T
  if (Array.isArray(x)) return x.map((y) => curled(y as unknown, text)) as T
  if (typeof x !== 'object' || x === null || x instanceof Map) return x
  const translated = text || LANGUAGES.every((l) => l in x)
  return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, curled(v as unknown, translated)])) as T
}

/** The library without its hidden pages, and without any mention of them. Everything public is made from this. */
export function published(raw: Library): Library {
  const library = curled(raw)
  const exercises = library.exercises.filter(visible)
  const shown = new Set(exercises.map((e) => e.slug))
  const only = (slugs: string[]) => slugs.filter((s) => shown.has(s))
  return {
    ...library,
    exercises: exercises.map((e) => ({ ...e, easier: only(e.easier), harder: only(e.harder) })),
    guides: library.guides.map((g) => ({ ...g, exercises: only(g.exercises) })),
    tests: library.tests.filter((t) => shown.has(t.exercise)),
  }
}

export const wantedId = (w: Wanted) => `wanted-${w.en.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`
