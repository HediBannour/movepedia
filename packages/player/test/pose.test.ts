import { readFileSync } from 'node:fs'
import { Vector3 } from 'three'
import { MeshoptDecoder } from 'meshoptimizer'
import { expect, test } from 'vitest'
import { Motion, readMesh, type MeshHeader } from '../src/files'
import { Figure, sample, type Skeleton } from '../src/pose'

const root = new URL('../../../data/', import.meta.url).pathname
const bytes = (path: string) => {
  const file = readFileSync(root + path)
  return file.buffer.slice(file.byteOffset, file.byteOffset + file.length) as ArrayBuffer
}
const degrees = (angle: number) => (angle * 180) / Math.PI
const figure = async (body: string) => new Figure((await readMesh<MeshHeader & Skeleton>(bytes(`bodies/${body}.mvb`), MeshoptDecoder)).header)
const bodies = [['male', 'm'], ['female', 'f']] as const

test.each(bodies)('no part of a %s body jumps from one picture to the next', async (body, folder) => {
  const f = await figure(body)
  // The forearm in a plank and the hip in the pigeon are turned by half a circle, where the shortest way round changes.
  for (const id of ['front-plank-on-elbows', 'forearm-stand', 'pigeon-pose', 'lizard-pose']) {
    const motion = await Motion.read(bytes(`motions/${folder}/${id}.mvm`))
    const pictures = Math.round((motion.frames / motion.header.fps) * 60)
    let before = f.bones.map(({ turn }) => turn.clone())
    let worst = 0
    for (let i = 0; i <= pictures; i++) {
      f.pose(sample(motion, (i / pictures) * motion.frames), motion.header.hand)
      if (i) worst = Math.max(worst, ...f.bones.map(({ turn }, b) => degrees(turn.angleTo(before[b]))))
      before = f.bones.map(({ turn }) => turn.clone())
    }
    expect(worst, id).toBeLessThan(15)
  }
})

test.each(bodies)('the deltoid of a %s body is not wrung when a low arm turns on itself', async (body, folder) => {
  const f = await figure(body)
  const motion = await Motion.read(bytes(`motions/${folder}/power-clean.mvm`))
  f.pose(sample(motion, 0.75 * motion.frames), motion.header.hand)
  const { rest, bones } = f.skeleton
  const down = new Vector3(...rest.elbowL).sub(new Vector3(...rest.shoulderL)).normalize()
  /** Turn of a bone around the upper arm, as seen from the shoulder blade. */
  const twist = (name: string) => {
    const turn = f.segments.get('scapulaL')!.turn.clone().invert().multiply(f.bones[bones.findIndex((b) => b.name === name)].turn)
    const half = Math.atan2(down.x * turn.x + down.y * turn.y + down.z * turn.z, turn.w)
    return Math.abs(degrees(Math.atan2(Math.sin(2 * half), Math.cos(2 * half))))
  }
  expect(twist('upper_arm_r')).toBeGreaterThan(80)
  expect(twist('upper_arm_wrap3_r')).toBeLessThan(35)
})
