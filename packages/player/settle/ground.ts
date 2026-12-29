/** What a body can stand, sit or lie on: the floor, and the upper faces of the equipment of a movement. */
import * as THREE from 'three'
import type { Motion } from '../src/files'
import type { Body } from '../src/mesh'
import { Stage, Store } from '../src/stage'
import { PARTS, read } from './engine'

const CELL = 0.02
const ROW = 4096
const AROUND = [[1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]]
/** Points about one centimetre apart on the faces of a mesh, with the direction in which the face looks. They are found once, and moved with the mesh. */
const known = new WeakMap<THREE.BufferGeometry, { at: Float32Array; facing: Float32Array }>()
export function faces(mesh: THREE.Mesh, longest: number) {
  const old = known.get(mesh.geometry)
  if (old) return old
  const { index, attributes, boundingBox } = mesh.geometry
  // Boxes and rods are drawn from one shape of size 1 that is stretched.
  const own = Math.max(...boundingBox!.getSize(new THREE.Vector3()).toArray())
  const step = (CELL * 0.6 * own) / longest
  // One number for each cube of the size of a step and each direction: a text would take ten times as long.
  const seen = new Set<number>()
  const [at, facing]: number[][] = [[], []]
  const [a, b, c, n] = [0, 1, 2, 3].map(() => new THREE.Vector3())
  const count = index ? index.count : attributes.position.count
  const place = (x: number) => Math.round(x / step) + 2048
  for (let t = 0; t < count; t += 3) {
    const get = (v: THREE.Vector3, k: number) => v.fromBufferAttribute(attributes.position, index ? index.getX(t + k) : t + k)
    get(a, 0), get(b, 1), get(c, 2)
    b.sub(a), c.sub(a)
    n.crossVectors(b, c)
    if (n.length() < 1e-9) continue
    n.normalize()
    const way = (Math.round(n.x * 2) + 2) * 25 + (Math.round(n.y * 2) + 2) * 5 + Math.round(n.z * 2) + 2
    const steps = Math.min(200, Math.ceil(Math.max(b.length(), c.length(), b.distanceTo(c)) / step))
    for (let i = 0; i <= steps; i++) {
      const u = i / steps
      const [x0, y0, z0] = [a.x + u * b.x, a.y + u * b.y, a.z + u * b.z]
      for (let j = 0; j <= steps - i; j++) {
        const v = j / steps
        const [x, y, z] = [x0 + v * c.x, y0 + v * c.y, z0 + v * c.z]
        const key = ((place(x) * 4096 + place(y)) * 4096 + place(z)) * 125 + way
        if (seen.has(key)) continue
        seen.add(key)
        at.push(x, y, z)
        facing.push(n.x, n.y, n.z)
      }
    }
  }
  const made = { at: Float32Array.from(at), facing: Float32Array.from(facing) }
  known.set(mesh.geometry, made)
  return made
}

class Ground {
  private readonly cells = new Map<number, number[]>()
  private readonly found: Record<number, Map<number, number[]>> = {}
  constructor(private readonly below: Ground | null = null) {}

  private key(x: number, z: number) {
    return Math.floor(x / CELL) * ROW + Math.floor(z / CELL)
  }

  add(mesh: THREE.Mesh) {
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
    // A rod or a lever is too thin to carry anybody.
    const size = mesh.geometry.boundingBox!.getSize(new THREE.Vector3()).multiply(new THREE.Vector3().setFromMatrixScale(mesh.matrixWorld)).toArray().sort((x, y) => x - y)
    if (size[1] < 0.075) return
    const e = mesh.matrixWorld.elements
    const { at, facing } = faces(mesh, size[2])
    for (let i = 0; i < at.length; i += 3) {
      const [nx, ny, nz] = [facing[i], facing[i + 1], facing[i + 2]]
      const up = e[1] * nx + e[5] * ny + e[9] * nz
      if (Math.abs(up) < 0.3 * Math.hypot(e[0] * nx + e[4] * ny + e[8] * nz, up, e[2] * nx + e[6] * ny + e[10] * nz)) continue // stands upright, or nearly
      const [px, py, pz] = [at[i], at[i + 1], at[i + 2]]
      const y = e[1] * px + e[5] * py + e[9] * pz + e[13]
      const key = this.key(e[0] * px + e[4] * py + e[8] * pz + e[12], e[2] * px + e[6] * py + e[10] * pz + e[14])
      const list = this.cells.get(key)
      if (!list) this.cells.set(key, [y])
      else if (!list.some((h) => Math.abs(h - y) < 0.006)) list.push(y)
    }
  }

  /** Heights of a cell that can carry somebody. Nobody stands or sits on a bar, a lever or the edge of a pad: the thing must go on for `broad` cells around, on most sides. */
  private wide(key: number, broad: number) {
    const cache = (this.found[broad] ??= new Map<number, number[]>())
    let list = cache.get(key)
    if (list) return list
    list = (this.cells.get(key) ?? []).filter((h) => {
      let n = 0
      for (const [i, j] of AROUND) if (this.cells.get(key + Math.round(i * broad) * ROW + Math.round(j * broad))?.some((o) => Math.abs(o - h) < 0.017 * Math.max(broad, 2.8))) n++
      return n >= 5
    })
    cache.set(key, list)
    return list
  }

  /** Height of the highest thing under a point: the floor is at 0. A point that has sunk less than `deep` into something is still on it. */
  under(x: number, y: number, z: number, deep = 0.06, broad = 3): number {
    let best = this.below ? this.below.under(x, y, z, deep, broad) : 0
    if (this.cells.size) for (const h of this.wide(this.key(x, z), broad)) if (h <= y + deep && h > best) best = h
    return best
  }
}
export type { Ground }

/** How far a thing must go on around each part before it carries it: a shin rests on a bench, not on the roller that holds it, a thigh on a chair, not on a saddle. */
export const BROAD = PARTS.map((p) => (/^(shin|thigh)/.test(p) ? 5 : 3))

const store = new Store(async (f) => read('data/' + f))
/** Of all things that move by themselves, those on which somebody stands, sits or lies. The others are held, worn, thrown, pulled or pushed: a plate on the back is not a floor. */
const CARRY = /^(foam-roller|massage-ball|(rocker|wobble)-board|skateboard|skate-|ski-|gym-(treadmill|stair-climber|air-bike|rower|leg-press|hack-squat|pendulum-squat))/

/** A movement with its equipment, without a screen. Cables and bands carry nobody: they are left out of the ground. */
export async function scene(motion: Motion, body: Body) {
  delete motion.header.shadows // they need a canvas
  const stage = await Stage.build(motion, body, store)
  stage.mount(new THREE.Scene())
  const { held, turning, moving } = stage as unknown as { held: [unknown, THREE.Object3D][]; turning: THREE.Object3D[]; moving: THREE.Object3D[] }
  const [still, live]: THREE.Mesh[][] = [[], []]
  const pushed = new Set(turning.filter((_, i) => !CARRY.test(motion.header.rigid![i])))
  for (const o of stage.group.children) {
    if (o === body.mesh || moving.includes(o) || pushed.has(o) || held.some(([, x]) => x === o)) continue
    o.traverse((m) => {
      if ((m as THREE.Mesh).isMesh && !((m as THREE.Mesh).material as THREE.Material).transparent) (turning.includes(o) ? live : still).push(m as THREE.Mesh)
    })
  }
  let fixed: Ground | null = null
  return {
    stage,
    /** What the hands hold: with the hand that it follows, or null for a bar in both. */
    held: held as ['L' | 'R' | null, THREE.Object3D][],
    /** The ground at the moment that the stage shows now. */
    ground() {
      stage.group.updateMatrixWorld(true)
      if (!fixed) {
        fixed = new Ground()
        for (const m of still) fixed.add(m)
      }
      if (!live.length) return fixed
      const now = new Ground(fixed)
      for (const m of live) now.add(m)
      return now
    },
    close() {
      stage.group.remove(body.mesh)
      stage.dispose()
    },
  }
}
