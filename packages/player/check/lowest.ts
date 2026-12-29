/** The lowest parts of the body during a movement, in centimetres: tsx packages/player/check/lowest.ts male|female id [form] [from to steps], from and to in shares of the repetition */
import fs from 'node:fs'
import path from 'node:path'
import { Vector3 } from 'three'
import { Motion } from '../src/files'
import { Body } from '../src/mesh'
import { sample } from '../src/pose'

const root = path.resolve(import.meta.dirname, '../../..')
const read = (f: string) => {
  const b = fs.readFileSync(path.join(root, f))
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer
}
const [sex, id, form = 'good', from = '0', to = '1', steps = '8'] = process.argv.slice(2)
const body = await Body.read(read(`data/bodies/${sex}.mvb`))
const { position, skinIndex, skinWeight } = body.mesh.geometry.attributes
const motion = await Motion.read(read(`data/motions/${sex[0]}/${id}.mvm`))
const point = new Vector3()
for (let step = 0; step < Number(steps); step++) {
  const at = Number(from) + ((Number(to) - Number(from)) * step) / Number(steps)
  body.figure.pose(sample(motion, (at - Math.floor(at)) * motion.frames, { [form]: 1 }), motion.header.hand)
  body.update()
  const low = new Map<string, number>()
  for (let i = 0; i < position.count; i += 7) {
    let most = 0
    for (let c = 1; c < 4; c++) if (skinWeight.getComponent(i, c) > skinWeight.getComponent(i, most)) most = c
    const bone = body.header.bones[skinIndex.getComponent(i, most)].name
    low.set(bone, Math.min(low.get(bone) ?? 9, body.mesh.applyBoneTransform(i, point.fromBufferAttribute(position, i)).y))
  }
  const list = [...low].sort((a, b) => a[1] - b[1])
  console.log(at.toFixed(3), [...list.slice(0, 5), ...list.filter(([n]) => /^hand/.test(n))].map(([n, y]) => `${n} ${(y * 100).toFixed(1)}`).join('  '))
}
