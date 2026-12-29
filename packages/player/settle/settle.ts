/**
 * Puts our bodies on what the plain body of the movements rests on. They have other feet, thinner palms, less flesh under them:
 * without this step they would float over a bench or sink into the floor by one or two centimetres.
 *   tsx packages/player/settle/settle.ts [id ...] [--shard n/of]      completes the films of data/motions; it may be done again
 * Adds to every form
 *   .l    for each foot: height above what is under it, height of that thing under the ball, and under the heel;
 *         then for each flat hand: height above the thing under it, and height of that thing
 *   .up   by how much the hips must move so that knees, seat, back or forearms touch the same things (left out when they need not)
 *   .tip  for a body that lies down: by how much the trunk tips on its shoulders so that both ends rest, how far the head turns to rest too,
 *         and how far each hand goes along with what it lies on; see lie.ts
 * and in the header `free` when what the hands hold goes with the body, `hooked` when the feet are under rollers, and the moments to show, see moments.ts.
 */
import fs from 'node:fs'
import path from 'node:path'
import { gzipSync } from 'node:zlib'
import { Line3, Mesh, Vector3, type Object3D } from 'three'
import { JOINTS, LENGTH, Motion, TURN, type Track } from '../src/files'
import { Body } from '../src/mesh'
import { DOWN } from './down'
import { sample, type Moment, type Skeleton } from '../src/pose'
import { ends, knees, skull } from './ends'
import { joints, looksDown, PARTS, points, read, rig, root } from './engine'
import { Foot } from './foot'
import { BROAD, scene } from './ground'
import { headAbove, lie, type Rest } from './lie'
import { moments } from './moments'
import { skin } from './skin'

/** What sinks by more is a mistake in the text of the movement: it is only reported. */
const MOST = 0.07
const LEAST = -0.04
/** A part of down.ts rests while the plain body holds it less than this above the ground. What it lacks is given back while it rises by so much. */
const [HANGS, RISE] = [0.075, 0.1]
/** Skin that goes this deep into the floor does not show. */
const SOFT = 0.003
const STEP = 2
/** This near to the wrist, a forearm goes with a hand that lies flat: it does not hold the body up. */
const CUFF = 0.07
/** So many rows on each side are looked at together. */
const W = 3
const LOW = 0.75
/** Something this near to an ankle is fixed to it. */
const TIED = 0.15

const args = process.argv.slice(2)
const flag = args.indexOf('--shard')
const [shard, shards] = flag < 0 ? [0, 1] : args[flag + 1].split('/').map(Number)
const only = args.filter((_, i) => flag < 0 || (i !== flag && i !== flag + 1))
const is = (test: RegExp) => PARTS.map((p) => test.test(p))
const [FEET, HANDS, LEGS, TOP] = [is(/^foot/), is(/^hand/), is(/^(thigh|shin)/), is(/^(head|upper|fore|hand)/)]
const HAND = ['handL', 'handR'].map((name) => PARTS.indexOf(name as (typeof PARTS)[number]))
const [CARRIES, TRUNK] = [is(/^(trunk|thigh|shin|fore|upper)/), is(/^(trunk|thigh|shin|head)/)]
/** What this step adds: it is always calculated again. */
const OURS = /\.(c|l|up|tip)$/
/** Benches that slope down to the head: rollers hold the feet, and carry nothing. */
const HOOKS = /^gym-(ab-bench|olympic-decline-bench)$/
let [moved, tipped] = [0, 0]

type Point = [x: number, y: number, z: number]
/** Some points of a thing, where it is now. */
function some(thing: Object3D) {
  const out: Point[] = []
  thing.traverse((mesh) => {
    if (!(mesh instanceof Mesh)) return
    const { position } = mesh.geometry.attributes
    const step = Math.max(1, Math.floor(position.count / 120))
    for (let i = 0; i < position.count; i += step) out.push(new Vector3().fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld).toArray())
  })
  return out
}

/** Whether something that moves is fixed to a foot of the plain body: a strap, a band, a dumbbell between the feet. It must not leave the foot. */
function near({ parts, rigid }: Moment, M: Float64Array, part: number, { rest }: Skeleton) {
  const o = 12 * JOINTS.indexOf(PARTS[part] as (typeof JOINTS)[number])
  const ankle = rest['ankle' + PARTS[part].slice(-1)]
  const at = new Vector3(...([0, 4, 8].map((r) => M[o + r] * ankle[0] + M[o + r + 1] * ankle[1] + M[o + r + 2] * ankle[2] + M[o + r + 3]) as Point))
  for (let i = 0; i < parts.length; i += 6) {
    const [a, b] = [0, 3].map((c) => new Vector3(parts[i + c], parts[i + c + 1], parts[i + c + 2]))
    if (new Line3(a, b).closestPointToPoint(at, true, new Vector3()).distanceTo(at) < TIED) return true
  }
  for (let i = 0; i < rigid.length; i += 7) if (new Vector3(rigid[i], rigid[i + 1], rigid[i + 2]).distanceTo(at) < 0.2) return true
  return false
}

/** Our own packing of numbers, see docs/FORMATS.md. */
function pack({ rows, columns, data }: Track) {
  const out = Buffer.alloc(2 * rows * columns)
  for (let c = 0, k = 0; c < columns; c++) {
    for (let r = 0, before = 0; r < rows; r++, k++) {
      const step = (data[r * columns + c] - before) & 0xffff
      out[k] = step & 0xff
      out[k + rows * columns] = step >> 8
      before = data[r * columns + c]
    }
  }
  return out
}

for (const sex of ['male', 'female'] as const) {
  const body = await Body.read(read(`data/bodies/${sex}.mvb`))
  const ours = skin(body)
  const wrists = ['L', 'R'].map((side) => body.header.rest['wrist' + side])
  const cuff = Array.from(ours.part, (p, n) => /^fore/.test(PARTS[p]) && wrists.some((w) => Math.hypot(...[0, 1, 2].map((c) => ours.rest[3 * n + c] - w[c])) < CUFF))
  const folder = path.join(root, 'data/motions', sex[0])
  const ids = only.length ? only : fs.readdirSync(folder).map((f) => f.replace('.mvm', '')).filter((_, i) => i % shards === shard)
  for (const id of ids) {
    const file = path.join(folder, `${id}.mvm`)
    if (!fs.existsSync(file)) continue // a first try is made for one body
    const motion = await Motion.read(read(file))
    const { header } = motion
    const { shadows, water, hand, stationary, pieces, parts = [], rigid = [], prop } = header
    const flat = hand === 'palm-flat'
    const linked = parts.some((p) => p.length === 4) || rigid.length > 0
    header.free = !linked && !!(prop || !(stationary || pieces?.length))
    header.hooked = pieces?.some(([name]) => HOOKS.test(name)) || undefined
    const plain = rig(hand, sex)
    const feet = ['footL', 'footR'].map((name) => {
      const part = PARTS.indexOf(name as (typeof PARTS)[number])
      const of = [...plain.part.keys()].filter((n) => plain.part[n] === part)
      return { foot: new Foot(of.map((n) => [plain.foot[2 * n], plain.foot[2 * n + 1]])), at: new Map(of.map((n, i) => [n, i])), now: new Float64Array(3 * of.length), part }
    })
    const added = new Map<string, Track>()
    const [end, knee, bone] = [ends(body.header), knees(body.header), skull(body.header)]
    const [endOf, kneeOf] = [end, knee].map((of) => plain.part.map((p, n) => of(PARTS[p], plain.height[n])))
    const rests = Array.from(plain.part, (p, n) => PARTS[p] !== 'head' || bone(plain.height[n]))

    // The film, one stored pose after the other.
    let key = 'good'
    const film = Object.create(motion) as Motion
    const steps = (rows: number): Track => ({ rows, columns: 1, data: Int16Array.from({ length: rows }, (_, r) => Math.round(r / (rows - 1) / TURN)) })
    Object.assign(film, {
      has: (k: string) => added.has(k) || (motion.has(k) && !OURS.test(k)),
      track: (k: string) => (k === 'depth' ? steps(motion.track(key + '.q').rows) : (added.get(k) ?? motion.track(k))),
    })
    Object.defineProperty(film, 'header', { value: { ...header, forms: { get good() { return key } } } })
    const { stage, ground, close, held } = await scene(film, body)
    const still = !header.free && (hand === 'grip' || hand === 'overhead')
    let rest: Rest | null = null
    const lacks = new Map((DOWN[id] ?? []).map((name) => [PARTS.indexOf(name), 0]))

    for (key of [...new Set(['good', ...Object.values(header.forms)])]) {
      const { rows } = motion.track(key + '.q')
      const columns = flat ? 10 : 6
      const touch: Track = { rows, columns, data: new Int16Array(rows * columns) }
      const theirs: { low: Float64Array; ends: number[]; knees: number[]; down: ReturnType<typeof looksDown> }[] = []
      let tied = false
      for (let r = 0; r < rows; r++) {
        stage.pose(r, { good: 1 })
        const floor = ground()
        const whole = !water && r % STEP === 0
        const low = new Float64Array(PARTS.length).fill(9)
        const [lies, bent] = [[9, 9, 9], [9, 9]]
        const M = joints(motion, key, r, body.header)
        const down = looksDown(M, body.header)
        const palms: Record<number, [number, number][]> = {}
        points(plain, M, (x, y, z, part, n) => {
          if (FEET[part]) {
            const f = feet[part === feet[0].part ? 0 : 1]
            f.now.set([x, y, z], 3 * f.at.get(n)!)
            return
          }
          const under = floor.under(x, y, z, undefined, BROAD[part])
          if (flat && HANDS[part]) (palms[part] ??= []).push([y - under, under])
          if (y - under < low[part] && down(x, y, z, part)) low[part] = y - under
          if (endOf[n] >= 0 && y - under < lies[endOf[n]]) lies[endOf[n]] = y - under
          if (kneeOf[n] >= 0 && y - under < bent[kneeOf[n]]) bent[kneeOf[n]] = y - under
        }, whole ? undefined : PARTS.map((_, i) => FEET[i] || (flat && HANDS[i])))
        const store = (c: number, ...values: number[]) => touch.data.set(values.map((x) => Math.round(Math.min(6, x) / LENGTH)), r * columns + c)
        feet.forEach(({ foot, now, part }, i) => {
          const { gap, front, back } = foot.on(now, floor)
          low[part] = gap
          store(3 * i, gap, front, back)
        })
        // As the engine does it: the lowest points of a hand are flesh, one in fifty may be deeper.
        for (const [part, list] of Object.entries(palms)) store(6 + 2 * (PARTS[Number(part)] === 'handL' ? 0 : 1), ...list.sort((a, b) => a[0] - b[0])[Math.floor(list.length * 0.02)])
        if (!whole) continue
        theirs[r] = { low, ends: [...lies.slice(0, 2), headAbove((call) => points(plain, M, (x, y, z, part, n) => { if (rests[n]) call(x, y, z, part) }, TOP), floor).gap], knees: bent, down }
        tied ||= feet.some(({ part }) => near(sample(film, r), M, part, body.header))
      }
      for (const p of lacks.keys()) {
        const foot = feet.findIndex(({ part }) => part === p)
        const read = (r: number) => (foot < 0 ? theirs[r].low[p] : touch.data[r * columns + 3 * foot] * LENGTH)
        const all = Array.from({ length: rows }, (_, r) => r).filter((r) => foot >= 0 || theirs[r])
        // The good form tells its mistakes how much: a foot that is too high in a mistake must stay too high.
        if (key === 'good') lacks.set(p, Math.max(0, ...all.map(read).filter((gap) => gap < HANGS)))
        const most = lacks.get(p)!
        for (const r of all) {
          const gap = read(r)
          const t = Math.min(1, Math.max(0, (gap - most) / RISE))
          const now = gap - Math.min(most, Math.max(0, gap)) * (1 - t * t * (3 - 2 * t))
          if (foot >= 0) touch.data[r * columns + 3 * foot] = Math.round(now / LENGTH)
          if (theirs[r]) theirs[r].low[p] = now
        }
      }
      added.set(key + '.l', touch)
      if (water) continue

      const used = Array.from({ length: Math.ceil(rows / STEP) }, (_, i) => i * STEP)
      const turns = motion.track('depth').data
      const loops = Math.abs(turns[turns.length - 1] - turns[0]) * TURN > 0.5
      const at = (a: ArrayLike<number>, r: number) => a[loops ? (((r % (rows - 1)) + rows - 1) % (rows - 1)) : Math.min(rows - 1, Math.max(0, r))]
      const around = Array.from({ length: 2 * W + 1 }, (_, i) => i - W)
      const soften = (a: ArrayLike<number>) => Float64Array.from(a, (_, r) => around.reduce((n, d) => n + at(a, r + d), 0) / around.length)
      let worst = 0
      const lift = () => {
        const lowest = lacks.size ? -HANGS : LEAST
        added.delete(key + '.up')
        const place = motion.track(key + '.p').data
        let up = new Float64Array(rows)
        // Arms with their hands on the floor do not come down as far as the trunk: what they left undone is done in the next pass.
        for (let pass = 0, again = true; again && pass < 3; pass++) {
          again = false
          const need = new Float64Array(rows)
          for (const r of used) {
            stage.pose(r, { good: 1 })
            const floor = ground()
            const low = new Float64Array(PARTS.length).fill(9)
            const hips = place[3 * r + 1] * LENGTH
            let deepest = 9
            ours.each((x, y, z, part, n) => {
              if (FEET[part] || HANDS[part] || (flat && cuff[n])) return
              deepest = Math.min(deepest, y)
              const gap = y - floor.under(x, y, z, undefined, BROAD[part])
              if (gap < low[part] && theirs[r].down(x, y - up[r], z, part)) low[part] = gap
            })
            let raise = -SOFT - deepest
            let over = Infinity
            let [room, arms] = [deepest + SOFT, Infinity]
            PARTS.forEach((_, p) => {
              if (header.hooked && LEGS[p]) return
              const their = theirs[r].low[p]
              if (TRUNK[p] && their < 0.06) raise = Math.max(raise, Math.min(0, their) - SOFT - low[p])
              if (!FEET[p] && !HANDS[p]) {
                const free = low[p] - Math.min(0, their) + SOFT
                if (TRUNK[p]) room = Math.min(room, free)
                else arms = Math.min(arms, free)
              }
              // Something that touches there, and is still above the same thing here. Arms only carry when the hips are low.
              if (CARRIES[p] && (TRUNK[p] || hips < LOW) && their <= 0.008 && low[p] < (lacks.has(p) ? HANGS + 0.01 : 0.06)) over = Math.min(over, low[p] - Math.max(0, their))
            })
            const down = Math.min(over, room, arms)
            if (over < Infinity && Math.min(over, room) - down > 0.004 && up[r] - down > lowest) again = true
            need[r] = up[r] + (raise > 0 ? raise : over < Infinity && down > 0.004 ? -down : 0)
          }
          for (let r = 1; r < rows; r += STEP) need[r] = Math.max(need[r - 1], need[Math.min(rows - 1, r + 1)] ?? need[r - 1])
          worst = Math.max(...need)
          // Highest place nearby, then an average: the body rises and comes down without a jump.
          const high = Float64Array.from(need, (_, r) => Math.max(...around.map((d) => at(need, r + d))))
          up = soften(high).map((y) => Math.min(MOST, Math.max(lowest, y)))
          if (worst > MOST) return void added.delete(key + '.up')
          added.set(key + '.up', { rows, columns: 1, data: Int16Array.from(up, (y) => Math.round(y / LENGTH)) })
        }
        if (Math.max(...up.map(Math.abs)) < 0.0025) added.delete(key + '.up')
      }
      lift()
      /** Hands that lie on the floor beside the body: our arms are thinner, and hang from higher shoulders. They go down with the way of the hands, see lie.ts. */
      const lay = () => {
        const sides = [0, 1].filter((side) => lacks.has(HAND[side]))
        if (!sides.length) return
        const before = added.get(key + '.tip')
        const wide = Math.max(8, before?.columns ?? 0)
        const track: Track = { rows, columns: wide, data: new Int16Array(rows * wide) }
        for (let r = 0; r < rows && before; r++) for (let c = 0; c < before.columns; c++) track.data[r * wide + c] = before.data[r * before.columns + c]
        const start = track.data.slice()
        const by = [new Float64Array(rows), new Float64Array(rows)]
        for (let pass = 0; pass < 2; pass++) {
          for (const r of used) {
            stage.pose(r, { good: 1 })
            const floor = ground()
            const low = [9, 9]
            ours.each((x, y, z, part) => {
              const side = HAND.indexOf(part)
              if (side >= 0) low[side] = Math.min(low[side], y - floor.under(x, y, z, undefined, BROAD[part]))
            })
            for (const side of sides) if (theirs[r].low[HAND[side]] < 0.01) by[side][r] = Math.max(0, by[side][r] + Math.min(low[side] + SOFT, 0.06))
          }
          for (const side of sides) {
            for (let r = 1; r < rows; r += STEP) by[side][r] = (by[side][r - 1] + (by[side][Math.min(rows - 1, r + 1)] ?? 0)) / 2
            soften(by[side]).forEach((y, r) => (track.data[r * wide + 3 + 3 * side] = start[r * wide + 3 + 3 * side] - Math.round(y / LENGTH)))
          }
          added.set(key + '.tip', track)
        }
      }
      const load = (side: number, r: number) => {
        if (linked || (prop && !header.free)) return null
        const { bar } = sample(film, r)
        if (bar) return { points: Array.from({ length: 9 }, (_, i): Point => [bar.x + (i - 4) / 10, bar.y, bar.z]), thick: 0.03 }
        // One dumbbell may be in both hands.
        return { points: held.filter(([k]) => held.length === 1 || k === 'LR'[side]).flatMap(([, thing]) => some(thing)), thick: 0 }
      }
      const legs = tied || header.hooked ? null : theirs.map((t) => t && { knees: t.knees, feet: feet.map(({ part }) => t.low[part]) })
      if (key === 'good' || rest) rest = lie({ key, rows, used, stage, ground, ours, end, knee, skull: bone, theirs: theirs.map((t) => t?.ends), legs, added, lift, soften, load, still }, rest)
      if (!flat && !water) lay()
      if (worst > MOST) console.log(`${sex} ${id} ${key}: ${(worst * 100).toFixed(1)} cm too deep, not corrected`)
      if (added.has(key + '.up')) moved++
      if (added.has(key + '.tip')) tipped++
    }
    close()

    // The same file with the new arrays, without the old marks of contact.
    const layout: Record<string, [number, number, number]> = {}
    const blocks: Buffer[] = []
    let size = 0
    for (const k of [...Object.keys(header.layout).filter((k) => !OURS.test(k)), ...added.keys()]) {
      const track = added.get(k) ?? motion.track(k)
      layout[k] = [size, track.rows, track.columns]
      blocks.push(pack(track))
      size += blocks[blocks.length - 1].length
    }
    const text = Buffer.from(JSON.stringify({ ...header, ...moments(motion, body.header), ...(shadows ? { shadows } : {}), lifted: undefined, layout }))
    const length = Buffer.alloc(4)
    length.writeUInt32LE(text.length)
    fs.writeFileSync(file, gzipSync(Buffer.concat([Buffer.from('MVM1'), length, text, ...blocks]), { level: 9 }))
  }
}
console.log(moved, 'forms moved up or down,', tipped, 'tipped')
