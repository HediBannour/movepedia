/**
 * Measures the joint angles that each movement goes through, from the animation itself (not from people).
 * tsx check/ranges.ts      writes build/ranges.json: { id: { seconds, angles: { joint: [smallest, largest] } } }, in degrees rounded to 5
 */
import fs from 'node:fs'
import path from 'node:path'
import { Quaternion, Vector3 } from 'three'
import { Motion } from '../src/files'
import { Body } from '../src/mesh'
import { sample } from '../src/pose'

const root = path.resolve(import.meta.dirname, '../../..')
const read = (f: string) => {
  const b = fs.readFileSync(path.join(root, f))
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer
}
const body = await Body.read(read('data/bodies/male.mvb'))
const DEG = 180 / Math.PI
const UP = new Vector3(0, 1, 0)
const FRONT = new Vector3(0, 0, 1)
const turned = (a: Vector3, q: Quaternion) => a.clone().applyQuaternion(q)

const angles = (): Record<string, number>[] => {
  const s = (n: string) => body.figure.segments.get(n)!
  const trunk = turned(UP, s('chest').turn)
  const pelvis = turned(UP, s('pelvis').turn)
  return (['L', 'R'] as const).map((k) => {
    const thigh = s('shin' + k).place.clone().sub(s('thigh' + k).place)
    const shin = s('foot' + k).place.clone().sub(s('shin' + k).place)
    const arm = s('ulna' + k).place.clone().sub(s('upper' + k).place)
    const fore = s('hand' + k).place.clone().sub(s('ulna' + k).place)
    const inPelvis = thigh.clone().applyQuaternion(s('pelvis').turn.clone().invert()).normalize()
    // Forwards or backwards only, seen from the side: what the leg does sideways is `hip_side`. A leg that points sideways has no such angle,
    // and above the horizontal the side view would exaggerate it.
    const whole = thigh.angleTo(pelvis.clone().negate()) * DEG
    const seen = Math.atan2(inPelvis.z, -inPelvis.y) * DEG
    const hip = Math.hypot(inPelvis.y, inPelvis.z) < 0.35 ? NaN : seen < -100 ? whole : Math.sign(seen) * Math.min(Math.abs(seen), whole)
    return {
      knee: thigh.angleTo(shin) * DEG,
      hip,
      hip_side: Math.asin(Math.min(1, Math.abs(inPelvis.x))) * DEG,
      ankle: 90 - turned(FRONT, s('foot' + k).turn).angleTo(shin.clone().negate()) * DEG,
      shoulder: arm.angleTo(trunk.clone().negate()) * DEG,
      elbow: arm.angleTo(fore) * DEG,
      spine: trunk.angleTo(pelvis) * DEG,
      trunk: trunk.angleTo(UP) * DEG,
    }
  })
}

const out: Record<string, { seconds: number; angles: Record<string, [number, number]> }> = {}
for (const file of fs.readdirSync(path.join(root, 'data/motions/m'))) {
  const motion = await Motion.read(read('data/motions/m/' + file))
  const range: Record<string, [number, number]>[] = [{}, {}]
  for (let i = 0; i < 48; i++) {
    body.figure.pose(sample(motion, (i / 48) * motion.frames), motion.header.hand)
    angles().forEach((side, k) => {
      for (const [joint, a] of Object.entries(side)) {
        if (Number.isNaN(a)) continue
        const r = (range[k][joint] ??= [a, a])
        r[0] = Math.min(r[0], a)
        r[1] = Math.max(r[1], a)
      }
    })
  }
  const five = (x: number) => Math.round(x / 5) * 5 + 0
  // The side that moves more.
  const both = Object.keys(range[0]).map((joint): [string, [number, number]] => {
    const [l, r] = [range[0][joint], range[1][joint] ?? range[0][joint]]
    const [lo, hi] = r[1] - r[0] > l[1] - l[0] ? r : l
    return [joint, [five(lo), five(hi)]]
  })
  out[file.replace('.mvm', '')] = { seconds: Math.round((motion.frames / motion.header.fps) * 10) / 10, angles: Object.fromEntries(both) }
}
fs.writeFileSync(path.join(root, 'build/ranges.json'), JSON.stringify(out))
for (const id of ['bodyweight-squat', 'barbell-curl', 'barbell-romanian-deadlift', 'dumbbell-lateral-raise', 'kettlebell-calf-raise', 'supermans', 'front-plank-on-elbows', 'crunches', 'cossack-squat']) console.log(id, JSON.stringify(out[id]))
