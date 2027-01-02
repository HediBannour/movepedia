/** What the site, the API and the agents work with: small, and the same everywhere. No Node, no page. */
import { reviewIn, type Exercise, type Language, type Status } from './schema'

export interface Entry {
  id: string
  slug: string
  name: string
  aliases: string[]
  pattern: string
  position: string
  level: Exercise['level']
  goals: string[]
  practices: string[]
  equipment: string[]
  primary: string[]
  secondary: string[]
  common: boolean
  oneSided: boolean
  measure: Exercise['measure']
  /** One repetition, as the animation shows it. */
  seconds: number | null
  cautions: string[]
  easier: string[]
  harder: string[]
  audience: string[]
  flags: Exercise['flags']
  review: Status
  animated: boolean
}

/** Names that differ only by a capital or a hyphen are one name. */
function once(names: string[], taken: string) {
  const plain = (n: string) => n.toLowerCase().replaceAll('-', ' ')
  const seen = new Set([plain(taken)])
  return names.filter((n) => !seen.has(plain(n)) && !!seen.add(plain(n)))
}

/** Small words, which say nothing by themselves. */
const SMALL = new Set('a an the of on in at to for and with un une le la les de des du au aux en et sur avec vers'.split(' '))
/** One thing that is written in two ways. */
const SAME: Record<string, string> = { db: 'dumbbell', bb: 'barbell', kb: 'kettlebell', one: 'single' }
/** "Jump" and "jumping" are one word here, and so are "band" and "banded". */
const root = (w: string) => (SAME[w] ?? w).replace(/s$/, '').replace(/^(\w{2,}?)(\w)\2?(?:ing|ed)$/, '$1$2').replace(/(\w)\1$/, '$1')

/** The other name that most people say, unless the name already says it: "Enroulement du buste" is a crunch, "Développé couché à la barre" needs no help. */
export function knownAs(name: string, aliases: readonly string[]): string | undefined {
  const words = (n: string) => n.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/\b[dl]['’]|['’]s\b/g, ' ').split(/[^a-z0-9]+/).filter((w) => w && !SMALL.has(w)).map(root)
  const [first] = aliases
  if (!first) return undefined
  const has = words(name), more = words(first)
  return more.every((w) => has.includes(w)) || has.join('').includes(more.join('')) || more.join('').includes(has.join('')) ? undefined : first
}

/** A name with the other one next to it, in the brackets that it has already if there are any. */
export const titled = (name: string, other: string | undefined) => (!other ? name : name.endsWith(')') ? `${name.slice(0, -1)}, ${other})` : `${name} (${other})`)

/** English and French have every exercise; another language has those whose words are all translated. */
export const speaks = (e: Exercise, language: Language) => language in e.name

export function entry(e: Exercise, language: Language): Entry {
  return {
    id: e.id,
    slug: e.slug,
    name: e.name[language],
    // A reader may know the name of the other language: "squat", "burpee", "hip thrust".
    aliases: once([...e.aliases[language], ...(language === 'en' ? [] : [e.name.en, ...e.aliases.en])], e.name[language]),
    pattern: e.pattern,
    position: e.position,
    level: e.level,
    goals: e.goals,
    practices: e.practices,
    equipment: e.equipment,
    primary: e.muscles.filter((m) => m.role === 'primary').map((m) => m.id),
    secondary: e.muscles.filter((m) => m.role === 'secondary').map((m) => m.id),
    common: e.common,
    oneSided: e.one_sided,
    measure: e.measure,
    seconds: e.animation?.seconds ?? null,
    cautions: e.cautions,
    easier: e.easier,
    harder: e.harder,
    audience: e.audience,
    flags: e.flags,
    review: reviewIn(e.reviews, language)?.status ?? 'unreviewed',
    animated: !!e.animation,
  }
}

/** Things that everyone has or can do without. */
export const FREE = new Set(['none', 'mat', 'wall', 'chair', 'desk', 'support'])

/** Learnt for themselves or done to rest: neither a programme nor the assistant puts them forward. */
const APART = new Set(['sports', 'dance', 'martial_arts', 'massage', 'breathing'])
/** What a programme or the assistant may choose for someone who did not ask for it by name. */
export const offered = (e: Entry) =>
  e.animated &&
  !e.flags.length &&
  !e.audience.length &&
  !e.practices.some((p) => APART.has(p)) &&
  // Made for a break at work, on the chair of the desk.
  !(e.practices.includes('office') && e.position === 'seated') &&
  !e.cautions.some((c) => c === 'acrobatic' || c === 'gesture') &&
  // Nothing says that there is room to run or to throw, unless the equipment for it is there.
  !(e.cautions.includes('space') && e.equipment.every((x) => FREE.has(x)))

const RANK = { beginner: 0, intermediate: 1, advanced: 2 }
/** What a first page of exercises begins with: the movements that most people know, from several worlds. */
export const FIRST = [
  'bodyweight-squat', 'push-up', 'pull-ups', 'front-plank-on-elbows', 'forward-lunge', 'barbell-deadlift', 'barbell-bench-press', 'glute-bridge',
  'crunches', 'burpee', 'dumbbell-curl', 'barbell-squat', 'dumbbell-single-arm-row', 'dumbbell-lateral-raise', 'jump-rope', 'kettlebell-swing',
  'downward-facing-dog', 'standing-hamstring-stretch', 'parallel-bar-dips', 'lat-pulldown', 'mountain-climber', 'barbell-hip-thrust', 'barbell-overhead-press', 'freestyle-swim',
]
const place = new Map(FIRST.map((slug, i) => [slug, i]))
const placed = (e: Entry) => place.get(e.slug) ?? FIRST.length
/** The order of a list that nobody searched: well-known movements first, then those that can be seen, then the easy ones. */
export const usual = (language: Language) => {
  const { compare } = new Intl.Collator(language)
  return (a: Entry, b: Entry) => placed(a) - placed(b) || +b.common - +a.common || +b.animated - +a.animated || RANK[a.level] - RANK[b.level] || compare(a.name, b.name)
}

const share = (a: string[], b: string[]) => (a.length && b.length ? a.filter((x) => b.includes(x)).length / Math.max(a.length, b.length) : +(a.length === b.length))

/** How well one exercise can stand in for another, 0 to 1. */
export function likeness(a: Entry, b: Entry) {
  return 0.35 * +(a.pattern === b.pattern) + 0.4 * share(a.primary, b.primary) + 0.15 * share([...a.primary, ...a.secondary], [...b.primary, ...b.secondary]) + 0.05 * +(a.position === b.position) + 0.05 * +(a.level === b.level)
}

/** What trains the body, whatever else it does: a pose or a guard can bend the legs like a squat without taking its place. */
const WORK = new Set(['strength', 'muscle', 'endurance', 'power', 'conditioning'])
export const works = (e: Entry) => e.goals.some((g) => WORK.has(g))
/** The things that someone must own or find. */
const gear = (e: Entry) => e.equipment.filter((x) => !FREE.has(x)).sort().join('+')

/**
 * Exercises with the same job. Each one adds other equipment first, so that the list offers a real choice; a pose, a kick or a massage
 * leads to its own kind instead. The easier and harder versions are left out, unless `steps` asks for them: a page shows them on their own.
 */
export function alternatives(of: Entry, all: Entry[], count = 6, steps = false): Entry[] {
  const near = new Set(steps ? [] : [...of.easier, ...of.harder])
  const kin = (e: Entry) => e.practices.some((p) => of.practices.includes(p))
  const apart = of.practices.some((p) => APART.has(p))
  const ranked = all
    .filter((e) => e.slug !== of.slug && !near.has(e.slug) && !e.flags.length && !e.audience.length)
    // A step of dance or a kick can be close to another one, but does not replace an exercise, and the other way round.
    .filter((e) => (apart ? kin(e) : (offered(e) || !offered(of)) && (works(e) || !works(of))))
    .map((e) => ({ e, like: likeness(of, e) }))
    .filter(({ like }) => like >= 0.55)
    .map(({ e, like }) => {
      let score = like + 0.12 * +e.common
      score -= 0.08 * Math.abs(RANK[e.level] - RANK[of.level])
      score -= 0.1 * +(e.measure !== of.measure)
      score -= 0.15 * +(of.goals.includes('muscle') && !e.goals.includes('muscle'))
      score -= 0.1 * +e.practices.some((p) => !of.practices.includes(p)) + 0.2 * +(of.practices.length > 0 && !kin(e))
      return { e, score }
    })
    .sort((a, b) => b.score - a.score || +b.e.animated - +a.e.animated || a.e.id.localeCompare(b.e.id))
  // Someone who changes a programme wants the closest ones first, then something else than the busy machine.
  const chosen = ranked.slice(0, steps ? Math.ceil(count / 2) : 0).map(({ e }) => e)
  const seen = new Set([of, ...chosen].map(gear))
  for (const other of of.practices.length ? [false] : [true, false])
    for (const { e } of ranked) {
      if (chosen.length >= count) break
      if (chosen.includes(e) || (other && seen.has(gear(e)))) continue
      seen.add(gear(e))
      chosen.push(e)
    }
  return chosen
}

export interface Filter {
  muscle?: string[]
  equipment?: string[]
  place?: string
  level?: string[]
  position?: string[]
  goal?: string[]
  pattern?: string[]
  practice?: string[]
  /** Only the movements that can be seen in 3D. */
  animated?: boolean
}

/** Keeps the exercises that fit. Several values of one filter widen it, several filters narrow it. */
export function fits(e: Entry, f: Filter, places: Record<string, string[]>): boolean {
  const any = (wanted: string[] | undefined, own: string[]) => !wanted?.length || own.some((x) => wanted.includes(x))
  return (
    any(f.muscle, e.primary) &&
    any(f.level, [e.level]) &&
    any(f.position, [e.position]) &&
    any(f.goal, e.goals) &&
    any(f.pattern, [e.pattern]) &&
    any(f.practice, e.practices) &&
    (!f.animated || e.animated) &&
    // Equipment that the reader names must be enough for the whole exercise.
    (!f.equipment?.length || (e.equipment.every((x) => f.equipment!.includes(x) || FREE.has(x)) && (f.equipment.includes('none') || e.equipment.some((x) => f.equipment!.includes(x))))) &&
    (!f.place || e.equipment.every((x) => places[x]?.includes(f.place!)))
  )
}
