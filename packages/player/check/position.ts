/**
 * Compares the position written in each sheet with the animation: which way the trunk points, how high the hips are,
 * what is on the floor. It only finds sheets worth a look.   tsx packages/player/check/position.ts [id ...]
 */
import fs from 'node:fs'
import path from 'node:path'
import { Vector3 } from 'three'
import { load } from '../../data/src/files'
import { Motion } from '../src/files'
import { Body } from '../src/mesh'
import { sample } from '../src/pose'

const root = path.resolve(import.meta.dirname, '../../..')
const read = (f: string) => {
  const b = fs.readFileSync(path.join(root, f))
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer
}
const body = await Body.read(read('data/bodies/male.mvb'))
const only = process.argv.slice(2)
const at = (n: string) => body.figure.segments.get(n)!

/** What the animation looks like at one moment. */
function look(): string[] {
  const up = new Vector3(0, 1, 0).applyQuaternion(at('chest').turn).y
  const front = new Vector3(0, 0, 1).applyQuaternion(at('chest').turn).y
  const hips = at('pelvis').place.y
  const knees = Math.min(at('shinL').place.y, at('shinR').place.y)
  const feet = Math.min(at('footL').place.y, at('footR').place.y)
  const hands = Math.min(at('handL').place.y, at('handR').place.y)
  const thigh = Math.max(...(['L', 'R'] as const).map((k) => at('pelvis').place.y - at('shin' + k).place.y))
  if (Math.abs(up) < 0.55) {
    if (front > 0.6) return ['supine', 'support']
    if (front < -0.45) return knees < 0.16 && hips > 0.3 ? ['quadruped', 'kneeling', 'plank', 'prone'] : hands < 0.2 ? ['plank', 'prone', 'standing', 'quadruped', 'support'] : hips > 0.6 ? ['standing', 'prone', 'plank'] : ['prone', 'plank']
    return ['side', 'support', 'plank', 'supine']
  }
  if (up < 0) return ['support', 'standing', 'supine', 'plank', 'hanging']
  if (feet > 0.3 && hands > 1.6) return ['hanging']
  if (knees < 0.16 && thigh > 0.25) return ['kneeling', 'seated', 'quadruped', 'standing']
  if (thigh > 0.25) return ['standing', 'hanging', 'support', 'kneeling']
  return hips < 0.75 ? ['seated', 'standing', 'supine', 'kneeling', 'support'] : ['standing', 'seated', 'hanging', 'support']
}

let found = 0
for (const e of load(root).exercises) {
  if (!e.animation || (only.length && !only.includes(e.slug))) continue
  const motion = await Motion.read(read(`data/motions/m/${e.animation.file}.mvm`))
  const seen = new Map<string, number>()
  let fits = 0
  for (let i = 0; i < 12; i++) {
    body.figure.pose(sample(motion, (i / 12) * motion.frames), motion.header.hand)
    const is = look()
    if (is.includes(e.position)) fits++
    seen.set(is[0], (seen.get(is[0]) ?? 0) + 1)
  }
  const first = [...seen].sort((a, b) => b[1] - a[1])
  // A lying or a seated person is not "standing", even if the list of possible names is wide.
  const plain = ['standing', 'seated', 'kneeling', 'supine', 'prone', 'side', 'hanging'].includes(e.position)
  if (fits < 6 || (plain && first[0][0] !== e.position && !seen.has(e.position))) {
    found++
    console.log(`${e.slug}: ${e.position} in the sheet, looks ${first.map(([k, n]) => `${k} ${n}/12`).join(', ')}`)
  }
}
console.log(found, 'to look at')
