/**
 * Whether what touches the ground can carry the body: tsx packages/player/check/balance.ts male|female [shard shards | only id,id]
 * all.ts compares our bodies with the plain one, moment by moment. It cannot see that both float, or that a plank stands on the tips of one foot for an instant.
 * Here the whole film counts. The middle of the weight, corrected for the way it speeds up, must lie over the parts that touch something.
 * out      how far beside them it is, in centimetres, for at least a tenth of a second
 * float    how high the lowest part is when nothing touches anything, without a jump: a thing that is thrown up falls back at 9.8 m/s²
 * push     how hard the ground must hold the body sideways, as a share of the weight: a shoe slips over 0.8 or so
 * slide    how far everything that touches the ground travels over it in one go, in centimetres: skates and sliders do, a foot that carries does not
 * Hands that hold a fixed bar, a strap, a cable or a wall carry too, and are not measured: these movements are listed with their equipment, and somebody looks at them.
 */
import fs from 'node:fs'
import path from 'node:path'
import { Box3 } from 'three'
import { JOINTS, Motion } from '../src/files'
import { Body } from '../src/mesh'
import { joints, PARTS, read, root } from '../settle/engine'
import { BROAD, scene } from '../settle/ground'
import { skin } from '../settle/skin'
import { sample } from '../src/pose'

const [sex, shard = '0', shards = '1'] = process.argv.slice(2)
const body = await Body.read(read(`data/bodies/${sex}.mvb`))
const { rest } = body.header
const ours = skin(body, { feet: 4, hands: 8, rest: 11 })
const folder = path.join(root, 'data/motions', sex[0])
const only = shard === 'only' ? shards.split(',') : null
const ids = only ?? fs.readdirSync(folder).map((f) => f.replace('.mvm', '')).filter((_, i) => i % Number(shards) === Number(shard))
const STEP = 2 // frames
const TOUCH = 0.018

/** Share of the weight of each part of the body, and where its middle lies: de Leva 1996. [joint, from, to, share of the way, share of the weight] */
const top = [rest.neck[0], rest.neck[1] + 0.16, rest.neck[2] + 0.03]
const WEIGHT: [string, string, string, number, number][] = [
  ['head', 'neck', 'top', 0.6, 0.069], ['chest', 'waist', 'neck', 0.55, 0.27], ['pelvis', 'hips', 'waist', 0.4, 0.165],
  ...(['L', 'R'] as const).flatMap((k): [string, string, string, number, number][] => [
    ['thigh' + k, 'hip' + k, 'knee' + k, 0.41, 0.142], ['shin' + k, 'knee' + k, 'ankle' + k, 0.44, 0.043], ['foot' + k, 'ankle' + k, 'ankle' + k, 0, 0.014],
    ['upper' + k, 'shoulder' + k, 'elbow' + k, 0.55, 0.027], ['fore0' + k, 'elbow' + k, 'wrist' + k, 0.6, 0.022],
  ]),
]
const total = WEIGHT.reduce((s, w) => s + w[4], 0)
function middle(M: Float64Array) {
  const c = [0, 0, 0]
  for (const [joint, a, b, way, share] of WEIGHT) {
    const o = 12 * JOINTS.indexOf(joint as (typeof JOINTS)[number])
    const [p, q] = [a === 'top' ? top : rest[a], b === 'top' ? top : rest[b]]
    for (let r = 0; r < 3; r++) {
      let x = M[o + 4 * r + 3]
      for (let k = 0; k < 3; k++) x += M[o + 4 * r + k] * (p[k] + (q[k] - p[k]) * way)
      c[r] += (x * share) / total
    }
  }
  return c
}

type Flat = [x: number, z: number]
/** The outline of some points of the floor. */
function outline(all: Flat[]): Flat[] {
  const list = [...all].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const turn = (o: Flat, a: Flat, b: Flat) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const half = (points: Flat[]) => {
    const out: Flat[] = []
    for (const p of points) { while (out.length > 1 && turn(out[out.length - 2], out[out.length - 1], p) <= 0) out.pop(); out.push(p) }
    return out.slice(0, -1)
  }
  return list.length < 3 ? list : [...half(list), ...half(list.reverse())]
}
/** How far a point lies outside an outline. */
function beside([x, z]: Flat, edge: Flat[]) {
  let [inside, near] = [edge.length > 2, Infinity]
  edge.forEach((a, i) => {
    const b = edge[(i + 1) % edge.length]
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]]
    if (dx * (z - a[1]) - dz * (x - a[0]) < 0) inside = false
    const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / Math.max(1e-9, dx * dx + dz * dz)))
    near = Math.min(near, Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz))
  })
  return inside ? 0 : near
}

const out = []
for (const id of ids) {
  const motion = await Motion.read(read(path.join(folder, `${id}.mvm`)))
  const { hand, water } = motion.header
  if (water) continue
  const { stage, ground, held, close } = await scene(motion, body)
  const rows = motion.track('good.q').rows
  const depth = motion.track('depth')
  const live = Boolean(motion.header.rigid?.length)
  stage.pose(0, { good: 1 })
  let floor = ground()
  const moments: { c: number[]; edge: Flat[]; low: number; on: string[]; at: Map<number, [part: number, x: number, z: number]>; gaps: number[] }[] = []
  const count = Math.floor(motion.frames / STEP)
  const seen = new Map<number, (typeof moments)[number]>()
  for (let s = 0; s < count; s++) {
    const row = Math.round(Math.min(1, Math.max(0, depth.data[s * STEP] / 32767)) * (rows - 1))
    const known = seen.get(row)
    if (known && !live) { moments.push(known); continue }
    stage.pose(s * STEP, { good: 1 })
    if (live) floor = ground()
    const M = joints(motion, 'good', row, body.header)
    const touch: Flat[] = []
    const on = new Set<string>()
    const places = new Map<number, [number, number, number]>()
    let low = 9
    const gaps = PARTS.map(() => 9)
    ours.each((x, y, z, part, n) => {
      const gap = y - floor.under(x, y, z, 0.08, BROAD[part])
      if (gap < low) low = gap
      if (gap < gaps[part]) gaps[part] = gap
      if (gap < TOUCH) touch.push([x, z]), on.add(PARTS[part]), places.set(n, [part, x, z])
    })
    // A hand on a dumbbell that stands on the floor stands there too.
    for (const [k, thing] of held) {
      if (new Box3().setFromObject(thing).min.y > TOUCH) continue
      for (const side of k ? [k] : ['L', 'R']) { const o = 12 * JOINTS.indexOf(`grip${side}` as (typeof JOINTS)[number]); touch.push([M[o + 3], M[o + 11]]), on.add('hand' + side), (low = Math.min(low, 0)) }
    }
    const c = middle(M)
    c[1] += sample(motion, s * STEP).up
    const now = { c, edge: outline(touch), low, on: [...on], at: places, gaps }
    seen.set(row, now)
    moments.push(now)
  }
  close()
  // The middle of the weight speeds up and slows down: what carries it then pushes from another place (the point of zero moment).
  const dt = STEP / motion.header.fps
  const at = (i: number) => moments[(i + count) % count].c
  const wide = Math.max(1, Math.round(0.1 / dt))
  const speed = (i: number, k: number) => (at(i + wide)[k] - 2 * at(i)[k] + at(i - wide)[k]) / (wide * dt) ** 2
  const off = moments.map(({ c, edge, low }, i) => {
    const up = speed(i, 1)
    if (!edge.length) return { out: 0, float: up < -5 ? 0 : low, push: 0 }
    if (up < -6) return { out: 0, float: 0, push: 0 }
    const p: Flat = [c[0] - (c[1] * speed(i, 0)) / (9.81 + up), c[2] - (c[1] * speed(i, 2)) / (9.81 + up)]
    return { out: Math.min(beside(p, edge), beside([c[0], c[2]], edge)), float: 0, push: Math.hypot(speed(i, 0), speed(i, 2)) / (9.81 + up) }
  })
  // What does not last is a rounding of the film, not a fall.
  const hold = Math.max(1, Math.round(0.1 / dt))
  const lasting = (k: 'out' | 'float' | 'push') => {
    let [most, when] = [0, 0]
    for (let i = 0; i < count; i++) {
      let least = Infinity
      for (let j = 0; j <= hold; j++) least = Math.min(least, off[(i + j) % count][k])
      if (least > most) [most, when] = [least, i]
    }
    return { cm: Math.round(most * 1000) / 10, at: Math.round((when / count) * 1000) / 1000, on: moments[when].on.join(' ') }
  }
  // The points of a part that touch now and touched a moment ago: how far they went. A foot may brush the floor on its way, or turn on a point of its sole; whatever holds best must not move.
  let slide = { cm: 0, at: 0, part: '' }
  for (let i = 1, far = 0; i < 2 * count; i++) {
    const [now, before] = [moments[i % count].at, moments[(i - 1) % count].at]
    const steps = PARTS.map((): Flat[] => [])
    for (const [n, [part, x, z]] of now) { const old = before.get(n); if (old) steps[part].push([x - old[1], z - old[2]]) }
    let [least, part] = [Infinity, '']
    steps.forEach((s, p) => {
      if (s.length < 3) return
      const step = Math.min(...s.map(([x, z]) => Math.hypot(x, z)))
      if (step < least) [least, part] = [step, PARTS[p]]
    })
    if (least === Infinity || least < 0.002) { far = 0; continue }
    far += least
    if (far * 100 > slide.cm) slide = { cm: Math.round(far * 1000) / 10, at: Math.round(((i % count) / count) * 1000) / 1000, part }
  }
  const push = lasting('push')
  // While nothing carries the weight, the part that should do it hangs a little over the ground.
  const lost = moments.filter((_, i) => off[i].out > 0.03)
  const near = Object.fromEntries(PARTS.map((p, k): [string, number] => [p, lost.length ? Math.round(1000 * lost.map((m) => m.gaps[k]).sort((a, b) => a - b)[lost.length >> 1]) / 10 : 900]).filter(([, g]) => g > 1.8 && g < 16).sort((a, b) => a[1] - b[1]))
  // How high each part is most of the time, up to 16 cm: a knee that kneels or a back that lies is at 0.
  const usual = Object.fromEntries(PARTS.map((p, k): [string, number] => [p, Math.round(1000 * moments.map((m) => m.gaps[k]).sort((a, b) => a - b)[count >> 1]) / 10]).filter(([, g]) => g < 16))
  const r = { id, hand, usual, near, slide, push: { of: push.cm / 100, at: push.at }, out: lasting('out'), float: lasting('float'), share: Math.round((100 * off.filter((o) => o.out > 0.04 || o.float > 0.02).length) / count) }
  out.push(r)
  if (only) {
    console.log(JSON.stringify(r))
    for (let i = 0; i < count; i += Math.max(1, Math.floor(count / 24))) console.log((i / count).toFixed(3), 'middle', at(i).map((x) => (100 * x).toFixed(1)).join(' '), 'out', (100 * off[i].out).toFixed(1), 'float', (100 * off[i].float).toFixed(1), '|', PARTS.map((p, k) => [p, moments[i].gaps[k]] as const).filter(([, g]) => g < 0.12).map(([p, g]) => `${p} ${(100 * g).toFixed(1)}`).join('  '))
  }
}
if (!only) {
  fs.mkdirSync(path.join(root, 'build/check'), { recursive: true })
  fs.writeFileSync(path.join(root, `build/check/balance-${sex}-${shard}.json`), JSON.stringify(out))
  console.log(sex, shard, out.length, 'done')
}
