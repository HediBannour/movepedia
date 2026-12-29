/**
 * Decides which movements a body of another shape may show: no arm through the trunk or the thighs, no bar through the belly,
 * nothing deep in the floor. In a seat or on a bench, the anatomical body of the same sex is the measure.
 *   tsx packages/player/check/shapes.ts <body> [shard shards]      writes build/check/shapes/<body>-<shard>.json, in centimetres
 *   tsx packages/player/check/shapes.ts gather                     writes data/bodies/shapes.json: for each body, the movements that it cannot show
 */
import fs from 'node:fs'
import path from 'node:path'
import { Vector3 } from 'three'
import { Motion } from '../src/files'
import { Body } from '../src/mesh'
import { sample } from '../src/pose'

const root = path.resolve(import.meta.dirname, '../../..')
const read = (f: string) => { const b = fs.readFileSync(path.join(root, f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer }
const out = path.join(root, 'build/check/shapes')
interface Row { id: string; hand: number; arm: number; belly: number; bar: number; under: number; seat: number }

/** Most that is allowed, in centimetres. Soft parts give way where a real body would: a forearm on the belly, a thigh against it, a seat. A hand that goes deeper than its own thickness has disappeared. */
const LIMIT = { hand: 3, arm: 6, belly: 9, bar: 3, under: 3, seat: 6 }

if (process.argv[2] === 'gather') {
  // The two anatomical bodies are the measure: they show everything.
  const rows = fs.readdirSync(out).filter((f) => /-\d+\.json$/.test(f) && !/^(fe)?male-\d/.test(f))
  const all: Record<string, { not: string[] }> = {}
  for (const f of rows) {
    const name = f.replace(/-\d+\.json$/, '')
    const list = JSON.parse(fs.readFileSync(path.join(out, f), 'utf8')) as Row[]
    ;(all[name] ??= { not: [] }).not.push(...list.filter((r) => (Object.keys(LIMIT) as (keyof typeof LIMIT)[]).some((k) => r[k] > LIMIT[k])).map((r) => r.id))
  }
  for (const [name, x] of Object.entries(all)) { x.not.sort(); console.log(name, x.not.length, 'movements left out') }
  fs.writeFileSync(path.join(root, 'data/bodies/shapes.json'), JSON.stringify(Object.fromEntries(Object.entries(all).sort()), null, 1) + '\n')
  process.exit()
}

const [name, shard = '0', shards = '1'] = process.argv.slice(2)
const sex = name.split('-')[0]
interface Points { index: number[]; at: Vector3[]; out: Vector3[] }
async function open(file: string) {
  const body = await Body.read(read(`data/bodies/${file}.mvb`))
  const { position, normal, skinIndex, skinWeight } = body.mesh.geometry.attributes
  const smooth = body.header.kind === 'smooth'
  const muscles = new Set(body.header.structures.filter((s) => s.layer !== 'bones').map((s) => s.cell))
  const paint = body.mesh.geometry.attributes.paint
  const height = (bone: string) => body.header.bones.find((x) => x.name === bone)!.at[1]
  const [shoulder, elbow, wrist, hip, knee] = ['upper_arm_r', 'forearm_r', 'hand_r', 'thigh_r', 'shin_r'].map(height)
  const every = smooth ? 9 : 13
  const names = ['skin', 'torso', 'thigh', 'arm', 'hand', 'rest'] as const
  const parts = Object.fromEntries(names.map((n) => [n, { index: [], at: [], out: [] } as Points])) as Record<(typeof names)[number], Points>
  const seen: Record<string, number> = {}
  for (let i = 0; i < position.count; i++) {
    let b = 0
    for (let c = 1; c < 4; c++) if (skinWeight.getComponent(i, c) > skinWeight.getComponent(i, b)) b = c
    const bone = body.header.bones[skinIndex.getComponent(i, b)].name
    if (!smooth && !muscles.has(paint.getX(i))) continue
    if ((seen[bone] = (seen[bone] ?? 0) + 1) % every) continue
    const y = position.getY(i)
    const into: Points[] = []
    if (/^(hand|index|middle|ring|little|thumb)/.test(bone)) into.push(parts.hand)
    // Near the elbow, a folded forearm always touches its own arm.
    else if (/^(forearm|radius)/.test(bone)) { if (y < elbow - 0.25 * (elbow - wrist)) into.push(parts.arm) }
    // The skin that a hand must not go through has no hole: trunk, shoulders and legs in one piece. Otherwise a point in front of an opening would count as inside.
    else if (/^(pelvis|spine|root|clavicle|scapula|thigh|shin)/.test(bone) || (/^upper_arm/.test(bone) && y > (shoulder + elbow) / 2)) {
      into.push(parts.skin)
      if (/^(pelvis|spine|root)/.test(bone) && y > hip + 0.05) into.push(parts.torso)
      if (/^thigh/.test(bone) && y < hip - 0.4 * (hip - knee)) into.push(parts.thigh)
    } else into.push(parts.rest)
    for (const set of into) { set.index.push(i); set.at.push(new Vector3()); set.out.push(new Vector3()) }
  }
  const tip = new Vector3()
  const place = () => {
    body.update()
    for (const set of Object.values(parts)) set.index.forEach((i, n) => {
      const p = set.at[n].fromBufferAttribute(position, i)
      tip.fromBufferAttribute(normal, i).normalize().multiplyScalar(0.01).add(p)
      body.mesh.applyBoneTransform(i, p)
      body.mesh.applyBoneTransform(i, tip)
      set.out[n].copy(tip).sub(p).normalize()
    })
  }
  return { body, parts, place }
}
type Open = Awaited<ReturnType<typeof open>>

/** How deep a point lies under a skin, in metres; 0 outside. */
function depth(p: Vector3, skin: Points) {
  let best = Infinity
  let n = -1
  for (let i = 0; i < skin.at.length; i++) {
    const d = p.distanceToSquared(skin.at[i])
    if (d < best) [best, n] = [d, i]
  }
  const far = Math.sqrt(best)
  if (far > 0.15) return 0
  const inside = skin.at[n].clone().sub(p).dot(skin.out[n])
  // Straight below the nearest skin, not beside it: what stands in front of an opening is outside.
  return inside > 0.5 * far ? inside : 0
}
/** The depth that a tenth of the deepest points pass, so that one stray point decides nothing. */
const most = (list: number[]) => list.sort((a, b) => b - a)[Math.min(3, list.length - 1)] ?? 0
const lowest = (o: Open) => Math.min(...[o.parts.skin, o.parts.rest].flatMap((x) => x.at.map((p) => p.y)))
const under = (o: Open) => Math.min(...o.parts.skin.at.map((p) => p.y))

const soft = await open(name)
const hard = await open(sex)
const catalogue = new Map((JSON.parse(fs.readFileSync(path.join(root, 'build/public/data/v1/exercises.json'), 'utf8')).exercises as { animation: { file: string } | null; position: string; equipment: { id: string }[] | string[] }[]).filter((e) => e.animation).map((e) => [e.animation!.file, e]))
const rows: Row[] = []
for (const id of fs.readdirSync(path.join(root, 'data/motions', sex[0])).map((f) => f.replace('.mvm', '')).filter((id, i) => (process.env.ONLY ? process.env.ONLY.split(',').includes(id) : i % Number(shards) === Number(shard)))) {
  const motion = await Motion.read(read(`data/motions/${sex[0]}/${id}.mvm`))
  const e = catalogue.get(id)
  const gear = JSON.stringify(e?.equipment ?? [])
  // One straight bar between the hands: not a trap bar, which goes round the body, nor straps.
  const long = /"(barbell|ez_bar|smith_machine)"/.test(gear) && /grip|over/.test(motion.header.hand)
  const rests = !!motion.header.stationary || !!motion.header.pieces?.length || !!motion.header.parts?.length
  const seen = { hand: 0, arm: 0, belly: 0, bar: 0, under: 0, seat: 0 }
  for (const form of Object.keys(motion.header.forms)) {
    const steps = form === 'good' ? 8 : 2
    for (let s = 0; s < steps; s++) {
      const moment = sample(motion, ((s + 0.5) / steps) * motion.frames, { [form]: 1 })
      soft.body.figure.pose(moment, motion.header.hand)
      soft.place()
      const { skin, torso, thigh, arm, hand } = soft.parts
      const into = (part: Points) => most(part.at.map((p) => depth(p, skin)))
      const [inHand, inArm] = [into(hand), into(arm)]
      seen.hand = Math.max(seen.hand, inHand)
      seen.arm = Math.max(seen.arm, inArm)
      if (process.env.TELL && (inHand > 0.02 || inArm > 0.04)) console.log(id, form, ((s + 0.5) / steps).toFixed(2), 'hand', (inHand * 100).toFixed(1), 'forearm', (inArm * 100).toFixed(1))
      seen.belly = Math.max(seen.belly, most(thigh.at.map((p) => depth(p, torso))))
      if (!motion.header.water) seen.under = Math.max(seen.under, -lowest(soft))
      if (long) {
        const [a, b] = [soft.body.figure.hold('L').place, soft.body.figure.hold('R').place]
        seen.bar = Math.max(seen.bar, most(Array.from({ length: 15 }, (_, i) => { const p = a.clone().lerp(b, i / 14); return depth(p, skin) })))
      }
      if (rests && /seated|supine|prone|kneeling|side/.test(e?.position ?? '')) {
        hard.body.figure.pose(moment, motion.header.hand)
        hard.place()
        seen.seat = Math.max(seen.seat, under(hard) - under(soft))
      }
    }
  }
  const cm = (k: keyof typeof seen) => Math.round(Math.max(0, seen[k]) * 1000) / 10
  rows.push({ id, hand: cm('hand'), arm: cm('arm'), belly: cm('belly'), bar: cm('bar'), under: cm('under'), seat: cm('seat') })
}
fs.mkdirSync(out, { recursive: true })
fs.writeFileSync(path.join(out, `${name}-${shard}.json`), JSON.stringify(rows))
console.log(name, shard, rows.length, 'movements')
