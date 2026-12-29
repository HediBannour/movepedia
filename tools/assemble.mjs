/** Puts everything that is served as a file into apps/site/public. The 3D files live under a name made from their content, so browsers may keep them for ever. */
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { gunzipSync } from 'node:zlib'
import sharp from 'sharp'

const root = path.resolve(import.meta.dirname, '..')
const data = path.join(root, 'data')
const publicFolder = path.join(root, 'apps/site/public')
const walk = (folder) => fs.readdirSync(folder, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(path.join(folder, f.name)) : [path.join(folder, f.name)]))
/** One picture for social networks per exercise: three moments on the floor line. Drawn once, then kept in build/. */
const share = path.join(root, 'build/share')
fs.mkdirSync(share, { recursive: true })
const strips = path.join(data, 'pictures/strip')
const todo = fs.readdirSync(strips).filter((f) => { const o = path.join(share, f.replace('.webp', '.jpg')); return !fs.existsSync(o) || fs.statSync(o).mtimeMs < fs.statSync(path.join(strips, f)).mtimeMs })
const floor = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="52"><path fill="#ffcb2e" d="M0 0h1200v52H0z"/></svg>')
while (todo.length)
  await Promise.all(todo.splice(0, 8).map(async (f) => {
    const figures = await sharp(path.join(strips, f)).resize(1200, 400).toBuffer()
    await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#d6e7e1' } }).composite([{ input: figures, left: 0, top: 178 }, { input: floor, left: 0, top: 578 }, { input: path.join(root, 'tools/art/mark.png'), left: 40, top: 36 }]).jpeg({ quality: 80 }).toFile(path.join(share, f.replace('.webp', '.jpg')))
  }))

// Movements and pictures of hidden pages stay on this computer.
const built = path.join(root, 'build/public/data')
const { exercises } = JSON.parse(fs.readFileSync(path.join(built, 'v1/exercises.json'), 'utf8'))
const shown = new Set(exercises.flatMap((e) => [e.slug, e.animation?.file]))
const known = (f) => !/\/(motions|small|strip|share)\//.test(f) || shown.has(path.basename(f).replace(/\.\w+$/, ''))
/** Bodies made for pages that do not exist yet. */
const waiting = /bodies\/(male-child|female-pregnant)\.mvb$/

const found = ['motions', 'bodies', 'equipment', 'pictures'].map((d) => path.join(data, d)).filter((d) => fs.existsSync(d)).flatMap(walk).filter((f) => /\.(mvm|mvb|webp|txt)$/.test(f) && known(f) && !waiting.test(f)).sort()
/** What the films hold, sit on or lean on (docs/FORMATS.md). A piece that is missing would leave a page without its film. */
const header = (f) => { const raw = gunzipSync(fs.readFileSync(f)); return JSON.parse(raw.subarray(8, 8 + raw.readUInt32LE(4))) }
const needed = new Set(found.filter((f) => f.endsWith('.mvm')).flatMap((f) => {
  const { prop, stationary, pieces = [], rigid = [] } = header(f)
  return [prop, stationary, ...pieces.map(([piece]) => piece), ...rigid].filter(Boolean).map((piece) => path.join(data, 'equipment', piece + '.mvb'))
}))
const bare = exercises.filter((e) => e.animation).map((e) => e.slug).filter((slug) => !['small', 'strip'].every((d) => fs.existsSync(path.join(data, 'pictures', d, slug + '.webp'))))
if (bare.length) throw new Error('These exercises have a film and no picture for the lists (node tools/pictures.mjs): ' + bare.join(', '))
const missing = [...needed].filter((f) => !fs.existsSync(f))
if (missing.length) throw new Error('A film names equipment that is not there: ' + missing.map((f) => path.basename(f)).join(', '))
// Points are stored as fractions of the size of the piece: one wrong point far away flattens all the others, and the bench disappears.
const absurd = [...needed].filter((f) => !(header(f).size < 10))
if (absurd.length) throw new Error('Equipment larger than ten metres: ' + absurd.map((f) => path.basename(f)).join(', '))
const files = found.filter((f) => !/\/equipment\/.*\.mvb$/.test(f) || needed.has(f))
const hash = createHash('sha256')
for (const f of files) hash.update(path.relative(data, f)).update(createHash('sha256').update(fs.readFileSync(f)).digest())
const name = hash.digest('hex').slice(0, 10)

/** Hard links: nothing is copied twice on this disk. */
const put = (from, to) => {
  fs.mkdirSync(path.dirname(to), { recursive: true })
  fs.rmSync(to, { force: true })
  try { fs.linkSync(from, to) } catch { fs.copyFileSync(from, to) }
}
for (const generated of ['m', 'data', 'player']) fs.rmSync(path.join(publicFolder, generated), { recursive: true, force: true })
for (const f of files) put(f, path.join(publicFolder, 'm', name, path.relative(data, f)))
for (const f of fs.readdirSync(share)) if (known(path.join(share, f))) put(path.join(share, f), path.join(publicFolder, 'm', name, 'pictures/share', f))
for (const f of walk(built)) put(f, path.join(publicFolder, 'data', path.relative(built, f)))
const script = path.join(root, 'packages/player/dist/movepedia.js')
if (fs.existsSync(script)) put(script, path.join(publicFolder, 'player/v1/movepedia.js'))
else console.warn('No player for other sites: run "pnpm player" first')
// What another site needs to show an exercise: where the 3D files are now, and which parts of the body belong to a muscle.
const { structures } = JSON.parse(fs.readFileSync(path.join(built, 'v1/names.en.json'), 'utf8'))
fs.writeFileSync(path.join(publicFolder, 'data/v1/media.json'), JSON.stringify({ base: `/m/${name}`, structures }))
const size = files.reduce((n, f) => n + fs.statSync(f).size, 0)
fs.writeFileSync(path.join(root, 'build/media.json'), JSON.stringify({ base: `/m/${name}`, files: files.length, bytes: size }))
console.log(`${files.length} files, ${(size / 1e6).toFixed(1)} MB, /m/${name}`)
