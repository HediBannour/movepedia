/**
 * What goes through what: a bench leg inside a shin, a plate through a hand, a bar in the middle of the chest.
 *   tsx packages/player/check/through.ts <body> [id,id | shard shards]      one line of JSON per movement with something deeper than a few centimetres
 * Two looks at every moment. `in`: points of the body inside a closed piece of equipment. `through`: points of the equipment inside a limb, for what is too thin to hold a point of the body.
 * Soft things give way, and hands close round what they hold: small numbers are normal. Only the deep ones are worth a look.
 */
import fs from 'node:fs'
import path from 'node:path'
import * as THREE from 'three'
import { Motion } from '../src/files'
import { Body } from '../src/mesh'
import { PARTS, read, root } from '../settle/engine'
import { faces, scene } from '../settle/ground'
import { skin } from '../settle/skin'
import { depths, limbs } from './limbs'
import { closed, inside } from './solid'

const [name, a, b] = process.argv.slice(2)
const body = await Body.read(read(`data/bodies/${name}.mvb`))
const ours = skin(body, { feet: 3, hands: 3, rest: 5 })
const folder = path.join(root, 'data/motions', name[0])
const MOMENTS = 12
const all = fs.readdirSync(folder).map((f) => f.replace('.mvm', '')).sort()
const ids = b ? all.filter((_, i) => i % +b === +a) : a ? a.split(',') : all

const outside = limbs(body)

for (const id of ids) {
  const file = path.join(folder, `${id}.mvm`)
  if (!fs.existsSync(file)) continue
  const motion = await Motion.read(read(file))
  const { header } = motion
  const { stage, close } = await scene(motion, body)
  const { held, turning, moving } = stage as unknown as { held: [unknown, THREE.Object3D][]; turning: THREE.Object3D[]; moving: THREE.Object3D[] }
  const meshes: { mesh: THREE.Mesh; what: string; held: boolean }[] = []
  let still = 0
  for (const o of stage.group.children) {
    if (o === body.mesh) continue
    const isHeld = held.some(([, x]) => x === o)
    const t = turning.indexOf(o)
    const m = moving.indexOf(o)
    const what = isHeld ? 'held:' + header.prop : t >= 0 ? header.rigid![t] : m >= 0 ? 'part' + m : `still${still++}`
    o.traverse((c) => { if ((c as THREE.Mesh).isMesh && !((c as THREE.Mesh).material as THREE.Material).transparent) meshes.push({ mesh: c as THREE.Mesh, what, held: isHeld }) })
  }
  const worst: Record<string, [depth: number, moment: number, where: number[]]> = {}
  const note = (key: string, depth: number, s: number, where: number[]) => { if (depth > (worst[key]?.[0] ?? 0)) worst[key] = [depth, s, where] }
  if (meshes.length)
    for (let s = 0; s < MOMENTS; s++) {
      stage.pose((s / MOMENTS) * motion.frames, { good: 1 })
      stage.group.updateMatrixWorld(true)
      const points: number[] = []
      const whole = new THREE.Box3()
      const [v, w] = [new THREE.Vector3(), new THREE.Vector3()]
      ours.each((x, y, z, part) => { points.push(x, y, z, part); whole.expandByPoint(v.set(x, y, z)) })
      const deep = depths(body, outside)
      for (const { mesh, what, held: isHeld } of meshes) {
        if (!mesh.visible) continue // it is not there at this moment
        const back = mesh.matrixWorld.clone().invert()
        const scales = new THREE.Vector3().setFromMatrixScale(mesh.matrixWorld)
        if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
        if (!mesh.geometry.boundingBox!.clone().applyMatrix4(mesh.matrixWorld).intersectsBox(whole)) continue
        const turnBack = new THREE.Matrix3().setFromMatrix4(back).transpose()
        // The body inside the thing: only the points of the body that are near it.
        const box = mesh.geometry.boundingBox!
        const local: number[] = []
        for (let i = 0; i < points.length; i += 4) {
          v.set(points[i], points[i + 1], points[i + 2]).applyMatrix4(back)
          if (box.containsPoint(v)) local.push(v.x, v.y, v.z, i)
        }
        for (const solid of local.length ? closed(mesh.geometry) : []) {
          let grow: Float32Array | null = null
          const { min, max } = solid.box
          for (let i = 0; i < local.length; i += 4) {
            const [x, y, z, k] = [local[i], local[i + 1], local[i + 2], local[i + 3]]
            if (x < min.x || x > max.x || y < min.y || y > max.y || z < min.z || z > max.z) continue
            const part = PARTS[points[k + 3]]
            if (isHeld && part.startsWith('hand')) continue
            if (solid.planes && !grow) { grow = new Float32Array(solid.planes.length / 4); for (let p = 0; p < grow.length; p++) grow[p] = v.set(solid.planes[4 * p], solid.planes[4 * p + 1], solid.planes[4 * p + 2]).applyMatrix3(turnBack).length() }
            const depth = inside(solid, v.set(x, y, z), grow, scales.x)
            if (depth > 0.006) note(`in ${part} ${what}`, depth, s, [points[k], points[k + 1], points[k + 2]])
          }
        }
        // The thing inside a limb.
        const long = Math.max(...mesh.geometry.boundingBox!.getSize(new THREE.Vector3()).multiply(scales).toArray())
        const { at } = faces(mesh, long)
        const e = mesh.matrixWorld.elements
        for (let i = 0; i < at.length; i += 3) {
          const [px, py, pz] = [at[i], at[i + 1], at[i + 2]]
          const y = e[1] * px + e[5] * py + e[9] * pz + e[13]
          if (y < whole.min.y || y > whole.max.y) continue
          const x = e[0] * px + e[4] * py + e[8] * pz + e[12]
          if (x < whole.min.x || x > whole.max.x) continue
          w.set(x, y, e[2] * px + e[6] * py + e[10] * pz + e[14])
          if (w.z < whole.min.z || w.z > whole.max.z) continue
          deep(w, (l, depth) => { if (depth > 0.02) note(`through ${l.name} ${what}`, depth, s, w.toArray()) })
        }
      }
    }
  close()
  const list = Object.entries(worst).sort((p, q) => q[1][0] - p[1][0]).map(([k, [d, s, w]]) => [k, +(d * 100).toFixed(1), +(s / MOMENTS).toFixed(2), w.map((x) => +x.toFixed(2)).join(' ')])
  if (list.length) console.log(JSON.stringify([id, header.hand, ...list.slice(0, 10)]))
}
