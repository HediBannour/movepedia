/**
 * Writes into each page how long its film lasts and the joint angles that it goes through now. Run it after a film has changed:
 *   tsx packages/player/check/ranges.ts        measures the films, writes build/ranges.json
 *   tsx tools/content/angles.ts [--check]      --check changes nothing and fails when a page is late
 */
import fs from 'node:fs'
import path from 'node:path'
import { parse } from 'yaml'
import { print } from '../../packages/data/src/files'
import { Exercise } from '../../packages/data/src/schema'

const root = path.resolve(import.meta.dirname, '../..')
const folder = path.join(root, 'data/exercises')
const check = process.argv.includes('--check')
const ranges = JSON.parse(fs.readFileSync(path.join(root, 'build/ranges.json'), 'utf8')) as Record<string, { seconds: number; angles: Record<string, [number, number]> }>

let late = 0
for (const name of fs.readdirSync(folder)) {
  const file = path.join(folder, name)
  const text = fs.readFileSync(file, 'utf8')
  const e = Exercise.parse(parse(text))
  if (!e.animation) continue
  const film = ranges[e.animation.file]
  if (!film) throw new Error(`${e.slug}: ${e.animation.file} is not in build/ranges.json`)
  // Less than 15° is not a movement of that joint.
  const angles = Object.fromEntries(Object.entries(film.angles).filter(([joint, [low, high]]) => joint !== 'trunk' && high - low >= 15))
  const now = { file: e.animation.file, seconds: film.seconds, angles, source: e.animation.source }
  if (JSON.stringify(now) === JSON.stringify(e.animation)) continue
  late++
  if (check) { console.log(e.slug, JSON.stringify(e.animation), '->', JSON.stringify(now)); continue }
  e.animation = now
  const page = print(e)
  fs.writeFileSync(file, text.includes('\npractices:') ? page : page.replace('practices: []\n', ''))
}
console.log(late, check ? 'pages are late' : 'pages changed')
if (check && late) process.exitCode = 1
