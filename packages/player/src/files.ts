/** Reads the two binary formats of Movepedia: motions (MVM1) and meshes (MVB1). See docs/FORMATS.md. */
import { ungzip } from './inflate'

export type Vec3 = [number, number, number]

export interface Framing {
  center: Vec3
  from: Vec3
  height: number
  width: number
  radius?: number
}

export interface MotionHeader {
  id: string
  sex: 'male' | 'female'
  /** Shape of the hands: closed round a bar, open, or flat on the floor. */
  hand: 'grip' | 'overhead' | 'palm' | 'palm-flat'
  fps: number
  /** Form ("good" or a mistake) to the key of its arrays. */
  forms: Record<string, string>
  prop?: string
  propJoints?: string[]
  stationary?: string
  pieces?: [string, number, number, number, number, number, number, number][]
  rigid?: string[]
  parts?: number[][]
  water?: number
  /** What the hands hold moves with the body: a bar, dumbbells. Otherwise the hands stay where they are when the hips are moved by `up`. */
  free?: boolean
  /** The feet are held under rollers: they stay there when the hips are moved. */
  hooked?: boolean
  camera: Framing
  /** Three moments that tell the most, in the order of the film, from 0 to 1. */
  moments?: [number, number, number]
  /** The moment to show when nothing moves: the bottom of a squat, the top of a jump. */
  peak?: number
  guides?: Record<string, Framing>
  bounds?: [Vec3, Vec3]
  shadows?: [number, number, number, number][]
  layout: Record<string, [at: number, rows: number, columns: number]>
}

export const JOINTS = [
  'pelvis', 'chest', 'head',
  'thighL', 'shinL', 'footL', 'upperL', 'fore0L', 'fore1L', 'fore2L', 'gripL',
  'thighR', 'shinR', 'footR', 'upperR', 'fore0R', 'fore1R', 'fore2R', 'gripR',
] as const

export const LENGTH = 1 / 5000
export const TURN = 1 / 32767

export async function gunzip(data: ArrayBuffer): Promise<ArrayBuffer> {
  const head = new Uint8Array(data, 0, 2)
  // A server may already have unpacked the file on the way.
  if (head[0] !== 0x1f || head[1] !== 0x8b) return data
  if (typeof DecompressionStream === 'undefined') return ungzip(new Uint8Array(data)).buffer
  const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Response(stream).arrayBuffer()
}

function open(data: ArrayBuffer, magic: string) {
  const view = new DataView(data)
  const name = String.fromCharCode(...new Uint8Array(data, 0, 4))
  if (name !== magic) throw new Error(`Expected a ${magic} file, got "${name}"`)
  const length = view.getUint32(4, true)
  if (8 + length > data.byteLength) throw new Error('Damaged file')
  return { header: JSON.parse(new TextDecoder().decode(new Uint8Array(data, 8, length))), start: 8 + length }
}

export interface Track {
  rows: number
  columns: number
  data: Int16Array
}

export class Motion {
  private readonly tracks = new Map<string, Track>()

  constructor(
    readonly header: MotionHeader,
    private readonly bytes: Uint8Array,
  ) {}

  static async read(data: ArrayBuffer) {
    const raw = await gunzip(data)
    const { header, start } = open(raw, 'MVM1')
    return new Motion(header, new Uint8Array(raw, start))
  }

  /** A body that stands and does nothing: to look at, and to choose a muscle on. */
  static still() {
    const camera: Framing = { center: [0, 0.89, 0], height: 1.86, width: 1.1, from: [0, 0.1, 1] }
    const motion = new Motion({ id: 'still', sex: 'male', hand: 'overhead', fps: 30, forms: { good: 'good' }, camera, shadows: [[0, 0.02, 0.5, 0.16]], layout: { depth: [0, 1, 0] } }, new Uint8Array())
    motion.still = true
    return motion
  }

  still = false

  get frames() {
    return this.header.layout.depth[1]
  }

  /** A mistake that has no path of its own is the good form at double speed. */
  rushes(form: string) {
    return form !== 'good' && this.header.forms[form] === 'good'
  }

  has(key: string) {
    return key in this.header.layout
  }

  /** Undoes the packing: bytes apart, then differences over time. */
  track(key: string): Track {
    let track = this.tracks.get(key)
    if (track) return track
    const place = this.header.layout[key]
    if (!place) throw new Error(`Missing track "${key}"`)
    const [at, rows, columns] = place
    const size = rows * columns
    if (at + 2 * size > this.bytes.length) throw new Error(`Damaged track "${key}"`)
    const data = new Int16Array(size)
    for (let c = 0, k = at; c < columns; c++) {
      for (let r = 0, sum = 0; r < rows; r++, k++) {
        sum = (sum + (this.bytes[k] | (this.bytes[k + size] << 8))) & 0xffff
        data[r * columns + c] = sum
      }
    }
    track = { rows, columns, data }
    this.tracks.set(key, track)
    return track
  }
}

export interface MeshDecoder {
  ready: Promise<void>
  decodeVertexBuffer(target: Uint8Array, count: number, size: number, source: Uint8Array): void
  decodeIndexBuffer(target: Uint8Array, count: number, size: number, source: Uint8Array): void
}

export interface MeshHeader {
  /** `anatomy`: muscles and bones. `smooth`: a dressed body with the muscles as zones on its skin. */
  kind: 'anatomy' | 'smooth' | 'equipment'
  min: Vec3
  size: number
  count: number
  layout: Record<string, { at: number; bytes: number; count?: number; items?: number; size?: number; type?: string }>
}

const TYPES = { Uint16Array, Int8Array, Uint8Array } as const

export async function readMesh<H extends MeshHeader>(data: ArrayBuffer, decoder: MeshDecoder) {
  const raw = await gunzip(data)
  const { header, start } = open(raw, 'MVB1') as { header: H; start: number }
  await decoder.ready
  const source = (name: string) => {
    const { at, bytes } = header.layout[name]
    return new Uint8Array(raw, start + at, bytes)
  }
  const index = new Uint32Array(header.layout.index.count!)
  decoder.decodeIndexBuffer(new Uint8Array(index.buffer), index.length, 4, source('index'))
  const streams: Record<string, Uint16Array | Int8Array | Uint8Array> = {}
  for (const [name, { size, type }] of Object.entries(header.layout)) {
    if (name === 'index') continue
    const bytes = new Uint8Array(header.count * size!)
    decoder.decodeVertexBuffer(bytes, header.count, size!, source(name))
    streams[name] = new TYPES[type as keyof typeof TYPES](bytes.buffer)
  }
  return { header, index, streams }
}
