import * as THREE from 'three'
import { bodyFile } from './before'
import type { Motion } from './files'
import { Body, primitive, readEquipment, settle, stretch } from './mesh'
import { sample, type Forms } from './pose'

export type Fetch = (path: string, signal?: AbortSignal) => Promise<ArrayBuffer>

/** Keeps the pieces that many exercises share. */
export class Store {
  private readonly pieces = new Map<string, Promise<THREE.Group>>()
  private readonly bodies = new Map<string, Promise<Body>>()

  constructor(readonly fetch: Fetch) {}

  private keep<T>(map: Map<string, Promise<T>>, key: string, make: () => Promise<T>) {
    let entry = map.get(key)
    if (!entry) {
      entry = make()
      entry.catch(() => map.delete(key)) // a failed download may be tried again
      map.set(key, entry)
    }
    return entry
  }

  body(name: string) {
    return this.keep(this.bodies, name, async () => Body.read(await this.fetch(bodyFile(name))))
  }

  /** Frees every body but this one: only one is on stage. Coming back to another reads its file again, from the copy that the browser kept. */
  only(body: Body) {
    for (const [name, entry] of this.bodies) void entry.then((b) => b !== body && this.bodies.get(name) === entry && this.bodies.delete(name) && b.dispose(), () => {})
  }

  private equipment(name: string) {
    return this.keep(this.pieces, name, async () => readEquipment(await this.fetch(`equipment/${name}.mvb`)))
  }

  async piece(name: string) {
    return (await this.equipment(name)).clone()
  }

  /** Asks for the equipment of a movement while the body is still on its way. */
  ask({ header: { prop, stationary, pieces = [], rigid = [] } }: Motion) {
    for (const name of [prop, stationary, ...pieces.map(([piece]) => piece), ...rigid]) if (name) void this.equipment(name).catch(() => {})
  }
}

/** One body doing one exercise, with everything it holds, sits or lies on. */
export class Stage {
  readonly group = new THREE.Group()
  private readonly held: [side: 'L' | 'R' | null, object: THREE.Object3D][] = []
  private readonly moving: THREE.Mesh[] = []
  private readonly turning: THREE.Object3D[] = []
  /** Bands, floor and water: made for this stage only, unlike the pieces of the store. */
  private readonly own: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial | THREE.MeshStandardMaterial>[] = []

  private constructor(
    readonly motion: Motion,
    readonly body: Body,
  ) {}

  static async build(motion: Motion, body: Body, store: Store) {
    const stage = new Stage(motion, body)
    const { prop, propJoints, stationary, pieces = [], rigid = [], parts = [], water, shadows } = motion.header
    const [moving, fixed, ...machine] = await Promise.all([
      prop ? store.piece(prop) : null,
      stationary ? store.piece(stationary) : null,
      ...[...pieces.map(([name]) => name), ...rigid].map((name) => store.piece(name)),
    ])
    if (fixed) stage.group.add(fixed)
    if (moving) {
      const sides = propJoints?.length ? propJoints.map((j) => j.slice(-1) as 'L' | 'R') : [null]
      sides.forEach((side, i) => stage.held.push([side, i ? moving.clone() : moving]))
      stage.group.add(...stage.held.map(([, o]) => o))
    }
    for (const part of parts) {
      const mesh = primitive(part)
      stage.own.push(mesh)
      if (part.length === 4) stage.moving.push(mesh)
      else stretch(mesh, part, 4)
    }
    machine.forEach((piece, i) => {
      if (i < pieces.length) settle(piece!, pieces[i].slice(1) as number[], 0)
      else stage.turning.push(piece!)
      stage.group.add(piece!)
    })
    if (water) stage.own.push(surface(water))
    else if (shadows) stage.own.push(floor(shadows))
    for (const mesh of stage.own) stage.group.add(mesh)
    return stage
  }

  /** Puts the body on this stage, and the stage in a scene. A body can only be on one stage at a time. */
  mount(scene: THREE.Object3D) {
    this.group.add(this.body.mesh)
    scene.add(this.group)
  }

  pose(frame: number, forms: Forms) {
    if (this.motion.still) return this.body.stand()
    const now = sample(this.motion, frame, forms)
    this.body.figure.pose(now, this.motion.header.hand)
    this.body.update()
    for (const [side, object] of this.held) {
      if (side === null) object.position.copy(now.bar!)
      else {
        const { place, turn } = this.body.figure.hold(side)
        object.position.copy(place)
        object.quaternion.copy(turn)
      }
    }
    this.moving.forEach((mesh, i) => stretch(mesh, now.parts, 6 * i))
    this.turning.forEach((object, i) => settle(object, now.rigid, 7 * i))
  }

  dispose() {
    this.group.removeFromParent()
    for (const { geometry, material } of this.own) {
      geometry.dispose()
      material.map?.dispose()
      material.dispose()
    }
  }
}

/** The surface of a pool: see-through, so the body stays visible above and below it. */
function surface(height: number) {
  const water = new THREE.MeshStandardMaterial({ color: 0x4aa3d8, roughness: 0.15, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.3), water)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.y = height
  mesh.renderOrder = 5
  return mesh
}

/** Soft spots where the body and the machines touch the floor. */
function floor(spots: [number, number, number, number][]) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')!
  for (const [x, z, radius, opacity] of spots) {
    const [cx, cy, r] = [(x + 1.25) * 204.8, (z + 1.25) * 204.8, radius * 204.8]
    const fade = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
    fade.addColorStop(0, `rgba(0, 0, 0, ${opacity * 1.6})`)
    fade.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = fade
    ctx.fillRect(0, 0, 512, 512)
  }
  const map = new THREE.CanvasTexture(canvas)
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.5), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }))
  mesh.rotation.x = -Math.PI / 2
  mesh.renderOrder = -1
  return mesh
}
