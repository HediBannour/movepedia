/**
 * What is held against what stands still: a bar in the middle of a bench, a plate in a rack, a dumbbell in the floor.
 *   tsx packages/player/check/across.ts <body> [id,id | shard shards]      one line of JSON per movement with something deeper than 1 cm
 * A bar that lies in its rack touches it, a bag that is dropped gives way: small numbers are normal.
 */
import fs from 'node:fs'
import path from 'node:path'
import * as THREE from 'three'
import { Motion } from '../src/files'
import { Body } from '../src/mesh'
import { read, root } from '../settle/engine'
import { faces, scene } from '../settle/ground'
import { closed, inside } from './solid'

const [name, a, b] = process.argv.slice(2)
const body = await Body.read(read(`data/bodies/${name}.mvb`))
const folder = path.join(root, 'data/motions', name[0])
const MOMENTS = 12
const LEAST = 0.01
const all = fs.readdirSync(folder).map((f) => f.replace('.mvm', '')).sort()
const ids = b ? all.filter((_, i) => i % +b === +a) : a ? a.split(',') : all

/** The meshes of a thing that are seen, with their size and their place now. */
const seen = (thing: THREE.Object3D) => {
  const out: THREE.Mesh[] = []
  thing.traverse((o) => { if (o instanceof THREE.Mesh && !(o.material as THREE.Material).transparent) out.push(o) })
  return out
}
const box = (mesh: THREE.Mesh) => {
  if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
  return mesh.geometry.boundingBox!.clone().applyMatrix4(mesh.matrixWorld)
}

for (const id of ids) {
  const file = path.join(folder, `${id}.mvm`)
  if (!fs.existsSync(file)) continue
  const motion = await Motion.read(read(file))
  const { prop, rigid = [], water } = motion.header
  const { stage, held, close } = await scene(motion, body)
  const { turning, moving } = stage as unknown as { turning: THREE.Object3D[]; moving: THREE.Object3D[] }
  // The lever of a machine turns inside its frame, and what somebody stands on lies on the floor.
  const loose = [...held.map(([, thing]) => ({ thing, what: prop ?? 'held' })), ...turning.map((thing, i) => ({ thing, what: rigid[i] })).filter(({ what }) => !what.startsWith('gym-'))]
  const still = stage.group.children.filter((o) => o !== body.mesh && !moving.includes(o) && !turning.includes(o) && !held.some(([, x]) => x === o)).flatMap(seen)
  const worst: Record<string, [depth: number, moment: number, where: number[]]> = {}
  const note = (key: string, depth: number, s: number, p: THREE.Vector3) => { if (depth > (worst[key]?.[0] ?? LEAST)) worst[key] = [depth, s, p.toArray()] }
  if (loose.length && !water)
    for (let s = 0; s < MOMENTS; s++) {
      stage.pose((s / MOMENTS) * motion.frames, { good: 1 })
      stage.group.updateMatrixWorld(true)
      const stands = still.map((mesh) => ({ mesh, box: box(mesh) }))
      for (const { thing, what } of loose) for (const mesh of seen(thing)) {
        if (!mesh.visible || !thing.visible) continue
        const around = box(mesh)
        const near = stands.filter((o) => o.box.intersectsBox(around))
        if (!near.length && around.min.y > -LEAST) continue
        const scale = new THREE.Vector3().setFromMatrixScale(mesh.matrixWorld)
        const { at } = faces(mesh, Math.max(...mesh.geometry.boundingBox!.getSize(new THREE.Vector3()).multiply(scale).toArray()))
        const points = Array.from({ length: at.length / 3 }, (_, i) => new THREE.Vector3().fromArray(at, 3 * i).applyMatrix4(mesh.matrixWorld))
        for (const p of points) if (p.y < -LEAST) note(`${what} floor`, -p.y, s, p)
        for (const other of near) {
          const back = other.mesh.matrixWorld.clone().invert()
          const grow = new THREE.Matrix3().setFromMatrix4(back).transpose()
          const scales = new THREE.Vector3().setFromMatrixScale(other.mesh.matrixWorld)
          for (const solid of closed(other.mesh.geometry)) {
            const by = solid.planes && Float32Array.from({ length: solid.planes.length / 4 }, (_, k) => new THREE.Vector3().fromArray(solid.planes!, 4 * k).applyMatrix3(grow).length())
            for (const p of points) {
              const q = p.clone().applyMatrix4(back)
              if (!solid.box.containsPoint(q)) continue
              const depth = inside(solid, q, by ?? null, scales.x)
              if (depth > LEAST) note(`${what} still${still.indexOf(other.mesh)}`, depth, s, p)
            }
          }
        }
      }
    }
  close()
  const list = Object.entries(worst).sort((p, q) => q[1][0] - p[1][0]).map(([key, [depth, s, where]]) => [key, +(100 * depth).toFixed(1), +(s / MOMENTS).toFixed(2), where.map((x) => +x.toFixed(2)).join(' ')])
  if (list.length) console.log(JSON.stringify([id, ...list]))
}
