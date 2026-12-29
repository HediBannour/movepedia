/**
 * What moves in a way no body does: tsx packages/player/check/jumps.ts male|female [shard shards | only id,id]
 *   jump    a joint that is suddenly elsewhere from one picture to the next, in centimetres beyond what its own speed explains
 *   swing   a knee, an elbow or a hand that goes out to the side and comes back at once. Jumping jacks, kicks and circles do it on purpose: look at them
 * Under 1.5 cm nobody sees a jump. The mistakes are looked at for jumps too.
 */
import fs from 'node:fs'
import path from 'node:path'
import { JOINTS, Motion } from '../src/files'
import { Body } from '../src/mesh'
import { joints, read, root } from '../settle/engine'

type Point = [x: number, y: number, z: number]
type Find = [what: string, cm: number, moment: number]

const [sex, a = '0', b = '1'] = process.argv.slice(2)
const body = await Body.read(read(`data/bodies/${sex}.mvb`))
const { rest } = body.header
const folder = path.join(root, 'data/motions', sex[0])
const ids = a === 'only' ? b.split(',') : fs.readdirSync(folder).map((f) => f.replace('.mvm', '')).filter((_, i) => i % Number(b) === Number(a))
const JUMP = 1.5
/** Further than this in 0.7 s, out and back, is a swing. */
const SWING = { knee: 9, elbow: 11, hand: 13 }
const NEAR = 21 // rows, of 1/30 s

const sub = (p: Point, q: Point): Point => [p[0] - q[0], p[1] - q[1], p[2] - q[2]]
const dot = (p: Point, q: Point) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2]
const spot = (name: string) => Array.from((rest as unknown as Record<string, ArrayLike<number>>)[name]) as Point
const at = (M: Float64Array, joint: string, q: Point): Point => {
  const o = 12 * JOINTS.indexOf(joint as (typeof JOINTS)[number])
  return [0, 4, 8].map((r) => M[o + r + 3] + M[o + r] * q[0] + M[o + r + 1] * q[1] + M[o + r + 2] * q[2]) as Point
}
/** Which way the left side of a part looks. */
const across = (M: Float64Array, joint: string) => sub(at(M, joint, [1, 0, 0]), at(M, joint, [0, 0, 0]))

const neck = spot('neck')
const JOINT: [name: string, joint: string, place: Point][] = [
  ['hips', 'pelvis', spot('hips')], ['neck', 'chest', neck], ['top', 'head', [neck[0], neck[1] + 0.16, neck[2] + 0.03]],
  ...(['L', 'R'] as const).flatMap((k): [string, string, Point][] => [
    ['hand' + k, 'grip' + k, [0, 0, 0]], ['elbow' + k, 'fore0' + k, spot('elbow' + k)], ['shoulder' + k, 'upper' + k, spot('shoulder' + k)],
    ['knee' + k, 'shin' + k, spot('knee' + k)], ['ankle' + k, 'foot' + k, spot('ankle' + k)],
  ]),
]

function jumps(all: Float64Array[]): Find[] {
  return JOINT.map(([name, joint, place]): Find => {
    const way = all.map((M) => at(M, joint, place))
    const step = way.slice(1).map((p, i) => sub(p, way[i]))
    let [most, when] = [0, 0]
    for (let i = 1; i < step.length - 1; i++) {
      const [p, q, r] = [step[i - 1], step[i], step[i + 1]]
      const half: Point = [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2, (p[2] + r[2]) / 2]
      // How far this step is from everything between the one before and the one after. A quick movement speeds up over a few pictures, a jump does not.
      const jump = Math.min(...[p, r, half].map((o) => Math.hypot(...sub(q, o)))) - 1.2 * Math.max(Math.hypot(...p), Math.hypot(...r))
      if (jump > most) [most, when] = [jump, i / step.length]
    }
    return [name, 100 * most, when]
  }).filter(([, cm]) => cm >= JUMP).sort((p, q) => q[1] - p[1]).slice(0, 3)
}

/** The highest bump of a line that begins again at its end. */
function bump(line: number[]): [height: number, moment: number] {
  let [most, when] = [0, 0]
  const n = line.length - 1
  for (let i = 0; i < n; i++) {
    let [before, after] = [Infinity, Infinity]
    for (let k = 1; k <= Math.min(NEAR, n >> 1); k++) {
      before = Math.min(before, line[(i - k + n) % n])
      after = Math.min(after, line[(i + k) % n])
    }
    const height = line[i] - Math.max(before, after)
    if (height > most) [most, when] = [height, i / n]
  }
  return [100 * most, when]
}

function swings(all: Float64Array[]): Find[] {
  const out: Find[] = []
  for (const [side, k] of [[-1, 'L'], [1, 'R']] as const) {
    /** How far the middle joint of a limb stands out to the side of the line between its ends. */
    const beside = (from: Point, middle: Point, to: Point, axis: Point) => {
      const line = sub(to, from)
      const t = dot(sub(middle, from), line) / dot(line, line)
      return side * dot(sub(middle, [from[0] + line[0] * t, from[1] + line[1] * t, from[2] + line[2] * t]), axis)
    }
    const hand = (M: Float64Array) => at(M, 'grip' + k, [0, 0, 0])
    const lines = {
      knee: all.map((M) => beside(at(M, 'pelvis', spot('hip' + k)), at(M, 'shin' + k, spot('knee' + k)), at(M, 'foot' + k, spot('ankle' + k)), across(M, 'pelvis'))),
      elbow: all.map((M) => beside(at(M, 'upper' + k, spot('shoulder' + k)), at(M, 'fore0' + k, spot('elbow' + k)), hand(M), across(M, 'chest'))),
      hand: all.map((M) => side * dot(sub(hand(M), at(M, 'chest', neck)), across(M, 'chest'))),
    }
    for (const part of ['knee', 'elbow', 'hand'] as const) {
      const [cm, when] = bump(lines[part])
      if (cm > SWING[part]) out.push([part + k, cm, when])
    }
  }
  return out
}

const say = (list: Find[]) => list.map(([what, cm, when]) => `${what} ${cm.toFixed(1)} at ${when.toFixed(2)}`).join('   ')
for (const id of ids) {
  const motion = await Motion.read(read(path.join(folder, `${id}.mvm`)))
  for (const form of Object.keys(motion.header.forms).filter((f) => motion.has(`${f}.q`))) {
    const all = Array.from({ length: motion.track(`${form}.q`).rows }, (_, r) => joints(motion, form, r, body.header))
    const [jump, swing] = [jumps(all), form === 'good' ? swings(all) : []]
    if (jump.length) console.log(`${id}\t${form}\tjump\t${say(jump)}`)
    if (swing.length) console.log(`${id}\t${form}\tswing\t${say(swing)}`)
  }
}
