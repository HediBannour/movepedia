/**
 * Finds the points of each body that can touch the floor, whichever way a foot or a flat hand is turned, and writes them in its header:
 * `soles`, with the share of the toes, and `palms`. Run it after a body was made again: tsx packages/player/settle/touch.ts [body ...]
 */
import fs from 'node:fs'
import path from 'node:path'
import { gunzipSync, gzipSync } from 'node:zlib'
import { Quaternion, Vector3 } from 'three'
import { Body } from '../src/mesh'
import { root } from './engine'

const FINE = 0.0006
const round = (v: number[]) => v.map((x) => Math.round(x * 1e5) / 1e5)
/** The fewest points whose lowest is never more than FINE above the lowest of all, for every way to look at them. */
function few(views: Float64Array[], count: number) {
  const kept = new Set<number>()
  for (const heights of views) {
    let low = 0
    let best = Infinity
    for (let i = 0; i < count; i++) {
      if (heights[i] < heights[low]) low = i
      if (kept.has(i)) best = Math.min(best, heights[i])
    }
    if (best > heights[low] + FINE) kept.add(low)
  }
  return [...kept].sort((a, b) => a - b)
}

const names = process.argv.length > 2 ? process.argv.slice(2) : fs.readdirSync(path.join(root, 'data/bodies')).filter((f) => f.endsWith('.mvb')).map((f) => f.replace('.mvb', ''))
for (const name of names) {
  const file = path.join(root, `data/bodies/${name}.mvb`)
  const raw = gunzipSync(fs.readFileSync(file))
  const start = 8 + raw.readUInt32LE(4)
  const old = JSON.parse(raw.toString('utf8', 8, start)) as object
  /** The file with another header. */
  const pack = (header: object) => {
    const text = Buffer.from(JSON.stringify(header))
    const length = Buffer.alloc(4)
    length.writeUInt32LE(text.length)
    return Buffer.concat([raw.subarray(0, 4), length, text, raw.subarray(start)])
  }
  const none = { L: [], R: [] }
  const body = await Body.read(new Uint8Array(pack({ ...old, soles: none, palms: none })).buffer)
  const { bones, rest } = body.header
  const { position, skinIndex, skinWeight } = body.mesh.geometry.attributes
  const share = (i: number, test: RegExp) => [0, 1, 2, 3].reduce((n, c) => n + (test.test(bones[skinIndex.getComponent(i, c)].name) ? skinWeight.getComponent(i, c) : 0), 0)
  const soles: Record<string, number[][]> = {}
  const palms: Record<string, number[][]> = {}
  for (const [k, s] of [['L', 'r'], ['R', 'l']]) {
    const toes = bones.find((b) => b.name === `toes_${s}`)!
    const joint = new Vector3(...toes.at)
    const axis = new Vector3(...toes.axis!)
    const points: { at: Vector3; toes: number }[] = []
    for (let i = 0; i < position.count; i++) {
      const [a, b] = [share(i, new RegExp(`^foot_${s}`)), share(i, new RegExp(`^toes_${s}`))]
      if (a + b > 0.9) points.push({ at: new Vector3().fromBufferAttribute(position, i), toes: b / (a + b) })
    }
    const views: Float64Array[] = []
    for (const bend of [0, 0.3, 0.6, 0.9, 1.2]) {
      const turn = new Quaternion().setFromAxisAngle(axis, bend)
      const now = points.map((p) => p.at.clone().lerp(p.at.clone().sub(joint).applyQuaternion(turn).add(joint), p.toes))
      for (let pitch = -180; pitch < 180; pitch += 8) { // all the way round: a foot also lies on its back, in front of a knee
        for (const roll of [-0.7, -0.35, 0, 0.35, 0.7]) {
          const up = new Vector3(roll, Math.cos((pitch * Math.PI) / 180), -Math.sin((pitch * Math.PI) / 180)).normalize()
          views.push(Float64Array.from(now, (p) => p.dot(up)))
        }
      }
    }
    soles[k] = few(views, points.length).map((i) => round([...points[i].at.toArray(), points[i].toes]))

    // A flat hand is stiff: its points are carried by the hand alone.
    const still = { turns: Array.from({ length: 19 }, () => new Quaternion()), hips: new Vector3(...rest.hips), shoulders: [new Vector3(), new Vector3()], up: 0, tip: 0, nod: 0, legs: [0, 0] as [number, number], along: [new Vector3(), new Vector3()], still: false, hooked: false, feet: [], palms: [], grasp: [0, 0] as [number, number], bar: null, parts: new Float32Array(), rigid: new Float32Array() }
    body.figure.pose(still, 'palm-flat')
    body.update()
    const hand = body.figure.segments.get('hand' + k)!
    const back = hand.turn.clone().invert()
    const flat: Vector3[] = []
    for (let i = 0; i < position.count; i++) {
      if (share(i, new RegExp(`^(hand|index|middle|ring|little|thumb).*_${s}$`)) < 0.9) continue
      const p = new Vector3().fromBufferAttribute(position, i)
      body.mesh.applyBoneTransform(i, p)
      flat.push(p.sub(hand.place).applyQuaternion(back).add(hand.rest))
    }
    const { R } = body.header.hands[k as 'L' | 'R']
    const [x, y, normal] = [0, 1, 2].map((c) => new Vector3(R[0][c], R[1][c], R[2][c]))
    const ways: Float64Array[] = []
    for (let tilt = 0; tilt <= 70; tilt += 7) {
      for (let around = 0; around < (tilt ? 360 : 1); around += 30) {
        const [t, a] = [(tilt * Math.PI) / 180, (around * Math.PI) / 180]
        const up = normal.clone().multiplyScalar(-Math.cos(t)).addScaledVector(x, Math.sin(t) * Math.cos(a)).addScaledVector(y, Math.sin(t) * Math.sin(a))
        ways.push(Float64Array.from(flat, (p) => p.dot(up)))
      }
    }
    palms[k] = few(ways, flat.length).map((i) => round(flat[i].toArray()))
  }
  fs.writeFileSync(file, gzipSync(pack({ ...old, soles, palms }), { level: 9 }))
  console.log(name, 'soles', soles.L.length, soles.R.length, 'palms', palms.L.length, palms.R.length)
}
