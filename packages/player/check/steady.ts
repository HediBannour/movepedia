/**
 * Looks for parts that jump from one picture to the next: bones between two segments that move much faster than the segments they lie between.
 *   tsx packages/player/check/steady.ts <male|female> [shard shards]
 * An arm that goes all the way round, as in the crawl, cannot be followed by a share of its turn without a quick passage: those are listed, but spread over some pictures.
 */
import fs from 'node:fs'
import type { Quaternion } from 'three'
import { Motion } from '../src/files'
import { Body } from '../src/mesh'
import { sample } from '../src/pose'
import { read } from '../settle/engine'

const [sex = 'male', shard = '0', shards = '1'] = process.argv.slice(2)
const degrees = (angle: number) => (angle * 180) / Math.PI
const { figure } = await Body.read(read(`data/bodies/${sex}.mvb`))
const between = figure.skeleton.bones.flatMap((b, i) => {
  const pair = b.mix ?? b.wrap
  return pair ? [{ name: b.name, i, segments: [pair[0], pair[1]] }] : []
})
const folder = `data/motions/${sex[0]}`
const rows: { id: string; at: number; name: string; by: number; segment: number }[] = []
for (const file of fs.readdirSync(folder).filter((_, i) => i % Number(shards) === Number(shard))) {
  const motion = await Motion.read(read(`${folder}/${file}`))
  const pictures = Math.min(900, Math.round((motion.frames / motion.header.fps) * 60))
  const worst = { id: file.replace('.mvm', ''), at: 0, name: '', by: 0, segment: 0 }
  let last: Quaternion[][] | null = null
  for (let k = 0; k <= pictures; k++) {
    figure.pose(sample(motion, (k / pictures) * motion.frames), motion.header.hand)
    const now = between.map(({ i, segments }) => [figure.bones[i].turn.clone(), ...segments.map((s) => figure.segments.get(s)!.turn.clone())])
    now.forEach((turns, n) => {
      if (!last) return
      const [by, ...of] = turns.map((q, c) => degrees(q.angleTo(last![n][c])))
      const segment = Math.max(...of)
      if (by - 2 * segment > worst.by - 2 * worst.segment) Object.assign(worst, { at: k / pictures, name: between[n].name, by, segment })
    })
    last = now
  }
  rows.push(worst)
}
const jumps = rows.filter((r) => r.by - 2 * r.segment > 12).sort((a, b) => b.by - a.by)
console.log(`${sex}: ${rows.length} movements, ${jumps.length} with a jump`)
for (const r of jumps) console.log(`  ${r.id} at ${r.at.toFixed(3)}: ${r.name} ${r.by.toFixed(0)}°, its segments ${r.segment.toFixed(0)}°`)
