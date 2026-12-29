/**
 * Looks for sheets whose text says that the arms or the legs are straight, and whose film never shows them straight.
 * It only finds sheets worth a look.   tsx packages/player/check/straight.ts [male|female] [degrees] [id ...]
 */
import fs from 'node:fs'
import path from 'node:path'
import { load } from '../../data/src/files'
import { Motion } from '../src/files'
import { Body } from '../src/mesh'
import { sample } from '../src/pose'

const root = path.resolve(import.meta.dirname, '../../..')
const args = process.argv.slice(2)
const sex = args[0] === 'female' || args[0] === 'male' ? args.shift()! : 'male'
const limit = args.length && /^\d+$/.test(args[0]) ? Number(args.shift()) : 30
const read = (f: string) => {
  const b = fs.readFileSync(path.join(root, f))
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer
}
const body = await Body.read(read(`data/bodies/${sex}.mvb`))
const place = (n: string) => body.figure.segments.get(n)!.place

const adjective = '(?:straight|long|extended)'
const said = (one: string, joint: string) => {
  const limb = `(?:${one}s?|${joint}s?)`
  const between = '(?: (?:are|is|stay|stays|kept|almost|nearly|fully|quite|as|again|very)){0,3}'
  const elsewhere = '(?! (?:down|back|up|ahead|forward|out|from|in|to|on|across|above|against))'
  return new RegExp(`\\b${adjective} ${limb}\\b|\\b${limb}${between} ${adjective}\\b${elsewhere}|\\bstraighten (?:your|both|the)(?: \\w+)? ${limb}\\b`, 'i')
}
const LIMBS = [
  { name: 'legs', text: said('leg', 'knee'), both: /\b(?:legs|knees)\b/i, chain: ['thigh', 'shin', 'foot'] },
  { name: 'arms', text: said('arm', 'elbow'), both: /\b(?:arms|elbows)\b/i, chain: ['upper', 'ulna', 'hand'] },
] as const
/** "Almost straight", "as far as you can", "without locking" leave some room. */
const soft = /\b(?:almost|nearly|slightly|fairly|soft|without|never|not|as far as|if you can)\b/i

const found: [number, string][] = []
for (const e of load(root).exercises) {
  if (!e.animation || (args.length && !args.includes(e.slug))) continue
  const lines = LIMBS.map((limb) => ({ limb, line: e.steps.en?.find((s) => limb.text.test(s)) })).filter((x) => x.line)
  if (!lines.length) continue
  const motion = await Motion.read(read(`data/motions/${sex === 'female' ? 'f' : 'm'}/${e.animation.file}.mvm`))
  const least = lines.map(() => [180, 180])
  for (let i = 0; i < 32; i++) {
    body.figure.pose(sample(motion, (i / 32) * motion.frames), motion.header.hand)
    lines.forEach(({ limb }, n) => {
      for (const [j, side] of ['L', 'R'].entries()) {
        const [a, b, c] = limb.chain.map((s) => place(s + side))
        const bend = (b.clone().sub(a).angleTo(c.clone().sub(b)) * 180) / Math.PI
        least[n][j] = Math.min(least[n][j], bend)
      }
    })
  }
  lines.forEach(({ limb, line }, n) => {
    const phrase = limb.text.exec(line!)![0]
    const bend = limb.both.test(phrase) ? Math.max(...least[n]) : Math.min(...least[n])
    if (bend > limit + (soft.test(line!) ? 14 : 0)) found.push([bend, `${e.slug}: ${limb.name} never closer than ${Math.round(bend)}° to straight | ${line}`])
  })
}
for (const [, line] of found.sort((a, b) => b[0] - a[0])) console.log(line)
console.log(`${found.length} sheets to look at (${sex}, more than ${limit}°)`)
