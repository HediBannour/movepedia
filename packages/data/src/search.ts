/** Search that forgives accents, typing mistakes and other names. Runs in the browser, offline, and on the server. */
import type { Entry } from './catalogue'
import type { Language } from './schema'

const STOP: { [l in Language]?: Set<string> } = {
  en: new Set('a an the with for of on in to and or my your exercise exercises at'.split(' ')),
  fr: new Set('a au aux avec de des du d en et l la le les pour sur un une mon ma mes exercice exercices dans ou'.split(' ')),
}

/** Everyday words, and what the exercises are called. */
const SAME: { [l in Language]?: Record<string, string> } = {
  en: { chinup: 'chin up', abs: 'abdominals', tummy: 'abdominals', stomach: 'abdominals', belly: 'abdominals', butt: 'glutes', booty: 'glutes', buttocks: 'glutes', bum: 'glutes', thigh: 'quadriceps', thighs: 'quadriceps', pecs: 'chest', calf: 'calves', shoulder: 'shoulder', jog: 'run', jogging: 'run', cycling: 'bike', rdl: 'romanian deadlift', ohp: 'overhead press', db: 'dumbbell', bb: 'barbell', kb: 'kettlebell', trx: 'suspension', bw: 'bodyweight', military: 'overhead', twists: 'twist', skipping: 'jump rope', boxing: 'combat', swim: 'swimming', gymnastic: 'gymnastics', aquafit: 'water', aquagym: 'water', aquaerobics: 'water', pool: 'water' },
  fr: { pompes: 'pompe', tractions: 'traction', abdos: 'abdominaux', abdo: 'abdominaux', ventre: 'abdominaux', fesse: 'fessiers', fesses: 'fessiers', fessier: 'fessiers', cuisse: 'quadriceps', cuisses: 'quadriceps', pecs: 'pectoraux', pec: 'pectoraux', poitrine: 'pectoraux', dos: 'dos', mollet: 'mollets', epaule: 'epaule', epaules: 'epaule', jogging: 'course', footing: 'course', courir: 'course', marcher: 'marche', velo: 'velo', altere: 'haltere', alteres: 'haltere', halteres: 'haltere', elastiques: 'elastique', bande: 'elastique', trx: 'sangles', sdt: 'souleve de terre', dc: 'developpe couche', gainage: 'planche', abdominal: 'abdominaux', rowing: 'tirage', curl: 'flexion bras', crunch: 'enroulement', crunchs: 'enroulement', etirements: 'etirement', stretching: 'etirement', nager: 'natation', aquagym: 'eau', aquafitness: 'eau', aquabike: 'eau', piscine: 'eau', massage: 'automassage', boxe: 'combat', gym: 'gymnastique', fentes: 'fente', squats: 'squat', biceps: 'biceps' },
}

const ASCII = /^[\x00-\x7f]*$/
export const plain = (s: string) => (ASCII.test(s) ? s.toLowerCase() : s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/œ/g, 'oe'))
export const words = (s: string) => {
  const p = plain(s)
  return p.split(ASCII.test(p) ? /[^a-z0-9]+/ : /[^\p{L}\p{N}]+/u).filter(Boolean)
}
/** "Squats" and "squat" are one word. */
export const stem = (word: string) => (word.length > 2 && /[^s]s$/.test(word) ? word.slice(0, -1) : word)

/** What a word is worth in the name, the other names, two words written as one, the muscles, and the rest. */
const WORTH = [4, 2.5, 2, 1, 0.8]

/** The letters of a word, one bit for each: a quick way to see that two words are too different. */
const letters = (word: string) => {
  let bits = 0
  for (let i = 0; i < word.length; i++) bits |= 1 << (word.charCodeAt(i) & 31)
  return bits
}
const ones = (n: number) => {
  let count = 0
  for (; n; n &= n - 1) count++
  return count
}
let older = new Uint8Array(64)
let before = new Uint8Array(64)
let now = new Uint8Array(64)
/** The slips of the finger between two words: a letter too many, left out or changed, or two neighbours swapped. More than `most` is not counted. */
function distance(a: string, b: string, most: number) {
  if (Math.abs(a.length - b.length) > most || a.length > 60 || b.length > 60) return most + 1
  for (let j = 0; j <= b.length; j++) before[j] = j
  for (let i = 1; i <= a.length; i++) {
    const letter = a.charCodeAt(i - 1)
    let least = (now[0] = i)
    for (let j = 1; j <= b.length; j++) {
      const other = b.charCodeAt(j - 1)
      let n = Math.min(before[j]! + 1, now[j - 1]! + 1, before[j - 1]! + +(letter !== other))
      if (i > 1 && j > 1 && letter === b.charCodeAt(j - 2) && other === a.charCodeAt(i - 2)) n = Math.min(n, older[j - 2]! + 1)
      now[j] = n
      if (n < least) least = n
    }
    if (least > most) return most + 1
    ;[older, before, now] = [before, now, older]
  }
  return before[b.length]!
}

/** The everyday words changed for those that the exercises use. */
const usual = (typed: string[], language: Language) => typed.flatMap((w) => words(SAME[language]?.[w] ?? w))
export const meant = (query: string, language: Language) => usual(words(query), language)

interface Hit { score: number; words: Set<string> }

/** Made in the reader's browser, small phones included: hence the plain loops. The score is the usual one, BM25+. */
export class Search {
  /** For each word, where it is: exercise x 8 + field, times it is there, and so on. */
  private readonly index = new Map<string, number[]>()
  /** What a written word leads to. `last` is the last field that had it. */
  private readonly written = new Map<string, { term: string; held: number[]; last: number }>()
  /** Every word of the index with its letters. */
  private readonly known: { word: string; letters: number }[] = []
  /** How many different words each field of each exercise has. */
  private readonly sizes: Uint16Array
  private readonly average: number[]
  private readonly exact = new Map<string, number>()
  /** Words in the name. */
  private readonly length: Uint8Array

  /** `label` gives the readable name of a muscle, a piece of equipment or a movement. */
  constructor(private readonly entries: Entry[], private readonly language: Language, label: (kind: 'muscle' | 'equipment' | 'pattern' | 'practice', id: string) => string) {
    this.sizes = new Uint16Array(entries.length * 8)
    this.length = new Uint8Array(entries.length)
    const labels = new Map<string, string[]>()
    const named = (kind: Parameters<typeof label>[0], id: string, place: number) => {
      const key = `${kind} ${id}`
      let known = labels.get(key)
      if (!known) labels.set(key, (known = words(label(kind, id))))
      for (const word of known) this.add(word, place)
    }
    // The name wins over another name, and a common movement over a rare one.
    const exact = [new Map<string, number>(), new Map<string, number>(), new Map<string, number>(), this.exact]
    entries.forEach((e, i) => {
      const place = i * 8
      for (let n = -1; n < e.aliases.length; n++) {
        const parts = words(n < 0 ? e.name : e.aliases[n]!)
        if (n < 0) this.length[i] = parts.length
        let key = ''
        for (let k = 0; k < parts.length; k++) {
          const term = this.add(parts[k]!, place + (n < 0 ? 0 : 1))
          key += k ? ` ${term}` : term
          // "benchpress", "pushup": people leave the space out.
          if (k) this.add(parts[k - 1]! + parts[k]!, place + 2)
        }
        exact[(n < 0 ? 2 : 0) + +e.common]!.set(key, i)
      }
      for (const m of e.primary) named('muscle', m, place + 3)
      named('pattern', e.pattern, place + 4)
      for (const x of e.practices) named('practice', x, place + 4)
      for (const x of e.equipment) named('equipment', x, place + 4)
    })
    for (const names of [exact[2]!, exact[1]!, exact[0]!]) for (const [key, i] of names) if (!this.exact.has(key)) this.exact.set(key, i)
    this.average = WORTH.map((_, f) => entries.reduce((n, _, i) => n + this.sizes[i * 8 + f]!, 0) / Math.max(1, entries.length))
  }

  private leftOut(word: string) {
    return STOP[this.language]?.has(word) || (word.length < 2 && !/\d/.test(word))
  }

  /** Notes that a word is in a field. Answers with the word without its plural. */
  private add(word: string, place: number) {
    let entry = this.written.get(word)
    if (!entry) {
      const term = stem(word)
      let held: number[] = []
      if (!this.leftOut(word)) {
        const known = this.index.get(term)
        if (known) held = known
        else {
          this.index.set(term, held)
          this.known.push({ word: term, letters: letters(term) })
        }
      }
      this.written.set(word, (entry = { term, held, last: -1 }))
    }
    if (entry.last !== place) {
      entry.last = place
      this.sizes[place]!++
    }
    const { held } = entry
    if (held[held.length - 2] === place) held[held.length - 1]!++
    else held.push(place, 1)
    return entry.term
  }

  /** Adds what the exercises that hold `term` are worth to the answer for one word of the question. */
  private count(term: string, weight: number, asked: string, hits: Map<number, Hit>) {
    const held = this.index.get(term)
    if (!held) return
    const found = WORTH.map(() => 0)
    for (let k = 0; k < held.length; k += 2) found[held[k]! & 7]!++
    const rare = found.map((n) => Math.log(1 + (this.entries.length - n + 0.5) / (n + 0.5)))
    for (let k = 0; k < held.length; k += 2) {
      const place = held[k]!
      const [entry, f, times] = [place >> 3, place & 7, held[k + 1]!]
      const score = weight * WORTH[f]! * rare[f]! * (0.5 + (times * 2.2) / (times + 1.2 * (0.3 + (0.7 * this.sizes[place]!) / this.average[f]!)))
      const hit = hits.get(entry)
      if (hit) hit.score += score
      else hits.set(entry, { score, words: new Set([asked]) })
    }
  }

  /** The words of the site that are closest to a word it does not know, the best first. The last word may be unfinished. */
  private near(typed: string, last: boolean): string[] {
    const [term, same] = [stem(typed), SAME[this.language] ?? {}]
    if (typed.length < 3 || /\d/.test(typed) || this.leftOut(typed) || this.index.has(term) || same[typed]) return []
    if (last && this.known.some(({ word }) => word.startsWith(typed))) return []
    const most = typed.length < 8 ? 1 : 2
    const own = letters(term)
    const found: { word: string; wrong: number; start: number; often: number }[] = []
    const judge = (asked: string, word: string, has: number, often: number) => {
      // One change replaces one letter by another: at most two bits.
      let wrong = ones(own ^ has) <= 2 * most ? distance(asked, word, most) : most + 1
      if (last && wrong > most && word.length > typed.length) wrong = distance(typed, word.slice(0, typed.length), most) + 0.5
      if (wrong > most + 0.5) return
      let start = 0
      while (start < typed.length && typed[start] === word[start]) start++
      found.push({ word, wrong, start, often })
    }
    for (const { word, letters } of this.known) judge(term, word, letters, this.index.get(word)!.length)
    for (const word of Object.keys(same)) judge(typed, word, letters(word), 1)
    return found.sort((a, b) => a.wrong - b.wrong || b.start - a.start || b.often - a.often).map((f) => f.word)
  }

  /** What was meant: "sqaut" is "squat". Among the words that are close, one that makes a name wins. */
  private mend(typed: string[]): string[] {
    const right = [...typed]
    typed.forEach((word, i) => {
      const near = this.near(word, i === typed.length - 1)
      const name = near.find((w) => this.exact.has(right.map((x, k) => stem(k === i ? w : x)).join(' ')))
      right[i] = name ?? near[0] ?? word
    })
    return right
  }

  /** The exercises for a list of words: those that fit all of them, or any of them. The last word may be unfinished. */
  private ask(terms: string[], every: boolean): Map<number, Hit> {
    const answers = terms.map((term, i) => {
      const hits = new Map<number, Hit>()
      this.count(term, 1, term, hits)
      if (i === terms.length - 1)
        for (const { word } of this.known) {
          const rest = word.length - term.length
          if (rest > 0 && word.startsWith(term)) this.count(word, (0.6 * word.length) / (word.length + 0.3 * rest), term, hits)
        }
      return hits
    })
    return answers.reduce((all, hits) => {
      if (every) for (const entry of all.keys()) if (!hits.has(entry)) all.delete(entry)
      for (const [entry, hit] of hits) {
        const known = all.get(entry)
        if (known) {
          known.score += hit.score
          for (const w of hit.words) known.words.add(w)
        } else if (!every) all.set(entry, hit)
      }
      return all
    }, answers.shift() ?? new Map<number, Hit>())
  }

  /** Slugs, best first. */
  find(query: string, limit = 50): string[] {
    // A word that exists is taken as it is: "natation" must not bring "rotation".
    const typed = this.mend(words(query))
    const wide = usual(typed, this.language)
    if (!wide.length) return []
    // The first letters of a word may look like one that does not count: "s" for "squat", "in" for "incline".
    const heavy = wide.filter((w) => !this.leftOut(w))
    const terms = (heavy.length ? heavy : wide.slice(-1)).map(stem)
    const strict = this.ask(terms, true)
    const loose = strict.size < 5 ? this.ask(terms, false) : new Map<number, Hit>()
    const top = this.exact.get(typed.map(stem).join(' '))
    const count = new Set(wide).size
    // Among exercises that match equally, the common ones and the plainest names come first.
    const score = new Map<number, number>()
    for (const [entry, hit] of [...strict, ...loose]) {
      if (score.has(entry)) continue
      score.set(entry, (hit.score * hit.words.size * (hit.words.size / count) * (this.entries[entry]!.common ? 1.6 : 1)) / (1 + 0.04 * this.length[entry]!))
    }
    if (top !== undefined) score.set(top, Infinity)
    return [...score].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([entry]) => this.entries[entry]!.slug)
  }
}
