/**
 * What hides the body when a film opens: a wall, the post of a machine, a plate.
 *   tsx packages/player/check/views.ts <body> [share=.22] [id,id | shard shards]      one line per film whose first view hides too much, with the nearest view that hides much less
 * The view is written in the recipe of the movement: camera=(right, up, front).
 */
import fs from 'node:fs'
import path from 'node:path'
import * as THREE from 'three'
import { Motion } from '../src/files'
import { Body } from '../src/mesh'
import { read, root } from '../settle/engine'
import { scene } from '../settle/ground'

const [name, limit = '.22', a, b] = process.argv.slice(2)
const body = await Body.read(read(`data/bodies/${name}.mvb`))
const folder = path.join(root, 'data/motions', name[0])
const all = fs.readdirSync(folder).map((f) => f.replace('.mvm', '')).sort()
const ids = b ? all.filter((_, i) => i % +b === +a) : a ? a.split(',') : all
/** What people look at, and how much it matters. */
const WORTH: Record<string, number> = { head: 1.5, spine_03: 1.5, pelvis: 1.5, forearm_l: 0.7, forearm_r: 0.7, hand_l: 1, hand_r: 1, shin_l: 1, shin_r: 1, foot_l: 1, foot_r: 1 }
const SUM = Object.values(WORTH).reduce((s, x) => s + x)
const bones = Object.entries(WORTH).map(([part, worth]) => ({ part, worth, n: body.header.bones.findIndex((x) => x.name === part) })).filter((x) => x.n >= 0)
const MOMENTS = 8

for (const id of ids) {
  const motion = await Motion.read(read(path.join(folder, `${id}.mvm`)))
  const { camera } = motion.header
  const { stage, close } = await scene(motion, body)
  const things: THREE.Mesh[] = []
  for (const o of stage.group.children)
    if (o !== body.mesh) o.traverse((m) => { if ((m as THREE.Mesh).isMesh && !((m as THREE.Mesh).material as THREE.Material).transparent) things.push(m as THREE.Mesh) })
  if (things.length) {
    const moments = Array.from({ length: MOMENTS }, (_, s) => {
      stage.pose((s / MOMENTS) * motion.frames, { good: 1 })
      stage.group.updateMatrixWorld(true)
      return bones.map((x) => body.figure.bones[x.n].place.clone())
    })
    const [x0, y0, z0] = camera.from
    const middle = new THREE.Vector3(...camera.center)
    const ray = new THREE.Raycaster()
    /** The share of the body that is hidden from an angle round the figure, and which parts. */
    const hidden = (angle: number) => {
      const flat = Math.hypot(x0, z0)
      const from = new THREE.Vector3(Math.sin(angle) * flat, y0, Math.cos(angle) * flat).normalize().multiplyScalar(5).add(middle)
      let sum = 0
      const lost = new Map<string, number>()
      moments.forEach((points, s) => {
        stage.pose((s / MOMENTS) * motion.frames, { good: 1 })
        stage.group.updateMatrixWorld(true)
        points.forEach((p, i) => {
          const way = p.clone().sub(from)
          ray.set(from, way.clone().normalize())
          ray.far = way.length() - 0.07
          if (!ray.intersectObjects(things.filter((m) => m.visible), false).length) return
          sum += bones[i].worth
          lost.set(bones[i].part, (lost.get(bones[i].part) ?? 0) + 1 / MOMENTS)
        })
      })
      return { share: sum / SUM / MOMENTS, lost }
    }
    const own = Math.atan2(x0, z0)
    const now = hidden(own)
    if (now.share > +limit) {
      const parts = [...now.lost].filter(([, n]) => n > 0.4).map(([w]) => w).join(' ')
      const others = Array.from({ length: 23 }, (_, i) => ((i >> 1) + 1) * (i % 2 ? -1 : 1) * 15).map((turn) => ({ turn, share: hidden(own + (turn * Math.PI) / 180).share }))
      const best = Math.min(...others.map((o) => o.share))
      const near = others.filter((o) => o.share <= Math.max(best + 0.04, 0.05))[0] ?? others.reduce((p, q) => (q.share < p.share ? q : p))
      const to = own + (near.turn * Math.PI) / 180
      const flat = Math.hypot(x0, z0)
      console.log(`${id} | ${now.share.toFixed(2)} (${parts}) | ${near.turn > 0 ? '+' : ''}${near.turn} -> ${near.share.toFixed(2)} | camera=(${[Math.sin(to) * flat, y0, Math.cos(to) * flat].map((v) => v.toFixed(2)).join(', ')})`)
    }
  }
  close()
}
