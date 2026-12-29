/**
 * The body through itself: a forearm in the chest, a hand in the head, an elbow in the belly.
 *   tsx packages/player/check/self.ts <body> [id,id | shard shards]      one line of JSON per movement with something deeper than 2.5 cm: [id, [what, depth, moment], …]
 * Looked at all along the film, not only at its key poses: an arm often goes through the body on its way from one to the next.
 * Flesh gives way where a limb is folded or lies on another one: up to 3 cm is normal. apart.ts looks at left against right.
 * FORMS=1 looks at the mistakes too.
 */
import fs from 'node:fs'
import path from 'node:path'
import * as THREE from 'three'
import { Motion } from '../src/files'
import { Body } from '../src/mesh'
import { PARTS, read, root } from '../settle/engine'
import { scene } from '../settle/ground'
import { skin } from '../settle/skin'
import { depths, limbs } from './limbs'

const [name, a, b] = process.argv.slice(2)
const body = await Body.read(read(`data/bodies/${name}.mvb`))
const { rest } = body.header
const ours = skin(body, { feet: 9, hands: 5, rest: 4 })
/** Forearms and hands, and the lower half of the upper arms: above it the shoulder folds. */
const arms = ours.part.map((p, n) => {
  const part = PARTS[p]
  if (/^(fore|hand)/.test(part)) return true
  if (!part.startsWith('upper')) return false
  const k = part.slice(-1)
  const [from, to] = [new THREE.Vector3(...(rest['shoulder' + k] as [number, number, number])), new THREE.Vector3(...(rest['elbow' + k] as [number, number, number]))]
  const line = to.sub(from)
  return new THREE.Vector3(ours.rest[3 * n], ours.rest[3 * n + 1], ours.rest[3 * n + 2]).sub(from).dot(line) / line.lengthSq() > 0.55
})
const trunk = limbs(body).filter((l) => /^(pelvis|spine|neck|head|thigh|shin)/.test(l.name))
const folder = path.join(root, 'data/motions', name[0])
const all = fs.readdirSync(folder).map((f) => f.replace('.mvm', '')).sort()
const ids = b ? all.filter((_, i) => i % +b === +a) : a ? a.split(',') : all
const SMALL = 0.025

for (const id of ids) {
  const file = path.join(folder, `${id}.mvm`)
  if (!fs.existsSync(file)) continue
  const motion = await Motion.read(read(file))
  const { stage, close } = await scene(motion, body)
  const worst: Record<string, [depth: number, moment: number]> = {}
  const moments = Math.min(60, Math.max(24, motion.track('good.q').rows - 1))
  const forms = process.env.FORMS ? Object.keys(motion.header.forms) : ['good']
  const w = new THREE.Vector3()
  for (const form of forms)
    for (let s = 0; s < moments; s++) {
      stage.pose((s / moments) * motion.frames, { [form]: 1 })
      const deep = depths(body, trunk)
      ours.each((x, y, z, part) => {
        const what = PARTS[part]
        deep(w.set(x, y, z), (l, depth) => {
          if (depth < SMALL) return
          const key = `${form === 'good' ? '' : form + ': '}${what} in ${l.name.replace(/_0?\d$/, '')}`
          if (depth > (worst[key]?.[0] ?? 0)) worst[key] = [depth, s]
        })
      }, arms)
    }
  close()
  const list = Object.entries(worst).sort((p, q) => q[1][0] - p[1][0]).map(([k, [d, s]]) => [k, +(d * 100).toFixed(1), +(s / moments).toFixed(2)])
  if (list.length) console.log(JSON.stringify([id, ...list.slice(0, 8)]))
}
