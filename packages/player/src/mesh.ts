import * as THREE from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { readMesh, type MeshDecoder, type MeshHeader, type Vec3 } from './files'
import { Figure, type Skeleton } from './pose'

export interface Structure {
  id: string
  base?: string
  cell: number
  layer: 'muscles' | 'bones' | 'connective' | 'shell'
  side?: 'left' | 'right'
  group?: string
  names: Record<string, string>
}

export interface BodyHeader extends MeshHeader, Skeleton {
  body: string
  height: number
  structures: Structure[]
  /** Parts of a muscle that lie over deeper ones have a cell of their own, so that work underneath can show through. */
  patches: [cell: number, covering: string, deep: string[]][]
  groups: { id: string; names?: Record<string, string>; structures: string[] }[]
  layerColors: Record<string, Vec3>
  attribution: string
  license: string
}

export interface EquipmentHeader extends MeshHeader {
  colors: number[]
}

const decoder = MeshoptDecoder as unknown as MeshDecoder
const CELLS = 512

/** Positions are stored as 16-bit steps inside a box. */
function place(target: THREE.Object3D, header: MeshHeader) {
  target.position.fromArray(header.min)
  target.scale.setScalar(header.size)
}

/** Where muscles lie over each other, the highest rank shows. */
export type Paint = { color: THREE.ColorRepresentation; alpha?: number; hatch?: boolean; rank?: number }

/** One body: 261 structures in a single mesh. Each structure takes its colour from one texel. */
export class Body {
  readonly mesh: THREE.SkinnedMesh
  readonly figure: Figure
  private readonly bones: THREE.Bone[]
  private readonly table = new Uint8Array(CELLS * 2 * 4)
  private readonly palette: THREE.DataTexture
  private readonly picker: THREE.ShaderMaterial

  private constructor(
    readonly header: BodyHeader,
    index: Uint32Array,
    streams: Record<string, Uint16Array | Int8Array | Uint8Array>,
  ) {
    const n = header.count
    const geometry = new THREE.BufferGeometry()
    const position = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) position[3 * i + c] = header.min[c] + (streams.pos[4 * i + c] / 65535) * header.size
    geometry.setAttribute('position', new THREE.BufferAttribute(position, 3))
    geometry.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(streams.nor, 4), 3, 0, true))
    geometry.setAttribute('skinIndex', new THREE.BufferAttribute(streams.joints, 4))
    geometry.setAttribute('skinWeight', new THREE.BufferAttribute(streams.weights, 4, true))
    const paint = new Float32Array(n * 2)
    for (let i = 0; i < n; i++) {
      paint[2 * i] = streams.paint[2 * i]
      paint[2 * i + 1] = streams.paint[2 * i + 1] / 255
    }
    geometry.setAttribute('paint', new THREE.BufferAttribute(paint, 2))
    geometry.setIndex(new THREE.BufferAttribute(n < 65536 ? Uint16Array.from(index) : index, 1))

    this.palette = new THREE.DataTexture(this.table, CELLS, 2, THREE.RGBAFormat)
    this.palette.colorSpace = THREE.NoColorSpace
    this.palette.minFilter = this.palette.magFilter = THREE.NearestFilter
    this.mesh = new THREE.SkinnedMesh(geometry, this.material())
    this.mesh.frustumCulled = false
    this.bones = header.bones.map((b) => {
      const bone = new THREE.Bone()
      bone.name = b.name
      bone.matrixAutoUpdate = bone.matrixWorldAutoUpdate = false
      return bone
    })
    const inverse = header.bones.map((b) => new THREE.Matrix4().makeTranslation(-b.at[0], -b.at[1], -b.at[2]))
    this.mesh.bind(new THREE.Skeleton(this.bones, inverse), new THREE.Matrix4())
    this.figure = new Figure(header)
    this.picker = this.pickMaterial()
    this.reset()
  }

  static async read(data: ArrayBuffer) {
    const { header, index, streams } = await readMesh<BodyHeader>(data, decoder)
    return new Body(header, index, streams)
  }

  /** A second copy that shares the mesh data but moves on its own. */
  twin() {
    const copy = Object.create(Body.prototype) as Body
    const bones = this.bones.map((b) => b.clone(false))
    bones.forEach((b) => (b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false))
    const mesh = new THREE.SkinnedMesh(this.mesh.geometry, this.mesh.material)
    mesh.frustumCulled = false
    mesh.bind(new THREE.Skeleton(bones, this.mesh.skeleton.boneInverses), new THREE.Matrix4())
    return Object.assign(copy, { header: this.header, table: this.table, palette: this.palette, picker: this.picker, bones, mesh, figure: new Figure(this.header) })
  }

  /** The body as plain 3D data, with its colours in the points: for files that other programs open. */
  plain() {
    const from = this.mesh.geometry
    const n = this.header.count
    const color = new Float32Array(n * 3)
    const paint = from.getAttribute('paint')
    const normal = from.getAttribute('normal')
    const flat = new Float32Array(n * 3)
    const [tone, light] = [new THREE.Color(), new THREE.Color(0.86, 0.86, 0.86)]
    for (let i = 0; i < n; i++) {
      const cell = paint.getX(i)
      tone.setRGB(this.table[4 * cell] / 255, this.table[4 * cell + 1] / 255, this.table[4 * cell + 2] / 255, THREE.SRGBColorSpace)
      if (this.table[4 * (CELLS + cell)]) tone.lerp(light, 0.3) // hatching becomes a lighter tone
      tone.multiplyScalar(0.35 + 0.65 * paint.getY(i)).toArray(color, 3 * i)
      const [x, y, z] = [normal.getX(i), normal.getY(i), normal.getZ(i)]
      const length = Math.hypot(x, y, z) || 1
      flat.set([x / length, y / length, z / length], 3 * i)
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setIndex(from.index)
    for (const name of ['position', 'skinIndex', 'skinWeight']) geometry.setAttribute(name, from.getAttribute(name))
    geometry.setAttribute('normal', new THREE.BufferAttribute(flat, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(color, 3))
    return { geometry, bones: this.header.bones, inverses: this.mesh.skeleton.boneInverses }
  }

  /** Copies the solved bones to the graphics card. */
  update() {
    this.figure.bones.forEach(({ turn, place }, i) => this.bones[i].matrixWorld.makeRotationFromQuaternion(turn).setPosition(place))
  }

  /** The pose in which the body was modelled. */
  stand() {
    this.figure.stand()
    this.update()
  }

  private set(cell: number, { color, alpha = 1, hatch = false }: Paint) {
    const c = new THREE.Color(color).convertLinearToSRGB()
    this.table.set([c.r * 255, c.g * 255, c.b * 255, alpha * 255], 4 * cell)
    this.table[4 * (CELLS + cell)] = hatch ? 255 : 0
    this.palette.needsUpdate = true
  }

  /** Gives every structure its look. */
  paint(look: (s: Structure) => Paint) {
    const looks = new Map(this.header.structures.map((s) => [s.id, look(s)]))
    for (const s of this.header.structures) this.set(s.cell, looks.get(s.id)!)
    for (const [cell, covering, deep] of this.header.patches) {
      const top = looks.get(covering)!
      const below = deep.map((id) => looks.get(id)!).filter((p) => (p.rank ?? 0) > (top.rank ?? 0) && (top.alpha ?? 1) === 1)
      this.set(cell, below.sort((a, b) => b.rank! - a.rank!)[0] ?? top)
    }
  }

  reset() {
    this.paint((s) => ({ color: new THREE.Color().setRGB(...(this.header.layerColors[s.layer].map((x) => x / 255) as Vec3), THREE.SRGBColorSpace) }))
  }

  private material() {
    const material = new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0 })
    material.onBeforeCompile = (shader) => {
      shader.uniforms.palette = { value: this.palette }
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec2 paint;\nflat varying float vCell;\nvarying float vShade;\nvarying vec3 vRest;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCell = paint.x;\nvShade = paint.y;\nvRest = position;')
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform sampler2D palette;
          flat varying float vCell;
          varying float vShade;
          varying vec3 vRest;
          float screen(vec2 p) {
            ivec2 q = ivec2(p) & 3;
            int bayer[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
            return (float(bayer[q.y * 4 + q.x]) + 0.5) / 16.0;
          }`,
        )
        .replace(
          '#include <map_fragment>',
          `ivec2 cell = ivec2(int(vCell + 0.5), 0);
          vec4 look = texelFetch(palette, cell, 0);
          if (look.a < 0.99 && look.a < screen(gl_FragCoord.xy)) discard;
          vec3 tone = pow(look.rgb, vec3(2.2));
          float hatch = texelFetch(palette, cell + ivec2(0, 1), 0).r;
          if (hatch > 0.5) {
            float line = fract((vRest.x + vRest.y + vRest.z) * 55.0);
            tone = mix(tone, vec3(0.93), 0.62 * smoothstep(0.5, 0.58, line) * (1.0 - smoothstep(0.92, 1.0, line)));
          }
          diffuseColor.rgb = tone * mix(0.35, 1.0, vShade);`,
        )
    }
    return material
  }

  private pickMaterial() {
    return new THREE.ShaderMaterial({
      uniforms: { palette: { value: this.palette } },
      vertexShader: `#include <common>\n#include <skinning_pars_vertex>\nattribute vec2 paint; flat varying float vCell;
        void main() { vCell = paint.x;\n#include <skinbase_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\n#include <project_vertex>\n}`,
      fragmentShader: `uniform sampler2D palette; flat varying float vCell;
        void main() { int c = int(vCell + 0.5); if (texelFetch(palette, ivec2(c, 0), 0).a < 0.5) discard; gl_FragColor = vec4(float(c & 255) / 255.0, float(c >> 8) / 255.0, 1.0, 1.0); }`,
    })
  }

  /** The structure under a point of the canvas, drawn by the graphics card as one pixel of names. */
  pick(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, x: number, y: number, width: number, height: number): Structure | null {
    const target = new THREE.WebGLRenderTarget(1, 1)
    const scene = new THREE.Scene()
    const parent = this.mesh.parent
    const own = this.mesh.material
    const background = renderer.getClearColor(new THREE.Color())
    const alpha = renderer.getClearAlpha()
    camera.setViewOffset(width, height, x, y, 1, 1)
    this.mesh.material = this.picker
    scene.add(this.mesh)
    renderer.setRenderTarget(target)
    renderer.setClearColor(0, 0)
    renderer.clear()
    renderer.render(scene, camera)
    const pixel = new Uint8Array(4)
    renderer.readRenderTargetPixels(target, 0, 0, 1, 1, pixel)
    renderer.setRenderTarget(null)
    renderer.setClearColor(background, alpha)
    camera.clearViewOffset()
    this.mesh.material = own
    parent?.add(this.mesh)
    target.dispose()
    if (!pixel[2]) return null
    const cell = pixel[0] + 256 * pixel[1]
    const covering = this.header.patches.find(([c]) => c === cell)?.[1]
    return this.header.structures.find((s) => s.cell === cell || s.id === covering) ?? null
  }

  dispose() {
    this.mesh.geometry.dispose()
    ;(this.mesh.material as THREE.Material).dispose()
    this.picker.dispose()
    this.palette.dispose()
    this.mesh.skeleton.dispose()
  }
}

const STEEL = [0xd4dcde, 0xbac1c2]

/** A bench, a weight or a part of a machine. */
export async function readEquipment(data: ArrayBuffer) {
  const { header, index, streams } = await readMesh<EquipmentHeader>(data, decoder)
  const n = header.count
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(streams.pos, 4), 3, 0, true))
  geometry.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(streams.nor, 4), 3, 0, true))
  const color = new Float32Array(n * 3)
  const tones = header.colors.map((c) => new THREE.Color(c))
  for (let i = 0; i < n; i++) tones[streams.nor[4 * i + 3]].toArray(color, 3 * i)
  geometry.setAttribute('color', new THREE.BufferAttribute(color, 3))
  geometry.setIndex(new THREE.BufferAttribute(n < 65536 ? Uint16Array.from(index) : index, 1))
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide }))
  place(mesh, header)
  const holder = new THREE.Group()
  holder.add(mesh)
  return holder
}

/** Bands, cables and simple benches are cylinders, boxes and balls between two points. */
export function primitive([shape, width, depth, color]: number[]) {
  const geometry = shape === 0 ? new THREE.CylinderGeometry(0.5, 0.5, 1, 24) : shape === 1 ? new THREE.BoxGeometry() : new THREE.SphereGeometry(0.5, 24, 16)
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: STEEL.includes(color) ? 0.35 : 0.72 }))
  mesh.scale.set(width, 1, depth)
  return mesh
}

const UP = new THREE.Vector3(0, 1, 0)

export function stretch(mesh: THREE.Object3D, ends: ArrayLike<number>, at: number) {
  const tail = new THREE.Vector3(ends[at], ends[at + 1], ends[at + 2])
  const head = new THREE.Vector3(ends[at + 3], ends[at + 4], ends[at + 5])
  const length = tail.distanceTo(head)
  mesh.visible = length > 1e-4
  if (!mesh.visible) return
  mesh.position.lerpVectors(tail, head, 0.5)
  mesh.scale.y = length
  mesh.quaternion.setFromUnitVectors(UP, head.sub(tail).divideScalar(length))
}

export function settle(object: THREE.Object3D, at: ArrayLike<number>, i: number) {
  object.position.set(at[i], at[i + 1], at[i + 2])
  object.quaternion.set(at[i + 3], at[i + 4], at[i + 5], at[i + 6]).normalize()
}
