/** Writes everything that is published as files: lists for the site, one JSON per exercise, CSV, SQLite and the schema. */
import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { z } from './z'
import { alternatives, entry, speaks } from './catalogue'
import { table } from './lookup'
import { pack } from './pack'
import { bodiesOf, check, load, published, wantedId, type Library } from './files'
import { addLanguages } from './translations'
import { Exercise, LANGUAGES, Published, reviewIn, VERSION, type Language } from './schema'

/** One exercise with all words written out, for people who only want this one file. */
export function resolve(e: Exercise, lib: Library): Published {
  const muscles = new Map(lib.muscles.map((m) => [m.id, m]))
  const gear = new Map(lib.equipment.map((x) => [x.id, x]))
  return Published.parse({
    ...e,
    muscles: e.muscles.map((m) => ({ ...m, name: muscles.get(m.id)!.name })),
    equipment: e.equipment.map((x) => ({ id: x, name: gear.get(x)!.name })),
    breathing: { id: e.breathing, text: lib.guidance.breathing[e.breathing] },
    cautions: e.cautions.map((c) => ({ id: c, text: lib.guidance.cautions[c] })),
    mistakes: e.mistakes.map((m) => ({ ...m, ...lib.mistakes[m.id] })),
    bodies: bodiesOf(e, lib),
  } satisfies Published)
}

const writer = (out: string) => (name: string, value: unknown) => {
  const file = path.join(out, name)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value))
}

/** What the pages of the site and the server load, one file for each language. */
function lists(library: Library, out: string, languages: readonly Language[]) {
  const write = writer(out)
  const owner = new Map(library.muscles.flatMap((m) => m.structures.map((s) => [s, m.id] as const)))
  for (const language of languages) {
    // Names of the parts of the body, for a click on the 3D figure.
    if (language === 'fr') write(`anatomy.${language}.json`, Object.fromEntries(Object.entries(library.anatomy).map(([id, name]) => [id, { name, muscle: owner.get(id) }])))
    else write(`anatomy.${language}.json`, Object.fromEntries(Object.keys(library.anatomy).map((id) => [id, { muscle: owner.get(id) }])))
    const names = (terms: Record<string, Record<Language, string>>) => Object.fromEntries(Object.entries(terms).map(([k, v]) => [k, v[language]]))
    write(`names.${language}.json`, {
      muscles: Object.fromEntries(library.muscles.map((m) => [m.id, m.name[language]])),
      plain: Object.fromEntries(library.muscles.map((m) => [m.id, m.plain[language]])),
      structures: Object.fromEntries(library.muscles.map((m) => [m.id, m.structures])),
      equipment: Object.fromEntries(library.equipment.map((x) => [x.id, x.name[language]])),
      places_of: Object.fromEntries(library.equipment.map((x) => [x.id, x.at])),
      ...Object.fromEntries((['patterns', 'positions', 'levels', 'goals', 'practices', 'places', 'regions'] as const).map((k) => [k, names(library.terms[k])])),
    })
    const list = library.exercises.filter((e) => speaks(e, language)).map((e) => entry(e, language))
    write(`index.${language}.json`, list)
    // The same list for our own pages, lighter to download and to read: see pack.ts.
    write(`list.${language}.json`, pack(list))
    const label = new Map([...library.muscles, ...library.equipment].map((x) => [x.id, x.name[language]]))
    write(`server.${language}.json`, table(list.filter((e) => !e.flags.length && !e.audience.length), (id) => label.get(id) ?? library.terms.patterns[id]?.[language] ?? library.terms.practices[id]?.[language] ?? ''))
    if (language === 'en') write('alternatives.json', Object.fromEntries(list.map((e) => [e.slug, alternatives(e, list).map((a) => a.slug)])))
  }
}

/** Writes the public files of a library into a folder. Hidden pages leave no trace in them. */
export function publish(whole: Library, out: string): number {
  const library = published(whole)
  const write = writer(out)
  const shown = library.exercises
  lists(library, out, LANGUAGES)
  const notice = { version: VERSION, licence: 'CC-BY-4.0', credit: 'Movepedia contributors', sources: '/data/v1/sources.json', notMedicalAdvice: true }

  for (const e of shown) write(`exercises/${e.slug}.json`, { ...notice, exercise: resolve(e, library) })
  write('exercises.json', { ...notice, count: shown.length, exercises: shown.map((e) => resolve(e, library)) })
  write('sources.json', library.sources)
  write('vocabulary.json', { ...notice, muscles: library.muscles, equipment: library.equipment, terms: library.terms, guidance: library.guidance, mistakes: library.mistakes, anatomy: library.anatomy })
  write('guides.json', { ...notice, guides: library.guides })
  write('tests.json', { ...notice, tests: library.tests })
  write('references.json', library.references)
  write('roadmap.json', { ...library.roadmap, wanted: library.wanted.map((w) => ({ id: wantedId(w), ...w })) })
  const shape = (of: z.ZodType, title: string, description: string) => ({ title, description, $comment: `Movepedia open data, version ${VERSION}`, ...z.toJSONSchema(of, { target: 'draft-2020-12', io: 'input' }) })
  write('schema.json', shape(Published, 'Movepedia exercise', 'One exercise as published: the field "exercise" of exercises/<slug>.json, and each item of "exercises" in exercises.json.'))
  write('schema-source.json', shape(Exercise, 'Movepedia exercise, source file', 'One exercise as written in data/exercises/<slug>.yaml: the shape of a contribution.'))

  // Flat tables -------------------------------------------------------------
  const text = (list: string[]) => list.join('; ')
  const flat = (e: Exercise) => ({
    id: e.id,
    slug: e.slug,
    name_en: e.name.en,
    name_fr: e.name.fr,
    pattern: e.pattern,
    position: e.position,
    level: e.level,
    goals: text(e.goals),
    practices: text(e.practices),
    equipment: text(e.equipment),
    primary_muscles: text(e.muscles.filter((m) => m.role === 'primary').map((m) => m.id)),
    secondary_muscles: text(e.muscles.filter((m) => m.role === 'secondary').map((m) => m.id)),
    one_sided: Number(e.one_sided),
    measure: e.measure,
    steps_en: e.steps.en.join(' '),
    steps_fr: e.steps.fr.join(' '),
    review_en: reviewIn(e.reviews, 'en')?.status ?? 'unreviewed',
    review_fr: reviewIn(e.reviews, 'fr')?.status ?? 'unreviewed',
    sources: text(e.sources.map((s) => s.id)),
  })
  const rows = shown.map(flat)
  const columns = Object.keys(rows[0]) as (keyof ReturnType<typeof flat>)[]
  // A leading =, +, - or @ would run as a formula in a spreadsheet.
  const cell = (x: string | number) => { const s = String(x); return /[",\n]|^[=+@-]/.test(s) ? `"${(/^[=+@-]/.test(s) ? "'" : '') + s.replaceAll('"', '""')}"` : s }
  write('exercises.csv', '\ufeff' + [columns.join(','), ...rows.map((r) => columns.map((c) => cell(r[c])).join(','))].join('\r\n') + '\r\n')

  const file = path.join(out, 'movepedia.sqlite')
  fs.rmSync(file, { force: true })
  const db = new DatabaseSync(file)
  db.exec(`
    CREATE TABLE about (key TEXT PRIMARY KEY, value TEXT NOT NULL) STRICT;
    CREATE TABLE exercise (${columns.map((c) => `${c} ${c === 'one_sided' ? 'INTEGER' : 'TEXT'} NOT NULL${c === 'id' ? ' PRIMARY KEY' : c === 'slug' ? ' UNIQUE' : ''}`).join(', ')}) STRICT;
    CREATE TABLE exercise_muscle (exercise TEXT NOT NULL REFERENCES exercise(id), muscle TEXT NOT NULL, role TEXT NOT NULL, PRIMARY KEY (exercise, muscle)) STRICT;
    CREATE TABLE exercise_equipment (exercise TEXT NOT NULL REFERENCES exercise(id), equipment TEXT NOT NULL, PRIMARY KEY (exercise, equipment)) STRICT;
    CREATE TABLE exercise_mistake (exercise TEXT NOT NULL REFERENCES exercise(id), mistake TEXT NOT NULL, PRIMARY KEY (exercise, mistake)) STRICT;
    CREATE TABLE progression (easier TEXT NOT NULL REFERENCES exercise(id), harder TEXT NOT NULL REFERENCES exercise(id), PRIMARY KEY (easier, harder)) STRICT;
    CREATE TABLE term (kind TEXT NOT NULL, id TEXT NOT NULL, en TEXT NOT NULL, fr TEXT NOT NULL, PRIMARY KEY (kind, id)) STRICT;
  `)
  db.exec('BEGIN')
  const insert = (table: string, n: number) => { const s = db.prepare(`INSERT INTO ${table} VALUES (${Array(n).fill('?').join(', ')})`); return (...v: (string | number)[]) => s.run(...v) }
  const about = insert('about', 2)
  for (const [k, v] of Object.entries({ title: 'Movepedia', version: VERSION, licence: 'CC BY 4.0', credit: 'Movepedia contributors' })) about(k, v)
  const [exercise, muscle, equipment, mistake, progression, term] = [insert('exercise', columns.length), insert('exercise_muscle', 3), insert('exercise_equipment', 2), insert('exercise_mistake', 2), insert('progression', 2), insert('term', 4)]
  const ids = new Map(shown.map((e) => [e.slug, e.id]))
  rows.forEach((r) => exercise(...columns.map((c) => r[c])))
  for (const e of shown) {
    e.muscles.forEach((m) => muscle(e.id, m.id, m.role))
    e.equipment.forEach((x) => equipment(e.id, x))
    e.mistakes.forEach((m) => mistake(e.id, m.id))
    e.harder.filter((h) => ids.has(h)).forEach((h) => progression(e.id, ids.get(h)!))
  }
  const named = (kind: string, id: string, t: Record<Language, string>) => term(kind, id, t.en, t.fr)
  library.muscles.forEach((m) => named('muscle', m.id, m.name))
  library.equipment.forEach((x) => named('equipment', x.id, x.name))
  for (const [kind, terms] of Object.entries(library.terms)) for (const [id, t] of Object.entries(terms)) named(kind, id, t)
  for (const [id, m] of Object.entries(library.mistakes)) named('mistake', id, m.label)
  db.exec('COMMIT')
  db.exec('VACUUM')
  db.close()
  return shown.length
}

if (process.argv[1] === import.meta.filename) {
  const root = path.resolve(import.meta.dirname, '../../..')
  const out = path.resolve(process.argv[2] ?? path.join(root, 'build/public/data/v1'))
  const library = load(root)
  const problems = check(library)
  if (problems.length) throw new Error(`The library has problems:\n${problems.join('\n')}`)
  fs.rmSync(out, { recursive: true, force: true })
  console.log(`${publish(library, out)} exercises published to ${path.relative(root, out)}`)
  // The open data stay in English and in French; the site also needs its lists in the languages that translators add.
  const more = addLanguages(library, root).slice(LANGUAGES.length)
  if (more.length) lists(published(library), out, more)
  // For tools/pictures.mjs, outside the public files: hidden pages are drawn too, so that nothing is missing on the day they are shown.
  fs.writeFileSync(path.join(root, 'build/pictures.json'), JSON.stringify(library.exercises.map((e) => entry(e, 'en')).filter((e) => e.animated).map(({ id, slug, primary, secondary }) => ({ id, slug, primary, secondary }))))
}
