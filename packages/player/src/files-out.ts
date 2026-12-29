/** Two small writers for files that browsers cannot make alone: moving PNG pictures, and ZIP archives. */

const TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c
})
export function crc32(...parts: Uint8Array[]) {
  let c = 0xffffffff
  for (const part of parts) for (const b of part) c = TABLE[(c ^ b) & 255] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const text = (s: string) => new TextEncoder().encode(s)
const join = (parts: Uint8Array[]) => {
  const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let at = 0
  for (const p of parts) (all.set(p, at), (at += p.length))
  return all
}
const long = (...values: number[]) => {
  const out = new DataView(new ArrayBuffer(4 * values.length))
  values.forEach((v, i) => out.setUint32(4 * i, v))
  return new Uint8Array(out.buffer)
}

const SIGN = Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10)
const chunk = (name: string, data: Uint8Array) => join([long(data.length), text(name), data, long(crc32(text(name), data))])
function* chunks(png: Uint8Array) {
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength)
  for (let at = 8; at < png.length; ) {
    const size = view.getUint32(at)
    yield { name: String.fromCharCode(...png.subarray(at + 4, at + 8)), data: png.subarray(at + 8, at + 8 + size) }
    at += size + 12
  }
}

/** Joins still PNG pictures of one size into a moving PNG that plays for ever. Unlike GIF, edges stay soft on any background. */
export function movingPng(pictures: Uint8Array[], delay: number, comment: string): Uint8Array {
  const first = [...chunks(pictures[0])]
  const head = first.find((c) => c.name === 'IHDR')!.data
  const size = head.subarray(0, 8)
  const parts = [SIGN, chunk('IHDR', head), chunk('acTL', long(pictures.length, 0)), chunk('tEXt', text(`Comment\0${comment.replace(/[^\x20-\xff]/g, '')}`))]
  let order = 0
  const time = Uint8Array.of(delay >> 8, delay & 255, 1000 >> 8, 1000 & 255)
  pictures.forEach((png, i) => {
    // Each picture replaces the one before (no blending), or a moving arm would leave a trail.
    parts.push(chunk('fcTL', join([long(order++), size, long(0, 0), time, Uint8Array.of(0, 0)])))
    for (const { name, data } of chunks(png)) {
      if (name !== 'IDAT') continue
      parts.push(i ? chunk('fdAT', join([long(order++), data])) : chunk('IDAT', data))
    }
  })
  return join([...parts, chunk('IEND', new Uint8Array())])
}

/** An archive without compression: films and pictures are already compressed. */
export function zip(files: { name: string; data: Uint8Array }[], when: Date): Uint8Array {
  const day = ((Math.max(1980, when.getFullYear()) - 1980) << 9) | ((when.getMonth() + 1) << 5) | when.getDate()
  const hour = (when.getHours() << 11) | (when.getMinutes() << 5) | (when.getSeconds() >> 1)
  const small = (list: [number, 2 | 4][]) => {
    const out = new DataView(new ArrayBuffer(list.reduce((n, [, s]) => n + s, 0)))
    let at = 0
    for (const [v, s] of list) {
      if (s === 2) out.setUint16(at, v, true)
      else out.setUint32(at, v, true)
      at += s
    }
    return new Uint8Array(out.buffer)
  }
  const body: Uint8Array[] = []
  const index: Uint8Array[] = []
  let at = 0
  for (const { name, data } of files) {
    const path = text(name)
    // 0x800: the names are UTF-8.
    const about: [number, 2 | 4][] = [[20, 2], [0x800, 2], [0, 2], [hour, 2], [day, 2], [crc32(data), 4], [data.length, 4], [data.length, 4], [path.length, 2], [0, 2]]
    const local = join([small([[0x04034b50, 4], ...about]), path])
    body.push(local, data)
    index.push(small([[0x02014b50, 4], [20, 2], ...about, [0, 2], [0, 2], [0, 2], [0, 4], [at, 4]]), path)
    at += local.length + data.length
  }
  const table = join(index)
  return join([...body, table, small([[0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [table.length, 4], [at, 4], [0, 2]])])
}
