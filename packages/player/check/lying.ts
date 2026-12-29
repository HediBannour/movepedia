/**
 * Finds bodies that lie on something with one end only: shoulders on the mat and hips in the air, or the other way round.
 * all.ts looks at the lowest part of the trunk, so it cannot see this.
 *   tsx packages/player/check/lying.ts <male|female> [id,id]
 * Prints how far the shoulders, the hips and the legs stay above what is under them, in centimetres: at their lowest moment, and halfway.
 * Many are meant to: a bridge, a plank, a leg that is raised. A person reads the list.
 */
import fs from 'node:fs'
import path from 'node:path'
import YAML from 'yaml'
import { Motion } from '../src/files'
import { Body } from '../src/mesh'
import { ENDS, ends } from '../settle/ends'
import { PARTS, read, root } from '../settle/engine'
import { BROAD, scene } from '../settle/ground'
import { skin } from '../settle/skin'

const [name = 'male', chosen] = process.argv.slice(2)
const body = await Body.read(read(`data/bodies/${name}.mvb`))
const ours = skin(body, { feet: 9, hands: 9, rest: 5 })
const which = ends(body.header)
const end = ours.part.map((p, n) => which(PARTS[p]!, ours.rest[3 * n + 1]!))
const folder = path.join(root, 'data/exercises')
const lies = fs.readdirSync(folder).map((f) => YAML.parse(fs.readFileSync(path.join(folder, f), 'utf8')) as { slug?: string; position: string; animation?: { file: string } }).filter((e) => e.animation && (chosen ? chosen.split(',').includes(e.animation.file) : /^(side|supine|prone)$/.test(e.position)))
const rows: { id: string; position: string; low: number[]; half: number[] }[] = []
const seen = new Set<string>()
for (const { position, animation } of lies) {
  const id = animation!.file
  if (seen.has(id)) continue
  seen.add(id)
  const motion = await Motion.read(read(path.join(root, 'data/motions', name[0]!, `${id}.mvm`)))
  if (motion.header.water) continue
  const { stage, ground, close } = await scene(motion, body)
  const found: number[][] = []
  for (let s = 0; s < 9; s++) {
    stage.pose(Math.round(((s + 0.5) / 9) * motion.frames) % motion.frames, { good: 1 })
    const floor = ground()
    const gaps = [9, 9, 9]
    ours.each((x, y, z, part, n) => {
      const e = end[n]!
      if (e < 0) return
      const gap = y - floor.under(x, y, z, undefined, BROAD[part])
      if (gap < gaps[e]!) gaps[e] = gap
    })
    found.push(gaps)
  }
  close()
  const of = (e: number) => found.map((g) => g[e]!).sort((a, b) => a - b)
  rows.push({ id, position, low: ENDS.map((_, e) => of(e)[0]!), half: ENDS.map((_, e) => of(e)[4]!) })
}
const cm = (x: number) => (100 * x).toFixed(1).padStart(6)
console.log(`${''.padEnd(48)}${ENDS.map((e) => e.padStart(13)).join('')}`)
for (const r of rows.sort((a, b) => a.position.localeCompare(b.position) || b.half[1]! - a.half[1]!)) console.log(`${r.position.padEnd(8)}${r.id.padEnd(40)}${ENDS.map((_, e) => ` ${cm(r.low[e]!)}${cm(r.half[e]!)}`).join('')}`)
