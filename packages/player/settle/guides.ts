/**
 * From where a mistake is shown: the angle that tells it best apart from the good form, with the whole body in the picture and nothing in front of it.
 *   tsx packages/player/settle/guides.ts [id ...] [--shard n/of] [--say] [--fresh]      writes it in the films of data/motions; run it after settle.ts
 * The engine proposes an angle for each mistake (tools/motion/engine/build.py, guide()). It is kept unless another one shows clearly more; --fresh forgets it.
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { gunzipSync, gzipSync } from 'node:zlib'
import * as THREE from 'three'
import { type Framing, Motion } from '../src/files'
import { Body } from '../src/mesh'
import { read, root } from './engine'
import { scene } from './ground'

/** The places people compare, and how much each one tells. */
const WORTH: Record<string, number> = {
  head: 1.4, spine_05: 1, spine_03: 1.2, pelvis: 1.4, clavicle_l: 0.8, clavicle_r: 0.8, upper_arm_l: 0.8, upper_arm_r: 0.8, forearm_l: 1, forearm_r: 1, hand_l: 0.9, hand_r: 0.9,
  middle_02_l: 0.5, middle_02_r: 0.5, thigh_l: 0.8, thigh_r: 0.8, shin_l: 1.2, shin_r: 1.2, foot_l: 0.9, foot_r: 0.9, toes_l: 0.6, toes_r: 0.6,
}
const NAMES = Object.keys(WORTH)
const MOMENTS = 16
/** The moments at which the two forms differ most count for the angle. */
const TOP = 5
/** Skin, hair and hands around the joints, in metres. */
const ROOM = 0.17
const RING = Array.from({ length: 24 }, (_, i) => (i * Math.PI) / 12)
const sides = (...names: string[]) => new Set(names.flatMap((n) => [n + '_l', n + '_r']))
/** What moves in a mistake of the hands or the feet, and what is shown of the body then. */
const CLOSE = [
  { moves: sides('hand', 'middle_02'), shown: new Set([...sides('upper_arm', 'forearm', 'hand', 'middle_02'), 'head']) },
  { moves: sides('foot', 'toes'), shown: sides('shin', 'foot', 'toes') },
]

const round = (v: number, digits = 3) => Number(v.toFixed(digits))
const direction = (angle: number, up: number) => new THREE.Vector3(Math.sin(angle), up, Math.cos(angle)).normalize()

/** The limbs of the plain body as round bars, to know which one stands in front of another: from, to, radius. */
const LIMBS: readonly [string, string, number][] = [
  ['pelvis', 'spine_03', 0.12], ['spine_03', 'spine_05', 0.13], ['spine_05', 'head', 0.08], ['head', 'head', 0.1],
  ...['l', 'r'].flatMap((s): [string, string, number][] => [[`upper_arm_${s}`, `forearm_${s}`, 0.045], [`forearm_${s}`, `hand_${s}`, 0.035], [`thigh_${s}`, `shin_${s}`, 0.075], [`shin_${s}`, `foot_${s}`, 0.05]]),
]
/** The line of the body, from the head to the feet: seen end-on, nobody can tell whether it is straight. */
const LINE: readonly [string, string][] = [['head', 'spine_03'], ['spine_03', 'pelvis'], ...['l', 'r'].flatMap((s): [string, string][] => [[`thigh_${s}`, `shin_${s}`], [`shin_${s}`, `foot_${s}`]])]
/** Is a joint hidden by a limb it does not belong to? */
function covered(joint: string, p: THREE.Vector3, view: THREE.Vector3, place: (name: string) => THREE.Vector3) {
  return LIMBS.some(([from, to, radius]) => {
    if (joint === from || joint === to) return false
    const [a, b] = [place(from), place(to)]
    return [0, 0.25, 0.5, 0.75, 1].some((f) => {
      const way = a.clone().lerp(b, f).sub(p)
      const along = way.dot(view)
      return along > 0.09 && way.addScaledVector(view, -along).length() < radius + 0.035
    })
  })
}

export async function guides(motion: Motion, body: Body): Promise<Record<string, Framing> | undefined> {
  const { camera, forms, guides: old } = motion.header
  if (!old) return undefined
  const { stage, close } = await scene(motion, body)
  const spots = NAMES.map((name) => body.header.bones.findIndex((b) => b.name === name))
  const things: THREE.Mesh[] = []
  for (const o of stage.group.children)
    if (o !== body.mesh) o.traverse((m) => { if ((m as THREE.Mesh).isMesh && !((m as THREE.Mesh).material as THREE.Material).transparent) things.push(m as THREE.Mesh) })
  const at = (moment: number, form: string) => {
    stage.pose((moment / MOMENTS) * motion.frames, { [form]: 1 })
    return spots.map((n) => body.figure.bones[n].place.clone())
  }
  const good = Array.from({ length: MOMENTS }, (_, i) => at(i, 'good'))
  const home = new THREE.Vector3(...camera.from).normalize()
  const ray = new THREE.Raycaster()
  const out: Record<string, Framing> = {}
  for (const [form, guide] of Object.entries(old)) {
    // The good form done too fast looks the same from everywhere.
    if (!(form in forms) || forms[form] === 'good') {
      out[form] = { ...guide, center: camera.center, from: camera.from, height: camera.height, width: camera.width }
      continue
    }
    const wrong = Array.from({ length: MOMENTS }, (_, i) => at(i, form))
    const apart = wrong.map((pose, i) => pose.map((p, k) => p.clone().sub(good[i][k])))
    const size = (i: number) => apart[i].reduce((s, d, k) => s + d.length() * WORTH[NAMES[k]], 0)
    const top = apart.map((_, i) => i).sort((a, b) => size(b) - size(a)).slice(0, TOP)
    const total = top.reduce((s, i) => s + size(i), 0) || 1
    const lines = top.flatMap((i) => LINE.map(([a, b]) => wrong[i][NAMES.indexOf(b)].clone().sub(wrong[i][NAMES.indexOf(a)])))
    const score = (view: THREE.Vector3, least: number) => {
      // What would be left of the difference in a flat picture taken from there …
      const flat = (d: THREE.Vector3) => d.clone().addScaledVector(view, -d.dot(view)).length()
      const seen = top.map((i) => apart[i].map((d, k) => flat(d) * WORTH[NAMES[k]]))
      const broad = lines.reduce((s, d) => s + flat(d), 0) / (lines.reduce((s, d) => s + d.length(), 0) || 1)
      const most = (seen.flat().reduce((s, v) => s + v, 0) / total) * (0.55 + 0.45 * broad)
      if (most <= least) return most
      // … less what is behind the equipment or behind the trunk.
      let [lost, hidden, all] = [0, 0, 0]
      top.forEach((i, n) => {
        stage.pose((i / MOMENTS) * motion.frames, { [form]: 1 })
        stage.group.updateMatrixWorld(true)
        const visible = things.filter((m) => m.visible)
        const place = (name: string) => wrong[i][NAMES.indexOf(name)]
        wrong[i].forEach((p, k) => {
          const worth = WORTH[NAMES[k]]
          all += worth
          ray.set(p.clone().addScaledVector(view, 0.08), view)
          ray.far = 6
          if (visible.length && ray.intersectObjects(visible, false).length) {
            hidden += worth
            lost += seen[n][k]
          } else if (covered(NAMES[k], p, view, place)) lost += 0.95 * seen[n][k]
        })
      })
      return Math.max(0, most - (lost / total) * (0.55 + 0.45 * broad)) * (1 - 0.7 * (hidden / all))
    }
    const own = new THREE.Vector3(...guide.from).normalize()
    const [turn, up] = [Math.atan2(home.x, home.z), Math.max(0.1, Math.min(0.35, home.y))]
    const candidates = [
      { view: own, worth: 1.2 },
      { view: home, worth: 1.1 },
      // The face tells which way somebody looks: from behind, or from high up, only when it shows more.
      ...RING.flatMap((angle, i) => {
        const worth = Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle))) > 2 ? 0.8 : 1
        return [{ view: direction(turn + angle, up), worth }, ...(i % 2 ? [] : [{ view: direction(turn + angle, 0.95), worth: worth * 0.85 }, { view: direction(turn + angle, 2), worth: worth * 0.75 }])]
      }),
    ]
    let best = { view: own, value: -1 }
    for (const { view, worth } of candidates) {
      const value = score(view, best.value / worth) * worth
      if (value > best.value + 1e-9) best = { view, value }
    }
    const { view } = best

    // The picture: the whole body in both forms, or the hands or the feet from nearer when nothing else differs.
    const across = new THREE.Vector3(0, 1, 0).cross(view).normalize()
    const upward = view.clone().cross(across)
    const share = (part: Set<string>) => top.reduce((s, i) => s + apart[i].reduce((t, d, k) => t + (part.has(NAMES[k]) ? d.length() * WORTH[NAMES[k]] : 0), 0), 0) / total
    const near = CLOSE.find(({ moves }) => share(moves) > 0.86)?.shown
    const points = [...good, ...wrong].flatMap((pose) => (near ? pose.filter((_, k) => near.has(NAMES[k])) : pose))
    const [xs, ys] = [across, upward].map((axis) => points.map((p) => p.dot(axis)))
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    const room = near ? 0.24 : ROOM
    const width = Math.min(Math.max(x1 - x0 + 2 * room, 0.95), Math.max(camera.width, 0.95))
    const height = Math.min(Math.max(y1 - y0 + 2 * room, 0.95), Math.max(camera.height, 0.95) * 1.1)
    const middle = across.clone().multiplyScalar((x0 + x1) / 2).addScaledVector(upward, (y0 + y1) / 2).addScaledVector(view, view.dot(new THREE.Vector3(...camera.center)))
    out[form] = { ...guide, center: middle.toArray().map((v) => round(v)) as Framing['center'], from: view.toArray().map((v) => round(v, 4)) as Framing['from'], height: round(height), width: round(width) }
  }
  close()
  return out
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2)
  const say = args.includes('--say')
  const fresh = args.includes('--fresh')
  const flag = args.indexOf('--shard')
  const [shard, shards] = flag < 0 ? [0, 1] : args[flag + 1].split('/').map(Number)
  const only = args.filter((a, i) => a !== '--say' && a !== '--fresh' && (flag < 0 || (i !== flag && i !== flag + 1)))
  let [written, same, turned] = [0, 0, 0]
  for (const sex of ['male', 'female'] as const) {
    const body = await Body.read(read(`data/bodies/${sex}.mvb`))
    const folder = path.join(root, 'data/motions', sex[0])
    const ids = only.length ? only : fs.readdirSync(folder).map((f) => f.replace('.mvm', '')).filter((_, i) => i % shards === shard)
    for (const id of ids) {
      const file = path.join(folder, `${id}.mvm`)
      const raw = gunzipSync(fs.readFileSync(file))
      const motion = await Motion.read(read(file))
      if (fresh) for (const guide of Object.values(motion.header.guides ?? {})) guide.from = motion.header.camera.from
      const found = await guides(motion, body)
      if (!found || JSON.stringify(found) === JSON.stringify(motion.header.guides)) {
        same++
        continue
      }
      for (const [form, guide] of Object.entries(found)) {
        const was = new THREE.Vector3(...motion.header.guides![form].from)
        const angle = (was.angleTo(new THREE.Vector3(...guide.from)) * 180) / Math.PI
        if (angle > 5) turned++
        if (say && angle > 5) console.log(`${sex[0]} ${id} ${form}: turned by ${angle.toFixed(0)}°, ${guide.width.toFixed(2)} x ${guide.height.toFixed(2)}`)
      }
      const text = Buffer.from(JSON.stringify({ ...motion.header, guides: found }))
      const length = Buffer.alloc(4)
      length.writeUInt32LE(text.length)
      fs.writeFileSync(file, gzipSync(Buffer.concat([Buffer.from('MVM1'), length, text, raw.subarray(8 + raw.readUInt32LE(4))]), { level: 9 }))
      written++
    }
  }
  console.log(written, 'films written,', same, 'as they were,', turned, 'mistakes shown from another side')
}
