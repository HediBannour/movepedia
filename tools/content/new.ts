/**
 * Second filling of data/exercises: the movements written for Movepedia (tools/motion/engine/sets/mv_*.py).
 * Reads the texts of new/, writes only the files that do not exist yet. After that, the YAML files are the source.
 * Needs build/motion/data/catalog.json (tools/motion/make.py --list) and build/ranges.json (packages/player/check/ranges.ts).
 *   tsx tools/content/new.ts
 *   CATALOG=<file> tsx tools/content/new.ts --dry <file>     writes no page: prints the new texts into <file>, to read them before the films are built
 *
 * Three lines per movement in new/*.txt:
 *   @slug|level position pattern goals equipment breathing cautions [uni] [time] [common]|French name|other names|autres noms
 *   steps in English, separated by |
 *   the same number of steps in French
 *
 * A practice (yoga, dance, water...) may also stand among the flags.
 *
 * Movements without animation (new/t-*.txt) also say what the 3D catalog would have told:
 *   @slug|English name|level position pattern goals equipment breathing cautions [flags]|main muscles / helping muscles|mistakes|French name|other names|autres noms
 *
 * Movements close to another one (new/v-*.txt) only say what changes:
 *   @slug|page it comes from|codes that change|French name|other names|autres noms
 *   steps in English: 1=another first step | 1>keeps the first sentence and changes the rest | 1+one more sentence | +2=a step after the second one | -3 leaves the third one out; or all the steps again
 *   the same in French
 * A line `$NAME = English | French`, in that file or in said.txt, gives a sentence that the steps call by $NAME.
 * Codes: L= level, pos= pat= goals= eq= br= ca=, then the flags (+uni, -uni, +time, -time, +common, a practice), and > or < when it is harder or easier than that page.
 *
 * A page that had no animation takes the one of the 3D catalog, with its muscles and mistakes, as soon as there is one.
 */
import fs from 'node:fs'
import path from 'node:path'
import { parse, stringify } from 'yaml'
import { print } from '../../packages/data/src/files'
import { Exercise, type Mistake, type Vocabulary } from '../../packages/data/src/schema'

const root = path.resolve(import.meta.dirname, '../..')
const folder = path.join(root, 'data/exercises')
const cells = (line: string) => line.split('|').map((c) => c.trim())
const fail = (message: string): never => { throw new Error(message) }
/** The lines of a file of new/, with its $NAMES written out: in English on the second line of each movement, in French on the third. */
function read(name: string) {
  const file = (n: string) => fs.readFileSync(path.join(import.meta.dirname, 'new', n), 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#'))
  const lines = file(name)
  const said = new Map([...file('said.txt'), ...lines].filter((l) => l.startsWith('$')).map((l) => [l.slice(1, l.indexOf('=')).trim(), cells(l.slice(l.indexOf('=') + 1))]))
  let at = 0
  return lines.filter((l) => !l.startsWith('$')).map((l) => { at = l.startsWith('@') ? 0 : at + 1; return l.replace(/\$([A-Z0-9]+)/g, (_, k: string) => said.get(k)?.[at - 1] ?? fail(`${name}: $${k}`)) })
}
const json = <T>(file: string): T => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'))
const names = (cell: string) => cell.split(',').map((c) => c.trim()).filter(Boolean)
const spelled = (t: string) => t.toLowerCase().replaceAll('’', "'").replace(/[-–/\s]+/g, ' ').trim()
/** Other names, without those that only change a capital letter or a hyphen. */
const others = (cell: string, name: string) => { const seen = new Set([spelled(name)]); return names(cell).filter((n) => !seen.has(spelled(n)) && seen.add(spelled(n))) }

interface Clip { id: string; set: string; name: string; muscles: { name: string; share: number }[]; mistakes: { id: string; label: string; region: string }[] }
const clips = new Map(json<Clip[]>(process.env.CATALOG ?? 'build/motion/data/catalog.json').map((c) => [c.id, c]))
const dry = process.argv[2] === '--dry' ? process.argv[3] : undefined
const ranges = json<Record<string, { seconds: number; angles: Record<string, [number, number]> }>>('build/ranges.json')

// Mistakes: the vocabulary first, then the corrections that suit these movements better.
const file = path.join(root, 'data/vocabulary/mistakes.yaml')
const mistakes: Record<string, Mistake> = parse(fs.readFileSync(file, 'utf8'))
let added = 0
for (const [id, region, en, fr, fixEn, fixFr] of read('mistakes.txt').filter((l) => l.startsWith('+')).map((l) => cells(l.slice(1)))) {
  if (!(id in mistakes)) { mistakes[id] = { region, label: { en, fr }, fix: { en: fixEn, fr: fixFr } }; added++ }
}
const known = new Map(Object.entries(mistakes).map(([id, m]) => [`${m.label.en}|${m.region}`, id]))
/** `label -> id` everywhere, or `label -> id : slug set:name` for some movements only. The last line that fits wins. */
const special = read('mistakes.txt').filter((l) => !l.startsWith('+')).map((l) => {
  const [label, rest] = l.split('->').map((x) => x.trim())
  const [id, only] = rest.split(' : ').map((x) => x.trim())
  if (!(id in mistakes)) fail(`mistakes.txt: ${id}`)
  return { label, id, only: only?.split(/\s+/) }
})
const mistake = ({ id: slug, set }: Clip, m: Clip['mistakes'][number]) =>
  (special.findLast((s) => s.label === m.label && s.only?.some((o) => o === slug || o === `set:${set}`)) ?? special.findLast((s) => s.label === m.label && !s.only))?.id
  ?? known.get(`${m.label}|${m.region}`) ?? fail(`${slug}: mistake ${m.label} | ${m.region}`)

const LEVEL = { b: 'beginner', i: 'intermediate', a: 'advanced' } as const
const isLevel = (x: string): x is keyof typeof LEVEL => x in LEVEL
const MUSCLE: Record<string, string> = { 'Front Delts': 'front_delts', 'Side Delts': 'side_delts', 'Rear Delts': 'rear_delts', 'Upper Back': 'upper_back', 'Lower Back': 'lower_back', 'Hip Flexors': 'hip_flexors' }

const all = new Map<string, Exercise>()
for (const f of fs.readdirSync(folder)) { const e = Exercise.parse(parse(fs.readFileSync(path.join(folder, f), 'utf8'))); all.set(e.slug, e) }
let last = Math.max(...[...all.values()].map((e) => Number(e.id.slice(3))))
const written = new Set<string>()
const practices = Object.keys((parse(fs.readFileSync(path.join(root, 'data/vocabulary/terms.yaml'), 'utf8')) as Vocabulary).practices)
const NEXT = () => `mv-${String(++last).padStart(4, '0')}`

/** What the 3D catalog knows about a movement: its film, its angles, its muscles and the mistakes that it shows. */
function filmed(slug: string) {
  const clip = clips.get(slug) ?? fail(`${slug}: not built`)
  const film = ranges[slug] ?? (dry ? { seconds: 1, angles: {} } : fail(`${slug}: no angles`))
  const moved = Object.entries(film.angles).filter(([joint, [lo, hi]]) => joint !== 'trunk' && hi - lo >= 15)
  const shown = clip.mistakes.map((m) => ({ id: mistake(clip, m), form: m.id }))
  return {
    muscles: [...clip.muscles].sort((a, b) => b.share - a.share).map((m, n) => ({ id: MUSCLE[m.name] ?? m.name.toLowerCase(), role: n === 0 || m.share >= 0.8 ? 'primary' as const : 'secondary' as const })),
    mistakes: shown.filter((m, n) => shown.findIndex((x) => x.id === m.id) === n),
    animation: { file: slug, seconds: film.seconds, angles: Object.fromEntries(moved), source: 'movepedia' },
    sources: [{ id: 'movepedia', for: ['text' as const, 'motion' as const, 'metadata' as const] }, { id: 'talktofit', for: ['motion' as const] }],
  }
}

/** A movement known by its text only: no animation, no angles, no picture. */
function still(set: string, head: string, en: string, fr: string) {
  const c = cells(head.slice(1))
  if (!head.startsWith('@') || c.length !== 8) fail(`${set}: ${head}`)
  const [slug, name, codes, muscles, wrong, nameFr, otherEn, otherFr] = c
  if (all.has(slug)) return
  const [level, position, pattern, goals, equipment, breathing, cautions, ...flags] = codes.split(/\s+/)
  const [main, helping = ''] = muscles.split('/')
  // The flags may also follow the mistakes.
  const [errors, ...more] = wrong.split(/\s+/)
  flags.push(...more)
  const say = (e: unknown) => fail(`${slug}: ${e instanceof Error ? e.message : String(e)}`)
  try {
    all.set(slug, Exercise.parse({
      id: NEXT(), slug,
      name: { en: name, fr: nameFr },
      aliases: { en: others(otherEn, name), fr: others(otherFr, nameFr) },
      pattern, position,
      level: isLevel(level) ? LEVEL[level] : fail(`level ${level}`),
      goals: goals.split(','),
      practices: flags.filter((f) => practices.includes(f)),
      equipment: equipment.split(','),
      muscles: [...names(main).map((id) => ({ id, role: 'primary' })), ...names(helping).map((id) => ({ id, role: 'secondary' }))],
      common: flags.includes('common'),
      one_sided: flags.includes('uni'),
      measure: flags.includes('time') ? 'time' : 'reps',
      steps: { en: cells(en), fr: cells(fr) },
      breathing,
      cautions: cautions.split(','),
      mistakes: names(errors).map((id) => (id in mistakes ? { id } : fail(`mistake ${id}`))),
      easier: [], harder: [],
      animation: null,
      sources: [{ id: 'movepedia', for: ['text', 'metadata'] }],
      evidence: [], flags: [], audience: [],
      reviews: [],
      translations: { fr: 'machine' },
    }))
  } catch (e) { say(e) }
  written.add(slug)
}

/** A movement that differs from a page by a grip, a stance or a load: the rest of the text is the one of that page. */
function close(set: string, head: string, en: string, fr: string) {
  const c = cells(head.slice(1))
  if (!head.startsWith('@') || c.length !== 6) fail(`${set}: ${head}`)
  const [slug, from, codes, nameFr, otherEn, otherFr] = c
  if (all.has(slug)) return
  const parent = all.get(from) ?? fail(`${slug}: no page ${from}`)
  const next = { ...parent }
  const flags = new Set([...(parent.one_sided ? ['uni'] : []), ...(parent.measure === 'time' ? ['time'] : [])])
  for (const code of codes.split(/\s+/).filter(Boolean)) {
    const [name, value] = code.split('=')
    if (name === 'L') next.level = isLevel(value) ? LEVEL[value] : fail(`${slug}: level ${value}`)
    else if (name === 'pos') next.position = value
    else if (name === 'pat') next.pattern = value
    else if (name === 'goals') next.goals = value.split(',')
    else if (name === 'eq') next.equipment = value.split(',')
    else if (name === 'br') next.breathing = value
    else if (name === 'ca') next.cautions = value.split(',')
    else if (code[0] === '+') flags.add(code.slice(1))
    else if (code[0] === '-') flags.delete(code.slice(1))
    else if (practices.includes(code)) flags.add(code)
    else if (code !== '>' && code !== '<') fail(`${slug}: code ${code}`)
  }
  const harder = codes.split(/\s+/).includes('>')
  const easier = codes.split(/\s+/).includes('<')
  const steps = (old: string[], line: string) => {
    const changes = cells(line).filter(Boolean)
    if (!changes.some((x) => /^\+?\d[=>+]|^-\d$/.test(x))) return changes.length ? changes : old
    const out: string[][] = old.map((s) => [s])
    const before: string[] = []
    for (const x of changes) {
      const [, sign, n, how, text] = /^([+-]?)(\d)(?:([=>+])(.+))?$/.exec(x) ?? fail(`${slug}: ${x}`)
      const at = Number(n) - 1
      if (sign === '+') (at < 0 ? before : out[at] ?? fail(`${slug}: ${x}`)).push(text)
      else if (!out[at]) fail(`${slug}: ${x}`)
      else if (sign === '-') out[at].shift()
      else out[at][0] = how === '=' ? text : how === '+' ? `${out[at][0]} ${text}` : `${/^.*?[.!?](?=\s|$)/.exec(out[at][0])?.[0] ?? fail(`${slug}: ${x}`)} ${text}`
    }
    return [...before, ...out.flat()]
  }
  all.set(slug, Exercise.parse({
    ...next,
    id: NEXT(), slug,
    name: { en: clips.get(slug)?.name ?? fail(`${slug}: not built`), fr: nameFr },
    aliases: { en: others(otherEn, clips.get(slug)!.name), fr: others(otherFr, nameFr) },
    practices: [...new Set([...parent.practices, ...[...flags].filter((f) => practices.includes(f))])],
    common: flags.has('common'),
    one_sided: flags.has('uni'),
    measure: flags.has('time') ? 'time' : parent.measure === 'distance' ? 'distance' : 'reps',
    steps: { en: steps(parent.steps.en, en), fr: steps(parent.steps.fr, fr) },
    easier: harder ? [from] : [],
    harder: easier ? [from] : [],
    ...filmed(slug),
    evidence: [], flags: [], audience: [],
    reviews: [],
    translations: { fr: 'machine' },
  }))
  if (harder && !parent.harder.includes(slug)) { parent.harder.push(slug); written.add(from) }
  if (easier && !parent.easier.includes(slug)) { parent.easier.push(slug); written.add(from) }
  written.add(slug)
}

const before = all.size
for (const set of fs.readdirSync(path.join(import.meta.dirname, 'new')).filter((f) => /^[a-z]-/.test(f)).sort((a, b) => Number(a[0] === 'v') - Number(b[0] === 'v') || a.localeCompare(b))) {
  const lines = read(set)
  if (set.startsWith('t-')) { for (let i = 0; i < lines.length; i += 3) still(set, lines[i], lines[i + 1], lines[i + 2]); continue }
  if (set.startsWith('v-')) { for (let i = 0; i < lines.length; i += 3) close(set, lines[i], lines[i + 1] ?? '', lines[i + 2] ?? ''); continue }
  for (let i = 0; i < lines.length; i += 3) {
    const [slug, codes, fr, otherEn, otherFr] = cells(lines[i].slice(1))
    if (!lines[i].startsWith('@') || cells(lines[i]).length !== 5) fail(`${set}: ${lines[i]}`)
    if (all.has(slug)) continue
    const [level, position, pattern, goals, equipment, breathing, cautions, ...flags] = codes.split(/\s+/)
    const wheelchair = set.includes('wheelchair')
    all.set(slug, Exercise.parse({
      id: NEXT(),
      slug,
      name: { en: clips.get(slug)?.name ?? fail(`${slug}: not built`), fr },
      aliases: { en: others(otherEn, clips.get(slug)!.name), fr: others(otherFr, fr) },
      pattern,
      position,
      level: isLevel(level) ? LEVEL[level] : fail(`${slug}: level ${level}`),
      goals: goals.split(','),
      practices: flags.filter((f) => practices.includes(f)),
      equipment: equipment.split(','),
      common: flags.includes('common'),
      one_sided: flags.includes('uni'),
      measure: flags.includes('time') ? 'time' : 'reps',
      steps: { en: cells(lines[i + 1]), fr: cells(lines[i + 2]) },
      breathing,
      cautions: cautions.split(','),
      easier: [],
      harder: [],
      ...filmed(slug),
      evidence: [],
      flags: wheelchair ? ['sensitive'] : [],
      audience: wheelchair ? ['wheelchair'] : [],
      reviews: [],
      translations: { fr: 'machine' },
    }))
    written.add(slug)
  }
}
const fresh = all.size - before

// Pages that were written before their film was made.
let joined = 0
for (const e of all.values()) {
  if (e.animation || !clips.has(e.slug) || !ranges[e.slug]) continue
  const { muscles, mistakes, animation, sources } = filmed(e.slug)
  Object.assign(e, { muscles, mistakes: [...mistakes, ...e.mistakes.filter((m) => !mistakes.some((x) => x.id === m.id))], animation, sources })
  written.add(e.slug); joined++
}

// From easier to harder, also with the movements that were already there.
for (const chain of read('chains.txt')) {
  const steps = chain.split('>').map((s) => s.trim())
  steps.forEach((s) => all.has(s) || fail(`chains.txt: ${s}`))
  for (let i = 1; i < steps.length; i++) {
    const [a, b] = [all.get(steps[i - 1])!, all.get(steps[i])!]
    if (!a.harder.includes(b.slug)) { a.harder.push(b.slug); written.add(a.slug) }
    if (!b.easier.includes(a.slug)) { b.easier.push(a.slug); written.add(b.slug) }
  }
}
if (dry) {
  const text = [...all.values()].slice(before).map((e) => `@${e.slug} | ${e.name.en} | ${e.name.fr}\n   ${e.level} ${e.position} ${e.pattern} ${e.goals} ${e.equipment} ${e.breathing} ${e.cautions} ${e.practices} ${[e.one_sided && 'uni', e.measure, e.common && 'common'].filter(Boolean).join(' ')} | ${e.muscles.map((m) => m.id)}\n   ${e.aliases.en.join(', ')} | ${e.aliases.fr.join(', ')}\n   ${e.steps.en.join(' | ')}\n   ${e.steps.fr.join(' | ')}\n`)
  fs.writeFileSync(dry, text.join(''))
  const left = [...clips.keys()].filter((slug) => !all.has(slug))
  console.log(fresh, 'exercises read,', left.length, 'movements without a page')
  process.exit()
}
for (const slug of written) {
  const file = path.join(folder, `${slug}.yaml`)
  // The first pages do not say `practices: []`: a page that only gets a link keeps its form.
  const short = fs.existsSync(file) && !fs.readFileSync(file, 'utf8').includes('\npractices:')
  fs.writeFileSync(file, short ? print(all.get(slug)!).replace('practices: []\n', '') : print(all.get(slug)!))
}
if (added) fs.writeFileSync(file, '# Common mistakes, shared by the exercises. `region` is where to look.\n' + stringify(mistakes, { lineWidth: 0 }))
console.log(fresh, 'exercises written,', joined, 'animations joined,', written.size, 'files changed,', added, 'mistakes added')
