/** What settle.ts measures, row by row, in centimetres: hips, correction, and per part the plain body / ours. tsx packages/player/check/rows.ts male|female id [form] [every] */
import { Motion, LENGTH, TURN, type Track } from '../src/files'
import { Body } from '../src/mesh'
import { sample } from '../src/pose'
import { joints, looksDown, PARTS, points, read, rig } from '../settle/engine'
import { BROAD, scene } from '../settle/ground'
import { skin } from '../settle/skin'

const [sex, id, form = 'good', every = '2'] = process.argv.slice(2)
const body = await Body.read(read(`data/bodies/${sex}.mvb`))
const ours = skin(body)
const motion = await Motion.read(read(`data/motions/${sex[0]}/${id}.mvm`))
const key = motion.header.forms[form]
const { rows } = motion.track(key + '.q')
const film = Object.create(motion) as Motion
const steps: Track = { rows, columns: 1, data: Int16Array.from({ length: rows }, (_, r) => Math.round(r / (rows - 1) / TURN)) }
Object.assign(film, { has: (k: string) => motion.has(k), track: (k: string) => (k === 'depth' ? steps : motion.track(k)) })
const { stage, ground } = await scene(film, body)
const plain = rig(motion.header.hand, sex)
const cm = (x: number) => (x > 5 ? '-' : (x * 100).toFixed(1))
for (let r = 0; r < rows; r += Number(every)) {
  stage.pose(r, { [form]: 1 })
  const floor = ground()
  const M = joints(motion, key, r, body.header)
  const { up } = sample(film, r, { [form]: 1 })
  const [a, b] = [new Float64Array(PARTS.length).fill(9), new Float64Array(PARTS.length).fill(9)]
  let lowest = 9
  const measure = (low: Float64Array, down: ReturnType<typeof looksDown>) => (x: number, y: number, z: number, part: number) => {
    const gap = y - floor.under(x, y, z, undefined, BROAD[part])
    if (gap < low[part] && (part > 11 || down(x, y, z, part))) low[part] = gap
  }
  points(plain, M, measure(a, looksDown(M, body.header)))
  const mine = measure(b, looksDown(M, body.header, up))
  ours.each((x, y, z, part) => (y < lowest && (lowest = y), mine(x, y, z, part)))
  console.log(String(r).padStart(3), 'hips', cm(motion.track(key + '.p').data[3 * r + 1] * LENGTH), 'up', cm(up), 'lowest', cm(lowest), PARTS.map((p, i) => `${p} ${cm(a[i])}/${cm(b[i])}`).join(' '))
}
