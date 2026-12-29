/**
 * Looks for joints that go further than a supple person can. It finds turns written the wrong way round.
 *   tsx packages/player/check/limits.ts [--wrong] [id ...]        --wrong also reads the mistakes
 * The limits are wide on purpose: this finds impossible poses, and says nothing about safety.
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
const wrong = process.argv.includes('--wrong')
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'))

/** Name of the joint movement, how far it goes, how far it may go. */
function* measure(flat: boolean): Generator<[string, number, number]> {
  const s = (n: string) => body.figure.segments.get(n)!
  const chest = s('chest').turn.clone().invert()
  const pelvis = s('pelvis').turn.clone().invert()
  // Turn of one part seen from another, as three angles: forward, sideways, around.
  const between = (from: Quaternion, to: Quaternion) => {
    const q = from.clone().multiply(to)
    const up = new Vector3(0, 1, 0).applyQuaternion(q)
    const around = 2 * Math.atan2(q.y, q.w) * DEG
    return { forward: Math.atan2(up.z, up.y) * DEG, side: Math.asin(Math.max(-1, Math.min(1, up.x))) * DEG, around: around > 180 ? around - 360 : around < -180 ? around + 360 : around }
  }
  const spine = between(pelvis, s('chest').turn)
  yield ['spine bends forward', spine.forward, 85]
  yield ['spine bends back', -spine.forward, 65]
  yield ['spine bends sideways', Math.abs(spine.side), 45]
  yield ['spine turns', Math.abs(spine.around), 60]
  const neck = between(chest, s('head').turn)
  yield ['neck bends forward', neck.forward, 65]
  yield ['neck bends back', -neck.forward, 70]
  yield ['neck bends sideways', Math.abs(neck.side), 45]
  yield ['neck turns', Math.abs(neck.around), 80]
  for (const k of ['L', 'R'] as const) {
    const out = k === 'L' ? -1 : 1
    const name = k === 'L' ? 'right' : 'left' // see docs/FORMATS.md
    const from = (a: string, b: string, q: Quaternion) => s(b).place.clone().sub(s(a).place).normalize().applyQuaternion(q)
    const arm = from('upper' + k, 'ulna' + k, chest)
    const behind = Math.asin(-arm.z) * DEG
    yield [`${name} arm behind the chest${arm.y > -0.5 ? ', raised' : ''}`, behind, arm.y > -0.5 ? 45 : 75]
    yield [`${name} arm across the chest`, Math.asin(-arm.x * out) * DEG, 55]
    const thigh = from('thigh' + k, 'shin' + k, pelvis)
    // From the side: above the horizontal the side view would exaggerate the angle, and a leg that points sideways has none.
    const seen = Math.abs(thigh.x) > 0.8 ? 0 : Math.atan2(thigh.z, -thigh.y) * DEG
    const whole = Math.acos(Math.max(-1, Math.min(1, -thigh.y))) * DEG
    yield [`${name} hip bends`, seen < -100 ? whole : Math.min(seen, whole), 165]
    yield [`${name} hip opens back`, seen < -100 ? 0 : -seen, 45]
    yield [`${name} hip opens sideways`, Math.asin(thigh.x * out) * DEG, 75]
    yield [`${name} hip crosses`, Math.asin(-thigh.x * out) * DEG, 45]
    const shin = from('shin' + k, 'foot' + k, s('thigh' + k).turn.clone().invert())
    yield [`${name} knee bends the wrong way`, Math.atan2(shin.z, -shin.y) * DEG * (shin.y < 0 ? 1 : 0), 12]
    yield [`${name} knee bends`, Math.acos(Math.max(-1, Math.min(1, -shin.y))) * DEG, 165]
    const foot = new Vector3(0, 0, 1).applyQuaternion(s('foot' + k).turn)
    const ankle = foot.angleTo(s('shin' + k).place.clone().sub(s('foot' + k).place)) * DEG
    yield [`${name} foot points`, ankle - 90, 75]
    yield [`${name} foot pulls up`, 90 - ankle, 58]
    // A hand under load on the floor bends further than a free one.
    const wrist = s('hand' + k).place
    yield [`${name} wrist bends`, body.figure.hold(k).place.sub(wrist).angleTo(wrist.clone().sub(s('ulna' + k).place)) * DEG, flat ? 140 : 112]
  }
}

let found = 0
for (const file of fs.readdirSync(path.join(root, 'data/motions/m'))) {
  const id = file.replace('.mvm', '')
  if (only.length && !only.includes(id)) continue
  const motion = await Motion.read(read('data/motions/m/' + file))
  for (const form of Object.keys(motion.header.forms)) {
    if (form !== 'good' && (!wrong || motion.header.forms[form] === 'good')) continue
    const over = new Map<string, [angle: number, at: number]>()
    for (let i = 0; i < 24; i++) {
      body.figure.pose(sample(motion, (i / 24) * motion.frames, { [form]: 1 }), motion.header.hand)
      for (const [what, angle, limit] of measure(motion.header.hand === 'palm-flat')) if (angle > limit && angle > (over.get(what)?.[0] ?? 0)) over.set(what, [angle, i / 24])
    }
    if (over.size) {
      found++
      console.log(`${id}${form === 'good' ? '' : ' (' + form + ')'}: ${[...over].map(([w, [a, t]]) => `${w} ${Math.round(a)}° at ${t.toFixed(2)}`).join(', ')}`)
    }
  }
}
console.log(found, 'to look at')
