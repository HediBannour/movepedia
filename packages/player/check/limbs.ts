/** The outside of limbs and trunk, and how deep a point is inside them: for through.ts and self.ts. */
import * as THREE from 'three'
import type { Body } from '../src/mesh'

/** The outside of a limb or a slice of the trunk at rest: how far the skin is from the middle, by place along the bone and by direction. */
export interface Limb { bone: number; name: string; from: THREE.Vector3; y: THREE.Vector3; x: THREE.Vector3; z: THREE.Vector3; long: number; middle: [number, number][]; far: Float32Array }
const ROWS = 12
const WAYS = 24
export const limbs = (body: Body): Limb[] => body.header.bones.flatMap((bone, b) => {
  if (!/^(pelvis|spine_0\d|neck_0\d|head|upper_arm_[lr]|forearm_[lr]|radius_[lr]|thigh_[lr]|shin_[lr])$/.test(bone.name)) return []
  const { position, skinIndex, skinWeight } = body.mesh.geometry.attributes
  const own: THREE.Vector3[] = []
  for (let i = 0; i < position.count; i++) for (let c = 0; c < 4; c++) if (skinIndex.getComponent(i, c) === b && skinWeight.getComponent(i, c) > 0.5) own.push(new THREE.Vector3().fromBufferAttribute(position, i))
  if (own.length < 200) return []
  const center = own.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(own.length)
  const joint = new THREE.Vector3(...bone.at)
  const y = /^(pelvis|spine|neck|head)/.test(bone.name) ? new THREE.Vector3(0, 1, 0) : center.clone().sub(joint).normalize()
  const x = new THREE.Vector3(1, 0, 0).addScaledVector(y, -y.x).normalize()
  const z = x.clone().cross(y)
  const along = own.map((p) => p.clone().sub(joint).dot(y)).sort((p, q) => p - q)
  const [lo, hi] = [along[Math.floor(own.length * 0.02)], along[Math.floor(own.length * 0.98)]]
  const from = joint.clone().addScaledVector(y, lo)
  const long = hi - lo
  const rows = Array.from({ length: ROWS }, () => [] as [number, number][])
  for (const p of own) {
    const q = p.clone().sub(from)
    const t = Math.floor((q.dot(y) / long) * ROWS)
    if (t >= 0 && t < ROWS) rows[t].push([q.dot(x), q.dot(z)])
  }
  const far = new Float32Array(ROWS * WAYS)
  const middle = rows.map((row, t): [number, number] => {
    if (row.length < 8) return [0, 0]
    const m = [0, 1].map((k) => { const s = row.map((p) => p[k]).sort((p, q) => p - q); return (s[0] + s[s.length - 1]) / 2 }) as [number, number]
    const bins = Array.from({ length: WAYS }, () => [] as number[])
    for (const [px, pz] of row) bins[Math.floor(((Math.atan2(pz - m[1], px - m[0]) / (2 * Math.PI) + 1) % 1) * WAYS)].push(Math.hypot(px - m[0], pz - m[1]))
    for (let w = 0; w < WAYS; w++) far[t * WAYS + w] = bins[w].length ? Math.max(...bins[w]) : Math.min(...[1, 2, 3, WAYS - 1, WAYS - 2, WAYS - 3].map((d) => bins[(w + d) % WAYS]).filter((l) => l.length).map((l) => Math.max(...l)), 9)
    return m
  })
  // Careful at the edges: the smallest of a place and its neighbours. Where nothing is known, nothing is said.
  const sure = far.map((_, i) => {
    const t = Math.floor(i / WAYS)
    let least = Infinity
    for (const r of [t - 1, t, t + 1]) if (r >= 0 && r < ROWS) for (const w of [i - 1, i, i + 1]) least = Math.min(least, far[r * WAYS + (((w % WAYS) + WAYS) % WAYS)])
    return least < 1 ? least : 0
  })
  return [{ bone: b, name: bone.name, from, y, x, z, long, middle, far: sure }]
})

const v = new THREE.Vector3()
/** For one moment: how deep a point of the room is inside each of these limbs, where it is inside at all. */
export function depths(body: Body, all: Limb[]) {
  const turned = all.map((l) => { const { turn, place, rest } = body.figure.bones[l.bone]; return { l, back: turn.clone().invert(), place, rest } })
  return (w: THREE.Vector3, call: (l: Limb, depth: number) => void) => {
    for (const { l, back, place, rest } of turned) {
      v.copy(w).sub(place)
      if (v.lengthSq() > 0.36) continue
      v.applyQuaternion(back).add(rest).sub(l.from)
      const t = (v.dot(l.y) / l.long) * ROWS
      if (t < 0 || t >= ROWS) continue
      const row = Math.floor(t)
      const [mx, mz] = l.middle[row]
      const [qx, qz] = [v.dot(l.x) - mx, v.dot(l.z) - mz]
      const r = Math.hypot(qx, qz)
      if (r > 0.3) continue
      const radial = l.far[row * WAYS + (Math.floor(((Math.atan2(qz, qx) / (2 * Math.PI) + 1) % 1) * WAYS) % WAYS)] - r
      const depth = l.name === 'head' ? Math.min(radial, (1 - t / ROWS) * l.long) : radial
      if (depth > 0) call(l, depth)
    }
  }
}
