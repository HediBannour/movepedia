/**
 * Do the left and the right side go through one another? Two hands on one handle, crossed forearms, a foot behind a calf.
 *   tsx packages/player/check/apart.ts <body> [centimetres=2] [id,id]      one line of JSON per movement: [id, what, depth, moment], in centimetres
 * Limbs are measured as rods with round ends, a little thinner than they are: what is printed is well inside. Clasped fingers are meant to be.
 */
import fs from 'node:fs'
import path from 'node:path'
import * as THREE from 'three'
import { Motion } from '../src/files'
import { Body } from '../src/mesh'
import { sample } from '../src/pose'
import { read, root } from '../settle/engine'

const [name = 'male', least = '2', ids] = process.argv.slice(2)
const body = await Body.read(read(`data/bodies/${name}.mvb`))
const folder = path.join(root, 'data/motions', name[0])
const MOMENTS = 24
const { bones } = body.figure
const place = (n: string) => bones[body.header.bones.findIndex((b) => b.name === n)]?.place
/** Name, from, to, thickness at both ends in metres. */
const rods = (s: string) => {
  const list: [string, string, string, number, number][] = [['forearm', `forearm_${s}`, `hand_${s}`, 0.036, 0.024], ['shin', `shin_${s}`, `foot_${s}`, 0.044, 0.03], ['foot', `foot_${s}`, `toes_${s}`, 0.032, 0.026]]
  for (const f of ['index', 'middle', 'ring', 'little', 'thumb']) list.push(['hand', `hand_${s}`, `${f}_01_${s}`, 0.011, 0.01], ['hand', `${f}_01_${s}`, `${f}_02_${s}`, 0.009, 0.008], ['hand', `${f}_02_${s}`, `${f}_03_${s}`, 0.008, 0.007])
  return list.map(([what, a, b, r, q]) => ({ what, a: place(a), b: place(b), r, q })).filter((x) => x.a && x.b)
}
const [left, right] = [rods('l'), rods('r')]
if (left.length < 18 || left.length !== right.length) throw new Error('The skeleton has other names for its hands')
const d1 = new THREE.Vector3(), d2 = new THREE.Vector3(), r = new THREE.Vector3(), p = new THREE.Vector3(), q = new THREE.Vector3()
type Rod = (typeof left)[number]
/** How far one rod is inside the other, in metres. Negative: they are apart. */
function depth(x: Rod, y: Rod) {
  d1.subVectors(x.b, x.a); d2.subVectors(y.b, y.a); r.subVectors(x.a, y.a)
  const a = d1.dot(d1), e = d2.dot(d2), f = d2.dot(r), c = d1.dot(r), b = d1.dot(d2), below = a * e - b * b
  const unit = (v: number) => Math.min(1, Math.max(0, v))
  let s = below > 1e-12 ? unit((b * f - c * e) / below) : 0
  let t = (b * s + f) / e
  if (t < 0) { t = 0; s = unit(-c / a) } else if (t > 1) { t = 1; s = unit((b - c) / a) }
  p.copy(x.a).addScaledVector(d1, s); q.copy(y.a).addScaledVector(d2, t)
  return x.r + (x.q - x.r) * s + y.r + (y.q - y.r) * t - p.distanceTo(q)
}
for (const id of ids ? ids.split(',') : fs.readdirSync(folder).map((f) => f.replace('.mvm', '')).sort()) {
  const motion = await Motion.read(read(path.join(folder, `${id}.mvm`)))
  const worst = new Map<string, [number, number]>()
  for (let i = 0; i < MOMENTS; i++) {
    body.figure.pose(sample(motion, (i / MOMENTS) * motion.frames), motion.header.hand)
    const fingers = { n: 0, deep: 0 }
    for (const x of left) for (const y of right) {
      const d = depth(x, y)
      if (x.what === 'hand' && y.what === 'hand') { if (d > 0.004) { fingers.n++; fingers.deep = Math.max(fingers.deep, d) } continue }
      const key = [x.what, y.what].sort().join('-')
      if (d > (worst.get(key)?.[0] ?? 0)) worst.set(key, [d, i / MOMENTS])
    }
    // Fingers that lie on one another touch at one or two places; hands that go through one another cross at many.
    if (fingers.n > (worst.get('hand-hand')?.[0] ?? 0) * 100) worst.set('hand-hand', [fingers.n / 100, i / MOMENTS])
  }
  for (const [what, [d, at]] of worst) if (d * 100 >= (what === 'hand-hand' ? 6 : +least)) console.log(JSON.stringify([id, what, +(d * 100).toFixed(1), +at.toFixed(2)]))
}
