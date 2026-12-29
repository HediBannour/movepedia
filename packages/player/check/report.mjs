// Sums up what check/all.ts measured: node packages/player/check/report.mjs [all]
import fs from 'node:fs'
import path from 'node:path'
const dir = path.resolve(import.meta.dirname, '../../../build/check')
const files = fs.readdirSync(dir)
const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8')
const found = new Map(files.filter((f) => /^(fe)?male.*-\d+\.json$/.test(f)).flatMap((f) => JSON.parse(read(f)).map((r) => ({ body: f.replace(/-\d+\.json$/, ''), ...r }))).map((r) => [`${r.body} ${r.id}`, r]))
// Films that were measured again after a correction.
for (const f of files.filter((f) => f.endsWith('-again.jsonl'))) for (const line of read(f).split('\n').filter(Boolean)) { const r = { body: f.replace('-again.jsonl', ''), ...JSON.parse(line) }; found.set(`${r.body} ${r.id}`, r) }
const films = [...found.values()]
const LIMIT = { foot: 1, beside: 2, palm: 1, rest: 1, grip: 1, sink: 1.5 }
const off = (r) => [...Object.keys(LIMIT).filter((k) => r[k] !== null && (k === 'rest' || k === 'sink' ? r[k] : Math.abs(r[k])) > LIMIT[k]), ...(r.under !== null && r.under < -1.5 ? ['under'] : []), ...(r.errors.length ? ['errors'] : [])]
console.log(films.length, 'films;', films.filter((r) => r.errors.length).length, 'with errors')
for (const k of Object.keys(LIMIT)) {
  const v = films.map((r) => r[k]).filter((x) => x !== null).map((x) => (k === 'rest' || k === 'sink' ? x : Math.abs(x))).sort((a, b) => a - b)
  console.log(`${k.padEnd(6)} ${v.length} films, median ${v[v.length >> 1]} cm, worst ${v.at(-1)} cm, over ${LIMIT[k]} cm: ${v.filter((x) => x > LIMIT[k]).length}`)
}
console.log('more than 1.5 cm under the floor:', films.filter((r) => r.under !== null && r.under < -1.5).length)
const ids = new Set(films.map((r) => r.id)), bad = new Set(films.filter((r) => off(r).length).map((r) => r.id))
console.log('movements that touch what they should on every body:', ids.size - bad.size, 'of', ids.size)
if (process.argv[2] === 'all') for (const r of films.filter((r) => off(r).length).sort((a, b) => off(a).join().localeCompare(off(b).join()) || a.id.localeCompare(b.id))) console.log(' ', r.body, r.id, off(r).map((k) => `${k} ${r[k]}`).join(', '), r.errors[0] ?? '')
const deep = films.flatMap((r) => Object.entries(r.wrong).map(([f, y]) => [y, `${r.body} ${r.id} ${f} ${y}`])).sort((a, b) => a[0] - b[0])
console.log('mistakes that go more than 2 cm below the floor:', deep.length)
for (const [y, t] of deep) if (y < -3) console.log(' ', t)
if (process.argv[2] === 'ids') console.log('ids', [...bad].join())
