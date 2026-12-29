import path from 'node:path'
import * as THREE from 'three'
import { expect, test } from 'vitest'
import { guides } from '../settle/guides'
import { read, root } from '../settle/engine'
import { Motion } from '../src/files'
import { Body } from '../src/mesh'
import { sample } from '../src/pose'

const film = (id: string) => Motion.read(read(path.join(root, 'data/motions/m', `${id}.mvm`)))
const man = Body.read(read('data/bodies/male.mvb'))
const PARTS = ['head', 'pelvis', 'hand_l', 'hand_r', 'foot_l', 'foot_r', 'shin_l', 'shin_r']

/** Where the joints are, in the good form and in a mistake, at eight moments. */
async function poses(motion: Motion, form: string) {
  const body = await man
  const bones = PARTS.map((name) => body.header.bones.findIndex((b) => b.name === name))
  return Array.from({ length: 8 }, (_, i) => {
    body.figure.pose(sample(motion, (i / 8) * motion.frames, { [form]: 1 }), motion.header.hand)
    return bones.map((n) => body.figure.bones[n].place.clone())
  })
}

test.each([['machine-leg-press', 'knees'], ['indoor-climbing', 'hips'], ['walking-lunge', 'lean']])('%s: "%s" is shown from where it can be seen, with the whole body', async (id, form) => {
  const motion = await film(id)
  const { from, center, width, height } = motion.header.guides![form]
  const view = new THREE.Vector3(...from).normalize()
  const across = new THREE.Vector3(0, 1, 0).cross(view).normalize()
  const up = view.clone().cross(across)
  const [good, wrong] = [await poses(motion, 'good'), await poses(motion, form)]
  let [seen, all] = [0, 0]
  wrong.forEach((pose, i) => pose.forEach((p, k) => {
    const apart = p.clone().sub(good[i][k])
    all += apart.length()
    seen += apart.addScaledVector(view, -apart.dot(view)).length()
    const place = p.clone().sub(new THREE.Vector3(...center))
    expect(Math.abs(place.dot(across))).toBeLessThan(width / 2)
    expect(Math.abs(place.dot(up))).toBeLessThan(height / 2)
  }))
  expect(seen / all).toBeGreaterThan(0.6)
})

test('choosing the angles again changes nothing', async () => {
  const motion = await film('machine-leg-press')
  expect(await guides(motion, await man)).toEqual(motion.header.guides)
})
