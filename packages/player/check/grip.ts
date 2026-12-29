/**
 * Does a closed hand hold something? A fist that leaves the bar it pulls on looks wrong from every side.
 *   tsx packages/player/check/grip.ts <body> [id,id | shard shards]      one line of JSON per movement: [id, hand, side, nearest, farthest, moment], in centimetres
 * The distance is from the middle of the fist to the skin of the nearest thing. About 1.5 is a bar in the hand. Some fists are empty on purpose: boxing, running.
 */
import fs from 'node:fs'
import path from 'node:path'
import * as THREE from 'three'
import { Motion } from '../src/files'
import { Body } from '../src/mesh'
import { read, root } from '../settle/engine'
import { faces, scene } from '../settle/ground'

const [name, a, b] = process.argv.slice(2)
const body = await Body.read(read(`data/bodies/${name}.mvb`))
const folder = path.join(root, 'data/motions', name[0])
const MOMENTS = 16
const all = fs.readdirSync(folder).map((f) => f.replace('.mvm', '')).sort()
const ids = b ? all.filter((_, i) => i % +b === +a) : a ? a.split(',') : all
const fist = ['r', 'l'].map((s) => ['index_02', 'middle_01', 'middle_02', 'middle_03', 'ring_02', 'thumb_03'].map((n) => body.header.bones.findIndex((o) => o.name === `${n}_${s}`)))

for (const id of ids) {
  const file = path.join(folder, `${id}.mvm`)
  if (!fs.existsSync(file)) continue
  const motion = await Motion.read(read(file))
  if (!/^(grip|overhead)/.test(motion.header.hand)) continue
  const { stage, close } = await scene(motion, body)
  const things: THREE.Mesh[] = []
  for (const o of stage.group.children) if (o !== body.mesh) o.traverse((c) => { if ((c as THREE.Mesh).isMesh) things.push(c as THREE.Mesh) })
  if (things.length) {
    const far = [0, 1].map(() => [] as number[])
    for (let s = 0; s < MOMENTS; s++) {
      stage.pose((s / MOMENTS) * motion.frames, { good: 1 })
      stage.group.updateMatrixWorld(true)
      const middle = fist.map((list) => list.reduce((sum, n) => sum.add(body.figure.bones[n].place), new THREE.Vector3()).divideScalar(list.length))
      const near = [9, 9]
      for (const mesh of things) {
        if (!mesh.visible) continue
        if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
        const room = mesh.geometry.boundingBox!.clone().applyMatrix4(mesh.matrixWorld)
        if (middle.every((m, k) => room.distanceToPoint(m) > near[k])) continue
        const long = Math.max(...mesh.geometry.boundingBox!.getSize(new THREE.Vector3()).multiply(new THREE.Vector3().setFromMatrixScale(mesh.matrixWorld)).toArray())
        const { at } = faces(mesh, long)
        const e = mesh.matrixWorld.elements
        for (let i = 0; i < at.length; i += 3) {
          const [x, y, z] = [at[i], at[i + 1], at[i + 2]]
          const [wx, wy, wz] = [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]
          middle.forEach((m, k) => { const d = Math.hypot(wx - m.x, wy - m.y, wz - m.z); if (d < near[k]) near[k] = d })
        }
      }
      near.forEach((d, k) => far[k].push(d))
    }
    far.forEach((list, k) => { const most = Math.max(...list); if (most > 0.035) console.log(JSON.stringify([id, motion.header.hand, 'rl'[k], +(Math.min(...list) * 100).toFixed(1), +(most * 100).toFixed(1), +(list.indexOf(most) / MOMENTS).toFixed(2)])) })
  }
  close()
}
