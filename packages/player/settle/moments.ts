/**
 * The three moments of a film that tell the most: for the still pictures, and for people who do not want anything to move.
 *   tsx packages/player/settle/moments.ts [id ...] [--shard n/of]      writes them in the films of data/motions; settle.ts does it for the films it completes
 * Adds to the header
 *   moments   three moments in the order of the film, from 0 to 1: the start, and the two that differ most from it and from each other
 *   peak      the one furthest from the start: the bottom of a squat, the top of a jump
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { gunzipSync, gzipSync } from 'node:zlib'
import { JOINTS, Motion, TURN } from '../src/files'
import { Body } from '../src/mesh'
import type { Skeleton } from '../src/pose'
import { joints, read, root } from './engine'

/** The joint that carries each place of the body. */
const PLACES: [joint: string, place: string][] = [
  ['head', 'top'],
  ...['L', 'R'].flatMap((k): [string, string][] => [['upper' + k, 'elbow' + k], ['fore0' + k, 'wrist' + k], ['thigh' + k, 'hip' + k], ['thigh' + k, 'knee' + k], ['shin' + k, 'ankle' + k]]),
]
/** A pause this near to the start and to the peak, compared with the way between them, says nothing new. */
const NEW = 0.15
/** This near to someone who just stands, in metres over all places together, a picture tells nothing. */
const PLAIN = 0.6
/** The height of a hip in a shape. */
const HIP = 3 * PLACES.findIndex(([, place]) => place === 'hipL') + 1

const distance = (a: number[], b: number[]) => Math.hypot(...a.map((v, c) => v - b[c]))

/** Of all frames that are as good as the best one, the middle of the longest run: a hold is shown in its middle. */
function middle(value: number[]) {
  const enough = 0.97 * Math.max(...value)
  let [best, from]: [[number, number], number] = [[0, -1], -1]
  value.forEach((v, i) => {
    if (v < enough) from = -1
    else {
      if (from < 0) from = i
      if (i - from > best[1] - best[0]) best = [from, i]
    }
  })
  return Math.round((best[0] + best[1]) / 2)
}

/** Places of the body in one pose: how far they are from the hips on the floor plan, and how high above the floor. */
function shape(M: Float64Array, { rest }: Skeleton) {
  const at = (joint: string, p: ArrayLike<number>) => {
    const o = 12 * JOINTS.indexOf(joint as (typeof JOINTS)[number])
    return [0, 4, 8].map((r) => M[o + r] * p[0] + M[o + r + 1] * p[1] + M[o + r + 2] * p[2] + M[o + r + 3])
  }
  const hips = at('pelvis', rest.hips)
  return PLACES.flatMap(([joint, place]) => {
    const [x, y, z] = at(joint, place === 'top' ? [rest.neck[0], rest.neck[1] + 0.2, rest.neck[2]] : rest[place])
    return [x - hips[0], y, z - hips[2]]
  })
}

/** The shape of someone who stands with the arms hanging, heights counted from the hips. */
function upright({ rest }: Skeleton) {
  const [arm, fore] = [distance([...rest.shoulderL], [...rest.elbowL]), distance([...rest.elbowL], [...rest.wristL])]
  const at: Record<string, number[]> = { top: [rest.neck[0], rest.neck[1] + 0.2, rest.neck[2]] }
  for (const k of 'LR') {
    const s = rest['shoulder' + k]
    for (const p of ['hip', 'knee', 'ankle']) at[p + k] = [...rest[p + k]]
    at['elbow' + k] = [s[0], s[1] - arm, s[2]]
    at['wrist' + k] = [s[0], s[1] - arm - fore, s[2]]
  }
  return PLACES.flatMap(([, place]) => [at[place][0] - rest.hips[0], at[place][1] - rest.hipL[1], at[place][2] - rest.hips[2]])
}

export function moments(motion: Motion, skeleton: Skeleton): { moments: [number, number, number]; peak: number } {
  const { rows } = motion.track('good.q')
  const poses = Array.from({ length: rows }, (_, r) => shape(joints(motion, 'good', r, skeleton), skeleton))
  const film = Array.from(motion.track('depth').data, (d) => poses[Math.round(Math.min(1, Math.max(0, d * TURN)) * (rows - 1))])
  const last = film.length - 1
  const apart = (a: number, b: number) => distance(film[Math.min(last, Math.max(0, a))], film[Math.min(last, Math.max(0, b))])
  const fromStart = film.map((_, i) => apart(0, i))
  const far = Math.max(...fromStart)
  const share = (i: number) => Math.round((1000 * i) / film.length) / 1000
  if (far < 0.02) return { moments: [0, share(last / 3), share((2 * last) / 3)], peak: share(last / 2) } // held still

  const furthest = middle(fromStart)
  const other = film.map((_, i) => Math.min(fromStart[i], apart(i, furthest)))
  // Where the body pauses or turns back is worth more than something on the way.
  const speed = film.map((_, i) => apart(i - 2, i + 2))
  const slow = 0.25 * [...speed].sort((a, b) => a - b)[Math.floor(0.9 * speed.length)]
  const pauses = other.map((v, i) => (speed[i] <= slow && v > NEW * far ? v : 0))
  const telling = Math.max(...pauses) > 0 ? pauses : other
  // The way there is shown rather than the same way back.
  const before = telling.slice(0, furthest)
  const next = middle(Math.max(0, ...before) >= 0.9 * Math.max(...telling) ? before : telling)

  // Someone who only stands there tells nothing: after a deadlift, or on top of a box, one of the other moments does.
  const stands = [furthest, 0, next].map((i) => distance(film[i].map((v, c) => (c % 3 === 1 ? v - film[i][HIP] : v)), upright(skeleton)))
  const plain = stands[0] < Math.min(PLAIN, 0.45 * far) && Math.max(...stands) > stands[0] + 0.4 * far
  const peak = !plain ? furthest : stands[1] > stands[2] ? 0 : next
  const [first, second] = [furthest, next].sort((a, b) => a - b)
  return { moments: [0, share(first), share(second)], peak: share(peak) }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2)
  const flag = args.indexOf('--shard')
  const [shard, shards] = flag < 0 ? [0, 1] : args[flag + 1].split('/').map(Number)
  const only = args.filter((_, i) => flag < 0 || (i !== flag && i !== flag + 1))
  let [written, same] = [0, 0]
  for (const sex of ['male', 'female'] as const) {
    const { header: skeleton } = await Body.read(read(`data/bodies/${sex}.mvb`))
    const folder = path.join(root, 'data/motions', sex[0])
    const ids = only.length ? only : fs.readdirSync(folder).map((f) => f.replace('.mvm', '')).filter((_, i) => i % shards === shard)
    for (const id of ids) {
      const file = path.join(folder, `${id}.mvm`)
      const raw = gunzipSync(fs.readFileSync(file))
      const motion = await Motion.read(read(file))
      const found = moments(motion, skeleton)
      const { moments: before, peak } = motion.header
      if (JSON.stringify([before, peak]) === JSON.stringify([found.moments, found.peak])) {
        same++
        continue
      }
      const text = Buffer.from(JSON.stringify({ ...motion.header, ...found }))
      const length = Buffer.alloc(4)
      length.writeUInt32LE(text.length)
      fs.writeFileSync(file, gzipSync(Buffer.concat([Buffer.from('MVM1'), length, text, raw.subarray(8 + raw.readUInt32LE(4))]), { level: 9 }))
      written++
    }
  }
  console.log(written, 'films written,', same, 'were right')
}
