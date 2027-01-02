/**
 * Has pages read by people, and keeps an honest record of it. See docs/REVIEW.md.
 *   pnpm review pack launch-1 [--lang fr|en] [--flat]      one page to open and send, that works without a network: build/review/launch-1-fr.html
 *   pnpm review pack push-up bird-dog …                    the same with the pages you name. Without --flat, it also shows them in 3D
 *   pnpm review read answers.json                          what the reader thinks, page by page. Changes nothing
 *   pnpm review read answers.json --write [--agreement "letter of 2027-01-12"]      signs the pages that they approve
 *   pnpm review check launch-1 --by "Claude Opus 5.6"     an AI says that it has read these pages again in every language, compared them with the movement and corrected them. Not a review
 *   pnpm review list                                       who has read what, and what is waiting
 */
import { randomBytes } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { gunzipSync } from 'node:zlib'
import { stringify } from 'yaml'
import { resolve as written } from '../packages/data/src/build'
import { load, print, standing } from '../packages/data/src/files'
import { clear } from '../packages/data/src/proposal'
import { add, Answers, content, doubts, film, fingerprint, machine, refusal } from '../packages/data/src/review'
import { LANGUAGES, reviewIn, type Exercise, type Language } from '../packages/data/src/schema'
import { SETS } from './review/sets'

const root = path.resolve(process.env.MOVEPEDIA ?? path.join(import.meta.dirname, '..'))
const args = process.argv.slice(2)
const option = (name: string) => { const i = args.indexOf(name); return i < 0 ? undefined : args.splice(i, 2)[1] }
const flag = (name: string) => { const i = args.indexOf(name); return i >= 0 && !!args.splice(i, 1) }
const stop = (text: string): never => { console.error(text); process.exit(1) }

const library = load(root)
const bySlug = new Map(library.exercises.map((e) => [e.slug, e]))
const sign = (e: Exercise, languages: readonly Language[]) => { const f = film(root, e); return f === null ? null : fingerprint(e, library, languages, f) }

/** Pages, groups of pages or an audience, by their names. */
function slugsOf(names: string[]) {
  const audience = library.terms.audiences
  const slugs = names.flatMap((n) => SETS[n]?.split(' ') ?? (n in audience ? library.exercises.filter((e) => e.audience.includes(n)).map((e) => e.slug) : [n]))
  if (!slugs.length) stop(`Name pages, or one of: ${[...Object.keys(SETS), ...Object.keys(audience)].join(', ')}`)
  const unknown = slugs.filter((s) => !bySlug.has(s))
  if (unknown.length) stop(`No page is called ${unknown.join(', ')}`)
  return slugs
}

function pack(names: string[], language: Language, flat: boolean, out?: string) {
  const name = names.length === 1 ? names[0]! : 'pages'
  const audience = library.terms.audiences
  const slugs = slugsOf(names)
  const read = (file: string) => fs.readFileSync(path.join(root, file)).toString('base64')
  const files: Record<string, unknown> = {}
  const need = new Set<string>()
  const pages = slugs.map((slug) => {
    const e = bySlug.get(slug)!
    const of = sign(e, [language])
    if (!of) stop(`${slug}: its movement is missing`)
    const { steps, name, breathing, cautions, mistakes, muscles, equipment } = content(e, library, [language])
    const strip = path.join(root, 'data/pictures/strip', `${slug}.webp`)
    const three = !flat && !!e.animation
    if (three) {
      const resolved = written(e, library)
      files[`/data/v1/exercises/${slug}.json`] = { exercise: { slug, name: resolved.name, muscles: resolved.muscles, mistakes: resolved.mistakes, animation: resolved.animation, bodies: ['male', 'female'] } }
      const at = `motions/m/${e.animation!.file}.mvm`
      files[`/${at}`] = read(`data/${at}`)
      for (const piece of pieces(path.join(root, 'data', at))) need.add(piece)
    }
    return {
      slug, of, three, level: library.terms.levels[e.level]![language], audience: e.audience.map((a) => audience[a]![language]),
      strip: fs.existsSync(strip) ? `data:image/webp;base64,${fs.readFileSync(strip).toString('base64')}` : null,
      content: { name: name[language], steps: steps[language], breathing: breathing[language], cautions: cautions.map((c) => c[language]), mistakes: mistakes.map((m, i) => ({ id: e.mistakes[i]!.id, label: m.label[language], fix: m.fix[language], form: m.form })), muscles: muscles.map((m) => ({ role: m.role, name: m.name[language] })), equipment: equipment.map((x) => x[language]) },
    }
  })
  let player = ''
  if (!flat) {
    const script = path.join(import.meta.dirname, '../packages/player/dist/movepedia.js')
    if (!fs.existsSync(script)) stop('Run "pnpm player" first, or add --flat to leave the 3D out')
    player = `<script type="module">${fs.readFileSync(script, 'utf8').replaceAll('</script', '<\\/script')}</script>`
    files['/data/v1/media.json'] = { base: '', structures: Object.fromEntries(library.muscles.map((m) => [m.id, m.structures])) }
    files['/bodies/male.mvb'] = read('data/bodies/male.mvb')
    for (const piece of need) files[`/equipment/${piece}.mvb`] = read(`data/equipment/${piece}.mvb`)
  }
  const id = randomBytes(6).toString('hex')
  const file = path.resolve(out ?? path.join(root, `build/review/${name}-${language}.html`))
  // Each part goes in with a function: a "$" in a text means nothing special.
  const put = (html: string, word: string, value: string) => html.replace(word, () => value)
  let html = fs.readFileSync(path.join(import.meta.dirname, 'review/page.html'), 'utf8')
  html = put(html, 'LANGUAGE', language)
  html = put(html, 'PACK', JSON.stringify({ id, name, language, pages, files }).replaceAll('<', '\\u003c'))
  html = put(html, 'PLAYER', player)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, html)
  console.log(`${file}\n${pages.length} pages, ${(fs.statSync(file).size / 1e6).toFixed(1)} MB. Open it, or send it: it works without a network.`)
}
/** Equipment that a movement needs. */
function pieces(file: string): string[] {
  const raw = gunzipSync(fs.readFileSync(file))
  const h = JSON.parse(raw.toString('utf8', 8, 8 + raw.readUInt32LE(4))) as { stationary?: string; prop?: string; rigid?: string[]; pieces?: [string, ...number[]][] }
  return [h.stationary, h.prop, ...(h.rigid ?? []), ...(h.pieces ?? []).map((p) => p[0])].filter((x) => x !== undefined && x !== null)
}

function readAnswers(file: string, write: boolean, agreement?: string) {
  const parsed = Answers.safeParse(JSON.parse(fs.readFileSync(file, 'utf8')))
  if (!parsed.success) return stop(`This review cannot be used:\n${parsed.error.issues.map((i) => `  ${i.path.join('.')} ${i.message}`).join('\n')}`)
  const { reader, language, on, pages } = parsed.data
  // What somebody else wrote never commands this terminal.
  const show = (...lines: string[]) => console.log(clear(lines.join('\n')))
  if (write && reader.status === 'professional' && !agreement) stop('Say where the written agreement of this professional is kept: --agreement "letter of 2027-01-12"')
  show(`${reader.name}${reader.profession ? `, ${reader.profession}` : ''}, ${on}, ${language}`, ...(reader.interest ? [`Interest declared: ${reader.interest}`] : []), '')
  let signed = 0
  for (const p of pages) {
    const e = bySlug.get(p.slug)
    const now = e ? sign(e, [language]) : null
    const no = refusal(p, now)
    show(`${p.slug}: ${no ?? 'approved'}`)
    if (p.unknown.length) show(`  could not judge: ${p.unknown.join(', ')}`)
    for (const n of p.notes) show(`  ${n.part}: ${n.text}`)
    if (no || !e) continue
    signed++
    if (!write) continue
    const by = { by: reader.name, languages: [language], on, of: now! }
    e.reviews = add(e.reviews, reader.status === 'professional' ? { status: 'professional', ...by, profession: reader.profession!, agreement: agreement! } : { status: 'peer', ...by })
    fs.writeFileSync(path.join(root, 'data/exercises', `${e.slug}.yaml`), print(e))
  }
  console.log(`\n${signed} of ${pages.length} can be signed${write ? ', and now are. Run "pnpm data" and look at the difference. Keep the answers and the agreement out of the public repository.' : '. Nothing was changed: add --write to sign them.'}`)
}

const CHECKS = `# Pages that an AI has read again in every language, compared with the movement and corrected.
# This is not a review: only a person can review a page (docs/REVIEW.md). Written by "pnpm review check".
# "of" is the fingerprint of what was read: as soon as a word or the movement changes, the line no longer counts.
`
/** Says what an AI has done. It never touches the reviews, and never opens a page made for people who may be at risk. */
function check(names: string[], by: string) {
  if (!machine(by)) stop(`"${by}" does not look like a program. A person signs with "pnpm review read answers.json --write"`)
  const slugs = slugsOf(names)
  const barred = slugs.filter((s) => bySlug.get(s)!.audience.length || bySlug.get(s)!.flags.includes('sensitive'))
  if (barred.length) stop(`Only a professional can open ${barred.join(', ')}`)
  const on = new Date().toISOString().slice(0, 10)
  const now = Object.fromEntries(slugs.map((s) => [s, { by, on, of: sign(bySlug.get(s)!, LANGUAGES) ?? stop(`${s}: its movement is missing`) }]))
  const lines = Object.entries({ ...library.checks, ...now }).sort(([a], [b]) => a.localeCompare(b)).map(([s, c]) => `${s}: ${stringify(c, { collectionStyle: 'flow', lineWidth: 0 })}`)
  fs.writeFileSync(path.join(root, 'data/checks.yaml'), CHECKS + lines.join(''))
  console.log(`${slugs.length} pages checked by ${by}, ${lines.length} in data/checks.yaml`)
}

function list() {
  const all = library.exercises
  for (const language of LANGUAGES) {
    const by = (status: string) => all.filter((e) => reviewIn(e.reviews, language)?.status === status).length
    console.log(`${language}: ${by('professional')} approved by a professional, ${by('peer')} read by a person, ${all.length - by('professional') - by('peer')} not reviewed`)
  }
  for (const e of all) for (const text of doubts(e.reviews, (l) => sign(e, l))) console.log(`${e.slug}: ${text}`)
  const stand = standing(library), late = Object.keys(library.checks).filter((s) => !stand.has(s))
  console.log(`${stand.size} checked by an AI${late.length ? `, ${late.length} have changed since and wait for a new check: ${late.join(', ')}` : ''}`)
  const hidden = all.filter((e) => e.flags.includes('sensitive'))
  console.log(`${hidden.length} pages stay hidden until a professional has approved them in ${LANGUAGES.join(' and ')}: ${hidden.map((e) => e.slug).join(', ')}`)
  for (const [name, slugs] of Object.entries(SETS)) console.log(`${name}: ${slugs.split(' ').filter((s) => LANGUAGES.every((l) => reviewIn(bySlug.get(s)!.reviews, l))).length} of ${slugs.split(' ').length} read in every language`)
}

const wanted = option('--lang') ?? 'fr'
const language = LANGUAGES.find((l) => l === wanted) ?? stop(`No page is written in "${wanted}"`)
const out = option('--to')
const agreement = option('--agreement')
const by = option('--by')
const flat = flag('--flat')
const write = flag('--write')
const [command, ...rest] = args
if (command === 'pack') pack(rest, language, flat, out)
else if (command === 'read' && rest[0]) readAnswers(rest[0], write, agreement)
else if (command === 'check' && by) check(rest, by)
else if (command === 'list') list()
else stop(fs.readFileSync(import.meta.filename, 'utf8').split('*/')[0]!.replace(/^[/ ]\*+ ?/gm, ''))
