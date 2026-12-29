/**
 * What goes into a wall. The other checks look at what is under a body; this one looks at everything upright and broad: walls, doors, panels.
 *   tsx packages/player/check/walls.ts <body> [id,id]      prints, for every movement with a wall, the deepest parts in centimetres when more than 1.2 cm
 */
import fs from 'node:fs'
import path from 'node:path'
import * as THREE from 'three'
import { Motion } from '../src/files'
import { Body } from '../src/mesh'
import { PARTS, read, root } from '../settle/engine'
import { scene } from '../settle/ground'
import { skin } from '../settle/skin'

const [name, only] = process.argv.slice(2)
const body = await Body.read(read(`data/bodies/${name}.mvb`))
const ours = skin(body)
const folder = path.join(root, 'data/motions', name[0])
const MOMENTS = 16
interface Face { n: THREE.Vector3; d: number; box: THREE.Box3; area: number }

/** The broad upright faces of a scene, those in one plane taken together. */
function upright(meshes: THREE.Mesh[]) {
  const found: Face[] = []
  const [a, b, c, n] = [0, 1, 2, 3].map(() => new THREE.Vector3())
  for (const mesh of meshes) {
    mesh.updateWorldMatrix(true, false)
    const { index, attributes } = mesh.geometry
    const count = index ? index.count : attributes.position.count
    for (let t = 0; t < count; t += 3) {
      const get = (v: THREE.Vector3, k: number) => v.fromBufferAttribute(attributes.position, index ? index.getX(t + k) : t + k).applyMatrix4(mesh.matrixWorld)
      get(a, 0), get(b, 1), get(c, 2)
      n.crossVectors(b.clone().sub(a), c.clone().sub(a))
      const area = n.length() / 2
      if (area < 0.25 || Math.abs(n.y) > 0.1 * 2 * area) continue
      n.normalize()
      const d = n.dot(a)
      const same = found.find((f) => f.n.dot(n) > 0.999 && Math.abs(f.d - d) < 0.004)
      const box = new THREE.Box3().setFromPoints([a, b, c])
      if (same) same.box.union(box), (same.area += area)
      else found.push({ n: n.clone(), d, box, area })
    }
  }
  return found.filter((f) => f.box.max.y - f.box.min.y > 1 && f.area > 0.6)
}

let bad = 0
let all = 0
for (const id of only ? only.split(',') : fs.readdirSync(folder).map((f) => f.replace('.mvm', ''))) {
  const file = path.join(folder, `${id}.mvm`)
  if (!fs.existsSync(file)) continue
  const motion = await Motion.read(read(file))
  if (motion.header.water) continue
  const { stage, close } = await scene(motion, body)
  stage.group.updateMatrixWorld(true)
  const meshes: THREE.Mesh[] = []
  for (const o of stage.group.children) if (o !== body.mesh) o.traverse((m) => { if ((m as THREE.Mesh).isMesh && !((m as THREE.Mesh).material as THREE.Material).transparent) meshes.push(m as THREE.Mesh) })
  const walls = upright(meshes)
  if (walls.length) {
    all++
    const deepest: Record<string, number> = {}
    for (let s = 0; s < MOMENTS; s++) {
      stage.pose((s / MOMENTS) * motion.frames, { good: 1 })
      const hips = new THREE.Vector3()
      let count = 0
      const points: [number, number, number, number][] = []
      ours.each((x, y, z, part) => { points.push([x, y, z, part]); if (PARTS[part].startsWith('trunk')) hips.add(new THREE.Vector3(x, y, z)), count++ })
      hips.divideScalar(count)
      for (const { n, d, box } of walls) {
        if (n.dot(hips) < d) continue // the back of the wall: nobody is there
        for (const [x, y, z, part] of points) {
          const deep = d - (n.x * x + n.y * y + n.z * z)
          if (deep < 0.012 || deep > 0.5) continue
          if (x < box.min.x - 0.5 * Math.abs(n.x) - 0.001 || x > box.max.x + 0.5 * Math.abs(n.x) + 0.001 || y > box.max.y || y < box.min.y || z < box.min.z - 0.5 * Math.abs(n.z) - 0.001 || z > box.max.z + 0.5 * Math.abs(n.z) + 0.001) continue
          deepest[PARTS[part]] = Math.max(deepest[PARTS[part]] ?? 0, deep)
        }
      }
    }
    const list = Object.entries(deepest).sort((p, q) => q[1] - p[1]).slice(0, 5)
    if (list.length) bad++, console.log(id.padEnd(46), list.map(([p, x]) => `${p} ${(x * 100).toFixed(1)}`).join('  '))
  }
  close()
}
console.log(name, bad, 'of', all, 'movements with a wall go into it')
