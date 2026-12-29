/** The points of one of our bodies, sorted by part, and where they are now. Much faster than asking the mesh point by point. */
import { Matrix4 } from 'three'
import type { Body } from '../src/mesh'
import { PARTS, type Part } from './engine'

const side = (n: string) => (n.endsWith('_r') ? 'L' : 'R')
const partOf = (n: string) =>
  /^(foot|toes)/.test(n) ? 'foot' + side(n)
  : /^(hand|index|middle|ring|little|thumb)/.test(n) ? 'hand' + side(n)
  : /^(forearm|radius)/.test(n) ? 'fore' + side(n)
  : /^upper_arm/.test(n) ? 'upper' + side(n)
  : /^thigh/.test(n) ? 'thigh' + side(n)
  : /^shin/.test(n) ? 'shin' + side(n)
  : /^(head|neck|jaw)/.test(n) ? 'head'
  : 'trunk'

export function skin(body: Body, every = { feet: 3, hands: 5, rest: 7 }) {
  const { position, skinIndex, skinWeight } = body.mesh.geometry.attributes
  const part = body.header.bones.map(({ name }) => PARTS.indexOf(partOf(name) as Part))
  const step = PARTS.map((p) => (/^foot/.test(p) ? every.feet : /^hand/.test(p) ? every.hands : every.rest))
  const seen = new Int32Array(PARTS.length)
  const keep: [number, number][] = []
  for (let i = 0; i < position.count; i++) {
    let b = 0
    for (let c = 1; c < 4; c++) if (skinWeight.getComponent(i, c) > skinWeight.getComponent(i, b)) b = c
    const p = part[skinIndex.getComponent(i, b)]
    if (seen[p]++ % step[p] === 0) keep.push([i, p])
  }
  const rest = new Float32Array(3 * keep.length)
  const bone = new Int32Array(4 * keep.length)
  const share = new Float32Array(4 * keep.length)
  keep.forEach(([i], n) => {
    rest.set([position.getX(i), position.getY(i), position.getZ(i)], 3 * n)
    for (let c = 0; c < 4; c++) [bone[4 * n + c], share[4 * n + c]] = [skinIndex.getComponent(i, c), skinWeight.getComponent(i, c)]
  })
  const m = new Matrix4()
  const M = new Float64Array(12 * body.header.bones.length)
  return {
    index: keep.map(([i]) => i),
    part: keep.map(([, p]) => p),
    /** Where the points are when the body stands still. */
    rest,
    /** Calls back with every point in the pose of the figure, or with some of them. */
    each(call: (x: number, y: number, z: number, part: number, n: number) => void, only?: boolean[]) {
      body.figure.bones.forEach(({ turn, place, rest: at }, b) => {
        const e = m.makeRotationFromQuaternion(turn).elements
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) M[12 * b + 4 * r + c] = e[4 * c + r]
          M[12 * b + 4 * r + 3] = place.getComponent(r) - (e[r] * at.x + e[4 + r] * at.y + e[8 + r] * at.z)
        }
      })
      for (let n = 0; n < keep.length; n++) {
        if (only && !only[n]) continue
        let x = 0
        let y = 0
        let z = 0
        const [px, py, pz] = [rest[3 * n], rest[3 * n + 1], rest[3 * n + 2]]
        for (let c = 0; c < 4; c++) {
          const w = share[4 * n + c]
          if (!w) continue
          const o = 12 * bone[4 * n + c]
          x += w * (M[o] * px + M[o + 1] * py + M[o + 2] * pz + M[o + 3])
          y += w * (M[o + 4] * px + M[o + 5] * py + M[o + 6] * pz + M[o + 7])
          z += w * (M[o + 8] * px + M[o + 9] * py + M[o + 10] * pz + M[o + 11])
        }
        call(x, y, z, keep[n][1], n)
      }
    },
  }
}
