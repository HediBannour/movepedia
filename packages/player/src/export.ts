/** Saves the movement as a film, a moving picture, a still picture or a 3D file, on any background or none. Everything is made on the device of the reader. */
/// <reference path="./gifenc.d.ts" />
import * as THREE from 'three'
import { movingPng } from './files-out'
import type { Player } from './player'

export { zip } from './files-out'

export type ExportKind = 'mp4' | 'webm' | 'gif' | 'apng' | 'png' | 'glb'
/** Kinds that can keep a transparent background. */
export const CLEAR: ExportKind[] = ['webm', 'apng', 'png']

export interface ExportOptions {
  kind: ExportKind
  /** Written inside every file that has a place for it: the licence of the body asks for a credit. */
  credit: string
  /** Also written at the bottom of the picture. Without it, the credit must be given next to the picture. */
  signed?: boolean
  /** Any CSS colour, or null for a transparent background. */
  background?: string | null
  /** Colour of the credit. */
  ink?: string
  /** Shorter side, in pixels. */
  size?: number
  shape?: Shape
  progress?: (part: number) => void
}
export type Shape = 'square' | 'wide' | 'tall'

const TYPES: Record<ExportKind, string> = { mp4: 'video/mp4', webm: 'video/webm', gif: 'image/gif', apng: 'image/apng', glb: 'model/gltf-binary', png: 'image/png' }
/** Lets the page breathe between two pictures. */
const breathe = () => new Promise<void>((done) => setTimeout(done))
const even = (n: number) => 2 * Math.round(n / 2)

export async function save(player: Player, options: ExportOptions): Promise<Blob> {
  const make = { mp4: film, webm: film, gif, apng, glb: model, png: still }[options.kind]
  const data = await make(player, options)
  return new Blob([data as BlobPart], { type: TYPES[options.kind] })
}

/** Width and height of the file. Two figures side by side take twice the width of a square. */
export function format(size: number, shape: Shape, sides: number): [number, number] {
  if (shape === 'wide') return [even((size * 16) / 9), even(size)]
  if (shape === 'tall') return [even(size), even((size * 16) / 9)]
  return [even(size * sides), even(size)]
}

/** The figure on its background, with the credit below. */
function easel(player: Player, options: ExportOptions, standard: number) {
  const { credit, signed = true, background = '#d6e7e1', ink = '#12352f', size = standard, shape = 'square' } = options
  const [width, height] = format(size, shape, player.sides)
  const unit = Math.min(width, height)
  const foot = signed ? Math.round(unit * 0.055) : 0
  const copier = player.copier(width, height - foot)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: options.kind === 'gif' })!
  return {
    ...copier,
    canvas,
    ctx,
    draw(frame: number) {
      copier.draw(frame)
      ctx.clearRect(0, 0, width, height)
      if (background) {
        ctx.fillStyle = background
        ctx.fillRect(0, 0, width, height)
      }
      ctx.drawImage(copier.canvas, 0, 0)
      ctx.fillStyle = ink
      if (player.sides === 2) ctx.fillRect(width / 2 - 1, 0, 2, height - foot)
      if (!signed) return
      ctx.font = `600 ${Math.round(unit * 0.024)}px system-ui, sans-serif`
      ctx.textBaseline = 'middle'
      ctx.fillText(credit, unit * 0.025, height - foot / 2, width - unit * 0.05)
    },
  }
}
const picture = async (canvas: HTMLCanvasElement) => {
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'))
  if (!blob) throw new Error('No picture')
  return blob
}

async function still(player: Player, options: ExportOptions) {
  const view = easel(player, options, 1080)
  try {
    view.draw(player.now)
    return await picture(view.canvas)
  } finally {
    view.dispose()
  }
}

async function film(player: Player, options: ExportOptions) {
  const { BufferTarget, CanvasSource, getFirstEncodableVideoCodec, Mp4OutputFormat, Output, QUALITY_HIGH, WebMOutputFormat } = await import('mediabunny')
  const view = easel(player, options, 1080)
  try {
    const { width, height } = view.canvas
    const web = options.kind === 'webm'
    const alpha = options.background === null && web ? 'keep' : 'discard'
    const codec = await getFirstEncodableVideoCodec(web ? ['vp9', 'vp8'] : ['avc', 'hevc', 'vp9', 'av1'], { width, height, quality: QUALITY_HIGH, frameRate: view.fps })
    if (!codec) throw new Error('This browser cannot encode this film')
    const output = new Output({ format: web ? new WebMOutputFormat() : new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() })
    const source = new CanvasSource(view.canvas, { codec, quality: QUALITY_HIGH, alpha })
    output.addVideoTrack(source, { frameRate: view.fps })
    output.setMetadataTags({ comment: options.credit })
    await output.start()
    // Whole repetitions, so that the film loops. A transparent film is made to loop in an application: once is enough.
    const total = (web ? 1 : Math.max(1, Math.ceil((6 * view.fps) / view.frames))) * view.frames
    for (let i = 0; i < total; i++) {
      view.draw(i)
      await source.add(i / view.fps, 1 / view.fps)
      if (i % 4 === 0) {
        options.progress?.(i / total)
        await breathe()
      }
    }
    await output.finalize()
    if (!output.target.buffer) throw new Error('No film')
    return output.target.buffer
  } finally {
    view.dispose()
  }
}

/** Fifteen pictures a second are enough for a moving picture. */
const few = (view: { frames: number; fps: number }) => Math.max(8, Math.round((view.frames / view.fps) * 15))

async function apng(player: Player, options: ExportOptions) {
  const view = easel(player, options, 480)
  try {
    const count = few(view)
    const pictures: Uint8Array[] = []
    for (let i = 0; i < count; i++) {
      view.draw((i / count) * view.frames)
      pictures.push(new Uint8Array(await (await picture(view.canvas)).arrayBuffer()))
      options.progress?.(i / count)
    }
    return movingPng(pictures, Math.round((1000 * view.frames) / view.fps / count), options.credit)
  } finally {
    view.dispose()
  }
}

async function gif(player: Player, options: ExportOptions) {
  const { applyPalette, GIFEncoder, quantize } = await import('gifenc')
  const view = easel(player, options, 480)
  try {
    const { width, height } = view.canvas
    const read = (frame: number) => (view.draw(frame), view.ctx.getImageData(0, 0, width, height).data)
    const count = few(view)
    // One set of colours for the whole movement: no flicker, smaller file.
    const samples = [0, 0.33, 0.66].map((t) => read(t * view.frames))
    const mixed = new Uint8ClampedArray(samples.reduce((n, x) => n + x.length, 0))
    samples.forEach((x, i) => mixed.set(x, i * samples[0].length))
    const palette = quantize(mixed, 128)
    const file = GIFEncoder()
    for (let i = 0; i < count; i++) {
      const pixels = applyPalette(read((i / count) * view.frames), palette)
      file.writeFrame(pixels, width, height, { palette: i ? undefined : palette, delay: Math.round((view.frames / view.fps / count) * 100) * 10 })
      if (i % 2 === 0) {
        options.progress?.(i / count)
        await breathe()
      }
    }
    file.finish()
    return file.bytes()
  } finally {
    view.dispose()
  }
}

/** A 3D file (glTF) with the body, the equipment and the movement, for Blender, game engines and web viewers. */
async function model(player: Player, options: ExportOptions) {
  const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js')
  const on = player.scenery
  if (!on) throw new Error('Nothing is loaded')
  const { stage, motion, body, form } = on
  const { geometry, bones: rest, inverses } = body.plain()
  const root = new THREE.Group()
  root.name = `movepedia-${motion.header.id}`
  root.userData = { credit: options.credit }
  const bones = rest.map((b) => Object.assign(new THREE.Bone(), { name: `body_${b.name}` }))
  const figure = new THREE.SkinnedMesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0 }))
  figure.name = 'body'
  root.add(...bones, figure)

  // Everything of the stage that is a solid thing, with its own path if it moves.
  const things: { from: THREE.Object3D; to: THREE.Object3D }[] = []
  for (const from of stage.group.children) {
    if (from === body.mesh || from.renderOrder !== 0) continue
    const to = from.clone(true)
    to.name = `equipment_${things.length + 1}`
    to.traverse((o) => {
      if (o instanceof THREE.Mesh) o.geometry = solid(o.geometry)
    })
    things.push({ from, to })
    root.add(to)
  }
  const frames = motion.frames
  const times = Float32Array.from({ length: frames + 1 }, (_, i) => i / motion.header.fps)
  const paths = (n: number) => Array.from({ length: n }, () => ({ place: new Float32Array(3 * (frames + 1)), turn: new Float32Array(4 * (frames + 1)), size: new Float32Array(3 * (frames + 1)) }))
  const [bonePaths, thingPaths] = [paths(bones.length), paths(things.length)]
  const last = new THREE.Quaternion()
  const note = (path: ReturnType<typeof paths>[number], i: number, place: THREE.Vector3, turn: THREE.Quaternion, size?: THREE.Vector3) => {
    const q = turn.clone().normalize()
    if (i && last.fromArray(path.turn, 4 * (i - 1)).dot(q) < 0) q.set(-q.x, -q.y, -q.z, -q.w)
    place.toArray(path.place, 3 * i)
    q.toArray(path.turn, 4 * i)
    size?.toArray(path.size, 3 * i)
  }
  for (let i = 0; i <= frames; i++) {
    stage.pose(i % frames, { [form]: 1 })
    body.figure.bones.forEach((b, k) => note(bonePaths[k], i, b.place, b.turn))
    things.forEach(({ from }, k) => note(thingPaths[k], i, from.position, from.quaternion, from.visible ? from.scale : from.scale.clone().setScalar(1e-4)))
    if (i % 20 === 0) {
      options.progress?.((0.6 * i) / frames)
      await breathe()
    }
  }
  const still = (values: Float32Array, n: number) => values.every((v, i) => Math.abs(v - values[i % n]) < 1e-5)
  const tracks: THREE.KeyframeTrack[] = []
  const follow = (name: string, target: THREE.Object3D, path: ReturnType<typeof paths>[number], sizes: boolean) => {
    target.position.fromArray(path.place)
    target.quaternion.fromArray(path.turn)
    if (sizes) target.scale.fromArray(path.size)
    if (!still(path.place, 3)) tracks.push(new THREE.VectorKeyframeTrack(`${name}.position`, times, path.place))
    if (!still(path.turn, 4)) tracks.push(new THREE.QuaternionKeyframeTrack(`${name}.quaternion`, times, path.turn))
    if (sizes && !still(path.size, 3)) tracks.push(new THREE.VectorKeyframeTrack(`${name}.scale`, times, path.size))
  }
  bones.forEach((b, k) => follow(b.name, b, bonePaths[k], false))
  things.forEach(({ to }, k) => follow(to.name, to, thingPaths[k], true))
  figure.bind(new THREE.Skeleton(bones, inverses), new THREE.Matrix4())
  root.updateMatrixWorld(true)
  const clip = new THREE.AnimationClip(form === 'good' ? motion.header.id : `${motion.header.id}-${form}`, frames / motion.header.fps, tracks)
  options.progress?.(0.7)
  const file = await new GLTFExporter().parseAsync(root, { binary: true, animations: [clip], onlyVisible: false })
  geometry.dispose()
  if (!(file instanceof ArrayBuffer)) throw new Error('No 3D file')
  return file
}

/** Packed points become plain numbers, which every program reads. */
function solid(from: THREE.BufferGeometry) {
  const geometry = new THREE.BufferGeometry()
  geometry.setIndex(from.index)
  for (const name of ['position', 'normal', 'color']) {
    if (!from.hasAttribute(name)) continue
    const own = from.getAttribute(name)
    const values = new Float32Array(own.count * 3)
    for (let i = 0; i < own.count; i++) {
      values.set([own.getX(i), own.getY(i), own.getZ(i)], 3 * i)
      if (name !== 'normal') continue
      const length = Math.hypot(values[3 * i], values[3 * i + 1], values[3 * i + 2]) || 1
      for (let c = 0; c < 3; c++) values[3 * i + c] /= length
    }
    geometry.setAttribute(name, new THREE.BufferAttribute(values, 3))
  }
  return geometry
}
