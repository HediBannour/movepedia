// Compresses bodies and equipment with meshopt. usage: node tools/encode-meshes.mjs body|equipment
import { MeshoptEncoder as enc } from 'meshoptimizer'
import { gunzipSync, gzipSync } from 'node:zlib'
import fs from 'node:fs'
import path from 'node:path'
await enc.ready
const root = path.resolve(import.meta.dirname, '..')
const bytes = (a) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength)

/** streams: {name: typed array, items per vertex}, each vertex a multiple of 4 bytes */
export function encode(header, index, streams) {
  const count = Object.values(streams)[0].data.length / Object.values(streams)[0].items
  const [remap, unique] = enc.reorderMesh(index, true, true) // index is rewritten in place
  const out = [], layout = {}
  let at = 0
  const push = (name, data, meta) => { layout[name] = { at, bytes: data.length, ...meta }; out.push(data); at += data.length }
  push('index', enc.encodeIndexBuffer(bytes(index), index.length, 4), { count: index.length })
  for (const [name, { data, items }] of Object.entries(streams)) {
    const moved = new data.constructor(unique * items)
    for (let i = 0; i < count; i++) if (remap[i] !== 0xffffffff) for (let c = 0; c < items; c++) moved[remap[i] * items + c] = data[i * items + c]
    const size = items * data.BYTES_PER_ELEMENT
    push(name, enc.encodeVertexBuffer(bytes(moved), unique, size), { items, size, type: data.constructor.name })
  }
  const json = Buffer.from(JSON.stringify({ ...header, count: unique, layout }))
  const head = Buffer.alloc(8); head.write('MVB1'); head.writeUInt32LE(json.length, 4)
  return gzipSync(Buffer.concat([head, json, ...out]), { level: 9 })
}
/** Winds every triangle so that it faces where its normals point: an engine that skips back faces, or lights them from behind, then shows a piece as it is. Triangles without any surface are left out. pos, nor: four numbers per vertex */
export function facing(index, pos, nor) {
  const out = []
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [4 * index[i], 4 * index[i + 1], 4 * index[i + 2]], u = [0, 1, 2].map((k) => pos[b + k] - pos[a + k]), v = [0, 1, 2].map((k) => pos[c + k] - pos[a + k])
    const face = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (!face.some(Boolean)) continue
    const same = face.reduce((sum, x, k) => sum + x * (nor[a + k] + nor[b + k] + nor[c + k]), 0) >= 0
    out.push(index[i], index[i + (same ? 1 : 2)], index[i + (same ? 2 : 1)])
  }
  return Uint32Array.from(out)
}
const pad = (src, items, to, T = src.constructor) => { const n = src.length / items, o = new T(n * to); for (let i = 0; i < n; i++) for (let c = 0; c < items; c++) o[i * to + c] = src[i * items + c]; return o }

/** The deltoid lies around the shoulder and must not be wrung when the arm turns on itself: it gets bones of its own (see `around` in packages/player/src/pose.ts). */
export function wrap(header, joints, cells) {
  const at = (name) => header.bones.findIndex((b) => b.name === name)
  for (const side of ['r', 'l']) {
    const own = new Set([...header.structures.filter((s) => s.id.startsWith('deltoid_') && s.id.endsWith('_' + side)).map((s) => s.cell), ...header.patches.filter(([, id]) => id.startsWith('deltoid_') && id.endsWith('_' + side)).map(([cell]) => cell)])
    const to = new Map([['upper_arm_ease1_', 1 / 3], ['upper_arm_ease2_', 2 / 3], ['upper_arm_', 1]].map(([name, share], i) => {
      const k = side === 'r' ? 'L' : 'R', old = at(name + side); header.bones.push({ name: `upper_arm_wrap${i + 1}_${side}`, at: header.bones[old].at, wrap: ['scapula' + k, 'upper' + k, Math.round(share * 1e4) / 1e4] }); return [old, header.bones.length - 1]
    }))
    for (let i = 0; i < cells.length; i++) if (own.has(cells[i])) for (let c = 0; c < 4; c++) joints[4 * i + c] = to.get(joints[4 * i + c]) ?? joints[4 * i + c]
  }
}

if (process.argv[2] === 'body') {
  fs.mkdirSync(path.join(root, 'data/bodies'), { recursive: true })
  for (const f of fs.readdirSync(path.join(root, 'build/body')).filter((f) => f.endsWith('.json') && (!process.argv[3] || process.argv.slice(3).includes(f.replace('.json', ''))))) {
    const { arrays, count, ...header } = JSON.parse(fs.readFileSync(path.join(root, 'build/body', f))), raw = fs.readFileSync(path.join(root, 'build/body', f.replace('json', 'bin'))), ab = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)
    const T = { '<u2': Uint16Array, '|i1': Int8Array, '|u1': Uint8Array, '<u4': Uint32Array }, a = Object.fromEntries(Object.entries(arrays).map(([k, [o, t, n]]) => [k, new T[t](ab, o, n)]))
    if (header.kind === 'anatomy') wrap(header, a.joints, a.cell)
    const n = a.pos.length / 3, paint = new Uint16Array(n * 2)
    for (let i = 0; i < n; i++) { paint[2 * i] = a.cell ? a.cell[i] : 0; paint[2 * i + 1] = a.shade ? a.shade[i] : 255 }
    const streams = { pos: { data: pad(a.pos, 3, 4), items: 4 }, nor: { data: pad(a.nor, 3, 4), items: 4 }, joints: { data: a.joints, items: 4 }, weights: { data: a.weights, items: 4 }, paint: { data: paint, items: 2 } }
    // The points under the feet and the palms were chosen later, on the finished body: they stay. The old file is let go first, because the site links to it.
    const file = path.join(root, 'data/bodies', f.replace('json', 'mvb'))
    if (fs.existsSync(file)) { const old = gunzipSync(fs.readFileSync(file)), { soles, palms } = JSON.parse(old.subarray(8, 8 + old.readUInt32LE(4))); Object.assign(header, { soles, palms }); fs.rmSync(file) }
    const out = encode(header, a.index, streams); fs.writeFileSync(file, out); console.log(f, (out.length / 1e6).toFixed(2), 'MB')
  }
}
if (process.argv[2] === 'equipment') {
  const src = path.join(root, process.argv[3] ?? '.sources/talktofit/data/equipment'), dst = path.join(root, 'data/equipment'); fs.mkdirSync(dst, { recursive: true })
  let total = 0, files = 0
  for (const f of fs.readdirSync(src).filter((f) => f.endsWith('.json'))) {
    const h = JSON.parse(fs.readFileSync(path.join(src, f))), raw = fs.readFileSync(path.join(src, f.replace('.json', '.bin'))), ab = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)
    const get = (k, T) => new T(ab, h.layout[k][0], h.layout[k][1] / T.BYTES_PER_ELEMENT), P = get('positions', Float32Array), N = get('normals', Float32Array), I = get('indices', Uint16Array)
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < P.length; i++) { lo[i % 3] = Math.min(lo[i % 3], P[i]); hi[i % 3] = Math.max(hi[i % 3], P[i]) }
    const size = Math.max(...hi.map((x, c) => x - lo[c]), 1e-6), seen = new Map(), pos = [], nor = [], index = new Uint32Array(I.length); let start = 0
    h.counts.forEach((n, g) => { for (let i = start; i < start + n; i++) { const key = I[i] * 64 + g; let v = seen.get(key); if (v === undefined) { v = pos.length / 4; seen.set(key, v); for (let c = 0; c < 3; c++) { pos.push(Math.round(((P[3 * I[i] + c] - lo[c]) / size) * 65535)); nor.push(Math.round(N[3 * I[i] + c] * 127)) } pos.push(0); nor.push(g) } index[i] = v } start += n })
    const out = encode({ kind: 'equipment', min: lo, size, colors: h.colors }, facing(index, pos, nor), { pos: { data: Uint16Array.from(pos), items: 4 }, nor: { data: Int8Array.from(nor), items: 4 } })
    fs.writeFileSync(path.join(dst, f.replace('.json', '.mvb')), out); total += out.length; files++
  }
  console.log(files, 'pieces', (total / 1e6).toFixed(1), 'MB')
}
