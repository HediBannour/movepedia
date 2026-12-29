/** Finds the bend of each finger, in degrees, so that an open hand lies on a flat surface. Prints the "flat" row of CURL in pose.ts. */
import fs from 'node:fs'
import { Quaternion, Vector3 } from 'three'
import { Body } from '../src/mesh'
const buf = (f: string) => { const b = fs.readFileSync(f); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer }
for (const sex of ['male', 'female']) {
  const { header: sk, mesh } = await Body.read(buf(`data/bodies/${sex}.mvb`)), P = mesh.geometry.attributes.position, J = mesh.geometry.attributes.skinIndex, W = mesh.geometry.attributes.skinWeight
  const R = sk.hands.L.R, wrist = new Vector3(...sk.rest.wristL), n = new Vector3(R[0][2], R[1][2], R[2][2]), along = new Vector3(R[0][1], R[1][1], R[2][1])
  const owned = new Map<string, Vector3[]>()
  for (let i = 0; i < P.count; i++) { let b = 0; for (let c = 1; c < 4; c++) if (W.getComponent(i, c) > W.getComponent(i, b)) b = c; const name = sk.bones[J.getComponent(i, b)].name; if (name.endsWith('_r')) (owned.get(name) ?? owned.set(name, []).get(name)!).push(new Vector3().fromBufferAttribute(P, i)) }
  const depth = (p: Vector3) => p.clone().sub(wrist).dot(n), palm = owned.get('hand_r')!.map(depth).sort((a, b) => a - b), level = palm[Math.floor(palm.length * 0.98)]
  const out: Record<string, number[]> = {}
  for (const f of ['index', 'middle', 'ring', 'little', 'thumb']) {
    const bones = [1, 2, 3].map((i) => sk.bones.find((b) => b.name === `${f}_0${i}_r`)!), at = bones.map((b) => new Vector3(...b.at)), ax = bones.map((b) => new Vector3(...b.axis!)), verts = [1, 2, 3].map((i) => owned.get(`${f}_0${i}_r`)!)
    const run = (deg: number[]) => { const q = new Quaternion(), place = at[0].clone(), low: number[] = []; for (let j = 0; j < 3; j++) { if (j) place.add(at[j].clone().sub(at[j - 1]).applyQuaternion(q)); q.multiply(new Quaternion().setFromAxisAngle(ax[j], (deg[j] * Math.PI) / 180)); const d = verts[j].map((p) => p.clone().sub(at[j]).applyQuaternion(q).add(place)).map(depth).sort((a, b) => a - b); low.push(d[Math.floor(d.length * 0.98)] - level) } return low }
    // Every phalanx as close to the surface as it can, never below: search over a small grid.
    let best = [0, 0, 0], cost = 1e9
    for (let a = -40; a <= 25; a += 1) for (let b = -30; b <= 10; b += 2) for (let c = -30; c <= 10; c += 2) { if (f === 'thumb' && (b < -12 || c < -12)) continue; const d = run([a, b, c]), e = d.reduce((s, x) => s + (x > 0 ? 8 * x : -x) * 100, 0) + 0.004 * (Math.abs(b) + Math.abs(c)) + 0.002 * Math.abs(a); if (e < cost) { cost = e; best = [a, b, c] } }
    out[f] = best; console.log(sex, f, best, run(best).map((x) => (x * 100).toFixed(1) + ' cm'))
  }
  void along
}
