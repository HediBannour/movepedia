/** Feet, hands and hips of a film at every stored pose. usage: tsx feet.ts male|female id [moments] */
import { Vector3 } from 'three'
import { Motion } from '../src/files'
import { Body } from '../src/mesh'
import { joints, PARTS, points, read, rig } from '../settle/engine'
import { Foot } from '../settle/foot'
import { scene } from '../settle/ground'
import { skin } from '../settle/skin'
import { sample } from '../src/pose'
const [sex, id, n = '18'] = process.argv.slice(2)
const body = await Body.read(read(`data/bodies/${sex}.mvb`)), ours = skin(body), cm = (x: number) => (Math.round(x * 1000) / 10).toFixed(1).padStart(6)
const motion = await Motion.read(read(`data/motions/${sex[0]}/${id}.mvm`)), { stage, ground } = await scene(motion, body), { hand, free } = motion.header, plain = rig(hand, sex)
const SIDES = ['footL', 'footR'].map((x) => PARTS.indexOf(x as (typeof PARTS)[number]))
const sole = (of: number[], rest: (k: number) => [number, number]) => ({ foot: new Foot(of.map(rest)), at: new Map(of.map((k, i) => [k, i])), now: new Float64Array(3 * of.length) })
const A = SIDES.map((p) => sole([...ours.part.keys()].filter((k) => ours.part[k] === p), (k) => [ours.rest[3 * k + 1], ours.rest[3 * k + 2]])), B = SIDES.map((p) => sole([...plain.part.keys()].filter((k) => plain.part[k] === p), (k) => [plain.foot[2 * k], plain.foot[2 * k + 1]]))
const rows = motion.track('good.q').rows, depth = motion.track('depth')
console.log(id, sex, 'rows', rows, 'frames', motion.frames, 'free', free, 'hand', hand)
for (let s = 0; s < +n; s++) {
  const frame = Math.round(((s + 0.5) / +n) * motion.frames) % motion.frames, row = Math.round(Math.min(1, Math.max(0, depth.data[frame] / 32767)) * (rows - 1))
  const at = depth.data.reduce((best, d, i) => (Math.abs(d / 32767 - row / (rows - 1)) < Math.abs(depth.data[best] / 32767 - row / (rows - 1)) ? i : best), frame)
  stage.pose(at, { good: 1 }); const floor = ground(), M = joints(motion, 'good', row, body.header)
  const fill = (soles: typeof A, call: (f: (x: number, y: number, z: number, part: number, n: number) => void) => void) => { call((x, y, z, part, k) => { const i = SIDES.indexOf(part); if (i >= 0) soles[i].now.set([x, y, z], 3 * soles[i].at.get(k)!) }); return soles.map(({ foot, now }) => foot.on(now, floor)) }
  const mine = fill(A, (f) => ours.each(f)), theirs = fill(B, (f) => points(plain, M, f)), m = sample(motion, at)
  const grips = /grip|over/.test(hand) ? (['L', 'R'] as const).map((k) => { const o = 12 * [10, 18][k === 'L' ? 0 : 1]; const h = body.figure.hold(k).place; return `${cm(h.distanceTo(new Vector3(M[o + 3], M[o + 7] + (free ? m.up : 0), M[o + 11])))}` }).join('/') : ''
  console.log(`${(s / +n).toFixed(2)} row ${String(row).padStart(3)}`, 'up', cm(m.up), mine.map((o, i) => `${'LR'[i]} theirs ${cm(theirs[i].gap)} on ${cm(theirs[i].front)}${cm(theirs[i].back)}  ours ${cm(o.gap)} on ${cm(o.front)}${cm(o.back)}  .l ${m.feet[i].map(cm).join('')}`).join(' | '), grips && 'grip ' + grips)
}
