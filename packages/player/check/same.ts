/**
 * Finds the mistakes that nobody can see: a form that stays within a few centimetres of the good one from beginning to end.
 *   tsx packages/player/check/same.ts [centimetres] [id,id]
 */
import fs from 'node:fs'
import path from 'node:path'
import { Motion } from '../src/files'
import { Body } from '../src/mesh'
import { sample } from '../src/pose'

const root = path.resolve(import.meta.dirname, '../../..')
const read = (f: string) => { const b = fs.readFileSync(path.join(root, f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer }
const least = +(process.argv[2] ?? 4)
const ids = process.argv[3]?.split(',') ?? fs.readdirSync(path.join(root, 'data/motions/m')).map((f) => f.replace('.mvm', '')).sort()
const body = await Body.read(read('data/bodies/male.mvb'))
const MOMENTS = 24
let found = 0
for (const id of ids) {
  const motion = await Motion.read(read(`data/motions/m/${id}.mvm`))
  const poses = (form: string) => Array.from({ length: MOMENTS }, (_, i) => {
    body.figure.pose(sample(motion, (i / MOMENTS) * motion.frames, { [form]: 1 }), motion.header.hand)
    return body.figure.bones.map((b) => b.place.clone())
  })
  const good = poses('good')
  for (const [form, track] of Object.entries(motion.header.forms)) {
    if (form === 'good' || track === 'good') continue
    const bad = poses(form)
    const most = 100 * Math.max(...bad.map((p, i) => Math.max(...p.map((v, k) => v.distanceTo(good[i][k])))))
    if (most < least) console.log(id.padEnd(46), form.padEnd(10), most.toFixed(1), 'cm'), found++
  }
}
console.log(`${found} mistakes closer than ${least} cm to the good form, in ${ids.length} movements`)
