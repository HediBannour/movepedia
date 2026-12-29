/** The plain body for which the movements are calculated (TalktoFit 3D, MIT), posed from one of our files: what our own bodies are compared with. */
import fs from 'node:fs'
import path from 'node:path'
import { Quaternion, Vector3 } from 'three'
import { JOINTS, LENGTH, type Motion } from '../src/files'
import type { Skeleton } from '../src/pose'

export const root = path.resolve(import.meta.dirname, '../../..')
export const read = (f: string) => {
  const b = fs.readFileSync(path.resolve(root, f))
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer
}

export const PARTS = ['trunk', 'head', 'thighL', 'thighR', 'shinL', 'shinR', 'footL', 'footR', 'upperL', 'upperR', 'foreL', 'foreR', 'handL', 'handR'] as const
export type Part = (typeof PARTS)[number]
const partOf = (joint: string) => PARTS.indexOf((/^(pelvis|chest)/.test(joint) ? 'trunk' : joint === 'head' ? joint : /^grip/.test(joint) ? 'hand' + joint.slice(-1) : /^fore/.test(joint) ? 'fore' + joint.slice(-1) : joint) as Part)

/** Points stored in the axes of their joints. A point has a few joints, each with its own place. */
export interface Rig {
  from: Int32Array
  bone: Uint8Array
  bind: Float32Array
  part: Int8Array
  count: number
  /** Height above the sole and place along the foot at rest, for the points of the feet. */
  foot: Float32Array
  /** Height of every point when the body stands. Those of the hands have other axes: not for them. */
  height: Float32Array
}

const rigs = new Map<string, Rig>()
/** @param every keep one point out of so many, but all points of feet and hands */
export function rig(hand: string, sex: string, every = 4): Rig {
  const name = `body-${hand}-${sex}`
  const known = rigs.get(name)
  if (known) return known
  const h = JSON.parse(fs.readFileSync(path.join(root, `.sources/talktofit/data/rigs/${name}.json`), 'utf8')) as { joints: string[]; layout: Record<string, [number, number]> }
  const raw = read(`.sources/talktofit/data/rigs/${name}.bin`)
  const bytes = (k: string) => raw.slice(h.layout[k][0], h.layout[k][0] + h.layout[k][1])
  const spans = new Uint8Array(bytes('spans'))
  const order = h.joints.map((j) => JOINTS.indexOf(j as (typeof JOINTS)[number]))
  if (order.includes(-1)) throw new Error('Unknown joint')
  const bone = new Uint8Array(bytes('bones')).map((b) => order[b])
  const bind = new Float32Array(bytes('bind'))
  const from: number[] = []
  const part: number[] = []
  const foot: number[] = []
  const height: number[] = []
  for (let i = 0, k = 0; i < spans.length; k += spans[i++]) {
    let b = k
    for (let j = k; j < k + spans[i]; j++) if (bind[4 * j + 3] > bind[4 * b + 3]) b = j
    // As in pack.py: a foot is what follows the ankle by more than .45, a hand by more than .9.
    let p = partOf(JOINTS[bone[b]])
    for (let j = k; j < k + spans[i]; j++) if (/^foot/.test(JOINTS[bone[j]]) && bind[4 * j + 3] > 0.45) p = partOf(JOINTS[bone[j]])
    if (/^hand/.test(PARTS[p]) && bind[4 * b + 3] <= 0.9) p = PARTS.indexOf(('fore' + PARTS[p].slice(-1)) as Part)
    if (i % every && !/^(foot|hand)/.test(PARTS[p])) continue
    from.push(k, k + spans[i])
    part.push(p)
    foot.push(bind[4 * b + 1] / bind[4 * b + 3], bind[4 * b + 2] / bind[4 * b + 3])
    let y = 0
    for (let j = k; j < k + spans[i]; j++) y += bind[4 * j + 1]
    height.push(y)
  }
  const made = { from: Int32Array.from(from), bone, bind, part: Int8Array.from(part), count: part.length, foot: Float32Array.from(foot), height: Float32Array.from(height) }
  rigs.set(name, made)
  return made
}

const v = (a: ArrayLike<number>) => new Vector3(a[0], a[1], a[2])

/** The axes of a hand and the middle of its fist, as in tools/motion/engine/rig.py: an open hand has its own. */
function fist(k: 'L' | 'R', hand: string, { rest, hands }: Skeleton): { R: Vector3[]; at: Vector3 } {
  if (!hand.startsWith('palm')) return { R: [0, 1, 2].map((c) => new Vector3(...([0, 1, 2].map((r) => hands[k].R[r][c]) as [number, number, number]))), at: v(hands[k].at) }
  const along = new Vector3(k === 'L' ? -0.38 : 0.38, -1, 0.12).normalize()
  const side = along.clone().cross(new Vector3(0, 0, -1)).normalize()
  return { R: [side, along, side.clone().cross(along)], at: v(rest['wrist' + k]).addScaledVector(along, 0.09) }
}

/** Matrices of the 19 joints (3 rows of 4) for one stored row of a form. */
export function joints(motion: Motion, key: string, row: number, skeleton: Skeleton, out = new Float64Array(12 * JOINTS.length)) {
  const { rest } = skeleton
  const q = motion.track(key + '.q')
  const p = motion.track(key + '.p')
  const s = motion.track(key + '.s')
  const turns = JOINTS.map((_, i) => new Quaternion().fromArray(q.data as unknown as number[], row * q.columns + 4 * i).normalize())
  const turn = (n: string) => turns[JOINTS.indexOf(n as (typeof JOINTS)[number])]
  const place: Record<string, [Vector3, Vector3]> = { pelvis: [v(rest.hips), v([0, 1, 2].map((c) => p.data[row * 3 + c] * LENGTH))] }
  const carry = (n: string, point: Vector3) => point.clone().sub(place[n][0]).applyQuaternion(turn(n)).add(place[n][1])
  place.chest = [v(rest.waist), carry('pelvis', v(rest.waist))]
  place.head = [v(rest.neck), carry('chest', v(rest.neck))]
  ;(['L', 'R'] as const).forEach((k, i) => {
    place['thigh' + k] = [v(rest['hip' + k]), carry('pelvis', v(rest['hip' + k]))]
    place['shin' + k] = [v(rest['knee' + k]), carry('thigh' + k, v(rest['knee' + k]))]
    place['foot' + k] = [v(rest['ankle' + k]), carry('shin' + k, v(rest['ankle' + k]))]
    const shift = v([0, 1, 2].map((c) => s.data[row * 6 + 3 * i + c] * LENGTH)).applyQuaternion(turn('chest'))
    place['upper' + k] = [v(rest['shoulder' + k]), carry('chest', v(rest['shoulder' + k])).add(shift)]
    const elbow = carry('upper' + k, v(rest['elbow' + k]))
    for (const n of [0, 1, 2]) place[`fore${n}${k}`] = [v(rest['elbow' + k]), elbow]
    place['grip' + k] = [v(rest['wrist' + k]), carry('fore0' + k, v(rest['wrist' + k]))]
  })
  JOINTS.forEach((name, j) => {
    const [from, to] = place[name]
    const R = turns[j]
    const cols = [0, 1, 2].map((c) => new Vector3().setComponent(c, 1).applyQuaternion(R))
    let t = to.clone().sub(from.clone().applyQuaternion(R))
    let axes = cols
    if (name.startsWith('grip')) {
      // Points of a hand are stored in the axes of the hand, around the middle of the fist.
      const hand = fist(name.slice(-1) as 'L' | 'R', motion.header.hand, skeleton)
      axes = hand.R.map((a) => a.applyQuaternion(R))
      t = hand.at.sub(from).applyQuaternion(R).add(to)
    }
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) out[12 * j + 4 * r + c] = axes[c].getComponent(r)
      out[12 * j + 4 * r + 3] = t.getComponent(r)
    }
  })
  return out
}

/** Calls back with every point of the plain body, or of some parts of it. */
export function points({ from, bone, bind, part, count }: Rig, M: Float64Array, each: (x: number, y: number, z: number, part: number, n: number) => void, only?: boolean[]) {
  for (let n = 0; n < count; n++) {
    if (only && !only[part[n]]) continue
    let x = 0
    let y = 0
    let z = 0
    for (let j = from[2 * n]; j < from[2 * n + 1]; j++) {
      const o = 12 * bone[j]
      const [a, b, c, w] = [bind[4 * j], bind[4 * j + 1], bind[4 * j + 2], bind[4 * j + 3]]
      x += M[o] * a + M[o + 1] * b + M[o + 2] * c + M[o + 3] * w
      y += M[o + 4] * a + M[o + 5] * b + M[o + 6] * c + M[o + 7] * w
      z += M[o + 8] * a + M[o + 9] * b + M[o + 10] * c + M[o + 11] * w
    }
    each(x, y, z, part[n], n)
  }
}

/** The bones inside every part, as lines between places of the skeleton: joint that carries them, from, to. */
const BONES = PARTS.map((part): [string, string, string][] => {
  const k = part.slice(-1)
  if (part === 'trunk') return [['pelvis', 'hips', 'waist'], ['chest', 'waist', 'neck']]
  if (part === 'head') return [['head', 'neck', 'top']]
  if (part.startsWith('thigh')) return [[part, 'hip' + k, 'knee' + k]]
  if (part.startsWith('shin')) return [[part, 'knee' + k, 'ankle' + k]]
  if (part.startsWith('foot')) return [[part, 'ankle' + k, 'ankle' + k]]
  if (part.startsWith('upper')) return [[part, 'shoulder' + k, 'elbow' + k]]
  return [[`fore0${k}`, 'elbow' + k, 'wrist' + k]]
})

/**
 * Tells of a point of the skin whether it looks down, as seen from the bone inside. Only such skin rests on something:
 * a back beside the upper edge of a backrest, or a chest that comes up to a table, touches it from the side or from below.
 * @param up how far this body is above the plain one
 */
export function looksDown(M: Float64Array, { rest }: Skeleton, up = 0) {
  const top = [rest.neck[0], rest.neck[1] + 0.16, rest.neck[2] + 0.03]
  const lines = BONES.map((list) => list.map(([joint, ...ends]) => {
    const o = 12 * JOINTS.indexOf(joint as (typeof JOINTS)[number])
    const [a, b] = ends.map((n) => {
      const p = n === 'top' ? top : rest[n]
      return [0, 4, 8].map((r) => M[o + r] * p[0] + M[o + r + 1] * p[1] + M[o + r + 2] * p[2] + M[o + r + 3] + (r === 4 ? up : 0))
    })
    const d = [0, 1, 2].map((c) => b[c] - a[c])
    return { a, d, square: Math.max(1e-9, d[0] ** 2 + d[1] ** 2 + d[2] ** 2) }
  }))
  return (x: number, y: number, z: number, part: number) => {
    let [near, down] = [Infinity, 0]
    for (const { a, d, square } of lines[part]) {
      const t = Math.min(1, Math.max(0, ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / square))
      const [dx, dy, dz] = [x - a[0] - t * d[0], y - a[1] - t * d[1], z - a[2] - t * d[2]]
      const far = Math.hypot(dx, dy, dz)
      if (far < near) [near, down] = [far, dy]
    }
    return down < -0.4 * near
  }
}
