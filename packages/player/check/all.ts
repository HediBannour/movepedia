/**
 * Plays every movement and every mistake on one of our bodies, without a screen, next to the plain body for which it was calculated,
 * and measures in centimetres what touches what.
 *   tsx packages/player/check/all.ts <body> [shard shards]     writes build/check/<body>-<shard>.json; then node packages/player/check/report.mjs. EACH=1 also prints every moment
 *   tsx packages/player/check/all.ts <body> only id,id         prints every moment, and writes the sums in build/check/only/<body>.json for tools/contribution.ts
 *   tsx packages/player/check/all.ts <body> some id,id         measures these again and puts them in the files that are there
 * foot, palm   height above the thing under them, compared with the plain body, whenever that is less than 3 cm
 * beside       a foot that misses what the foot of the plain body has under its ball or its heel, for more than two points out of three: how much lower the next thing is
 * rest         what lies, sits or kneels: the smallest gap of all parts that should touch something
 * sink         the part that goes deepest into a bench, a seat or the floor, deeper than on the plain body
 * grip         distance between the middle of the closed hand and the place where the movement puts it
 * under        deepest point of the body below the floor; wrong: the same for each mistake, when it is more than 2 cm
 */
import fs from 'node:fs'
import path from 'node:path'
import { Vector3 } from 'three'
import { Motion, TURN, type Track } from '../src/files'
import { Body } from '../src/mesh'
import { joints, looksDown, PARTS, points, read, rig, root } from '../settle/engine'
import { Foot, type Stand } from '../settle/foot'
import { BROAD, scene } from '../settle/ground'
import { skin } from '../settle/skin'
import { sample } from '../src/pose'

const [name, shard = '0', shards = '1'] = process.argv.slice(2)
const sex = name.split('-')[0]
const body = await Body.read(read(`data/bodies/${name}.mvb`))
const ours = skin(body)
const cm = (x: number) => Math.round(x * 1000) / 10
const CARRIES = PARTS.map((p) => /^(trunk|thigh|shin|fore|upper)/.test(p))
/** The points of a foot, gathered to be measured together. */
const sole = (of: number[], rest: (n: number) => [y: number, z: number]) => ({ foot: new Foot(of.map(rest)), at: new Map(of.map((n, i) => [n, i])), now: new Float64Array(3 * of.length) })
const SIDES = ['footL', 'footR'].map((n) => PARTS.indexOf(n as (typeof PARTS)[number]))
const ourSoles = SIDES.map((part) => sole([...ours.part.keys()].filter((n) => ours.part[n] === part), (n) => [ours.rest[3 * n + 1], ours.rest[3 * n + 2]]))
const worse = (a: number | null, b: number) => (a === null || Math.abs(b) > Math.abs(a) ? b : a)
const MOMENTS = Number(process.env.MOMENTS ?? 9)

const folder = path.join(root, 'data/motions', sex[0])
const ids = shard === 'only' || shard === 'some' ? shards.split(',') : fs.readdirSync(folder).map((f) => f.replace('.mvm', '')).filter((_, i) => i % Number(shards) === Number(shard))
const out = []
for (const id of ids) {
  const r = { id, errors: [] as string[], foot: null as number | null, beside: null as number | null, palm: null as number | null, rest: null as number | null, sink: 0, grip: null as number | null, under: 9, wrong: {} as Record<string, number> }
  try {
    const motion = await Motion.read(read(path.join(folder, `${id}.mvm`)))
    const { hand, water, forms, free } = motion.header
    const plain = rig(hand, sex)
    // The film, one stored pose after the other: both bodies are measured in the same pose, even in a kick that lasts a tenth of a second.
    let key = 'good'
    const film = Object.create(motion) as Motion
    const steps = (rows: number): Track => ({ rows, columns: 1, data: Int16Array.from({ length: rows }, (_, r) => Math.round(r / (rows - 1) / TURN)) })
    Object.assign(film, { has: (k: string) => motion.has(k), track: (k: string) => (k === 'depth' ? steps(motion.track(key + '.q').rows) : motion.track(k)) })
    const { stage, ground, close } = await scene(film, body)
    const plainSoles = SIDES.map((part) => sole([...plain.part.keys()].filter((n) => plain.part[n] === part), (n) => [plain.foot[2 * n], plain.foot[2 * n + 1]]))
    const measure = (gaps: Float64Array, floor: ReturnType<typeof ground>, soles: typeof ourSoles, down: ReturnType<typeof looksDown>, each: (call: (x: number, y: number, z: number, part: number, n: number) => void) => void) => {
      const palms: Record<number, number[]> = {}
      gaps.fill(9)
      let low = 9
      each((x, y, z, part, n) => {
        if (y < low) low = y
        const side = SIDES.indexOf(part)
        if (side >= 0) return soles[side].now.set([x, y, z], 3 * soles[side].at.get(n)!)
        const gap = y - floor.under(x, y, z, undefined, BROAD[part])
        if (/^hand/.test(PARTS[part])) {
          if (hand === 'palm-flat') (palms[part] ??= []).push(gap)
          if (gap < gaps[part]) gaps[part] = gap
        } else if (gap < gaps[part] && down(x, y, z, part)) gaps[part] = gap
      })
      return { palms, low, stands: soles.map(({ foot, now }) => foot.on(now, floor)), ends: soles.map(({ foot, now }) => foot.under(now, floor)) }
    }
    const [mine, theirs] = [new Float64Array(PARTS.length), new Float64Array(PARTS.length)]
    const rows = motion.track('good.q').rows
    const depth = motion.track('depth')
    for (let s = 0; s < MOMENTS; s++) {
      // Spread over time, not over the poses: a hold counts as long as it lasts.
      const frame = Math.round(((s + 0.5) / MOMENTS) * motion.frames) % motion.frames
      const at = Math.round(Math.min(1, Math.max(0, depth.data[frame] / 32767)) * (rows - 1))
      stage.pose(at, { good: 1 })
      for (const b of body.figure.bones) if (![...b.place.toArray(), ...b.turn.toArray()].every(Number.isFinite)) r.errors.push('not a number')
      const floor = ground()
      const M = joints(motion, 'good', at, body.header)
      const { up, grasp, feet, along } = sample(film, at)
      const { low, stands, ends } = measure(mine, floor, ourSoles, looksDown(M, body.header, up), (call) => ours.each(call))
      const { palms, stands: plainStands } = measure(theirs, floor, plainSoles, looksDown(M, body.header), (call) => points(plain, M, call))
      if (water) continue
      r.under = Math.min(r.under, low)
      let [rest, touches] = [Infinity, false]
      plainStands.forEach((their: Stand, i) => {
        if (Math.abs(their.gap) > 0.03) return // in the air, or held by a roller or a steep plate
        const own = stands[i]
        const other = Math.max(Math.abs(own.front - their.front), Math.abs(own.back - their.back))
        const off = (['front', 'back'] as const).filter((e) => ends[i][e].filter((h) => h > their[e] - 0.012).length < ends[i][e].length / 3)
        r.beside = worse(r.beside, Math.max(0, ...off.map((e) => their[e] - own[e])))
        // The toes of a leg that lies on its front were brought nearer to the floor than those of the plain body: see settle/lie.ts.
        const meant = feet[i] ? Math.min(their.gap, feet[i][0]) : their.gap
        r.foot = worse(r.foot, (other < 0.012 ? own : ourSoles[i].foot.above(ourSoles[i].now, their.front, their.back)).gap - Math.max(0, meant))
      })
      const hips = M[12 * 0 + 7] + M[4] * body.header.rest.hips[0] + M[5] * body.header.rest.hips[1] + M[6] * body.header.rest.hips[2]
      PARTS.forEach((part, i) => {
        if (/^foot/.test(part)) return
        if (/^hand/.test(part)) {
          if (hand !== 'palm-flat' || grasp[part.endsWith('L') ? 0 : 1] > 0) return
          const their = palms[i].sort((a, b) => a - b)[Math.floor(palms[i].length * 0.02)]
          if (their < 0.03) r.palm = worse(r.palm, mine[i] - Math.max(0, their))
        } else {
          if (CARRIES[i] && (/^(trunk|thigh|shin)/.test(part) || hips < 0.75) && theirs[i] <= 0.008 && mine[i] < 0.06) { touches = true; rest = Math.min(rest, mine[i] - Math.max(0, theirs[i])) }
          if (/^(trunk|thigh|shin|head)/.test(part) && theirs[i] < 0.06 && mine[i] > -0.06) r.sink = Math.max(r.sink, Math.min(0, theirs[i]) - mine[i])
        }
      })
      if (touches) r.rest = r.rest === null ? rest : Math.max(r.rest, rest)
      if (/grip|over/.test(hand)) (['L', 'R'] as const).forEach((k) => {
        const o = 12 * [10, 18][k === 'L' ? 0 : 1]
        const goal = new Vector3(M[o + 3], M[o + 7] + (free ? up : 0), M[o + 11]).add(along[k === 'L' ? 0 : 1] ?? new Vector3())
        r.grip = worse(r.grip, body.figure.hold(k).place.distanceTo(goal))
      })
      if (shard === 'only' || process.env.EACH) console.log(id, s, PARTS.map((p, i) => `${p} ${cm(theirs[i])}/${cm(mine[i])}`).join('  '), 'up', cm(up), 'feet', stands.map((own, i) => [own, plainStands[i]].map((x) => [x.gap, x.front, x.back].map(cm).join(' ')).join(' / ')).join('  '))
    }
    if (!water) for (const form of Object.keys(forms)) {
      if (form === 'good' || forms[form] === 'good') continue
      let deepest = 9
      key = forms[form]
      const last = motion.track(key + '.q').rows - 1
      for (let s = 0; s < 4; s++) { stage.pose(Math.round(((s + 0.5) / 4) * last), { [form]: 1 }); ours.each((_x, y) => { if (y < deepest) deepest = y }) }
      if (deepest < -0.02) r.wrong[form] = cm(deepest)
    }
    close()
  } catch (e) { r.errors.push(String(e)) }
  out.push({ ...r, foot: r.foot && cm(r.foot), beside: r.beside && cm(r.beside), palm: r.palm && cm(r.palm), rest: r.rest && cm(r.rest), sink: cm(r.sink), grip: r.grip && cm(r.grip), under: r.under === 9 ? null : cm(r.under) })
}
const results = path.join(root, 'build/check')
if (shard === 'some') {
  const again = new Map(out.map((r) => [r.id, r]))
  // One line per film, so that several of these may run side by side: report.mjs reads the last one.
  fs.appendFileSync(path.join(results, `${name}-again.jsonl`), [...again.values()].map((r) => JSON.stringify(r) + '\n').join(''))
} else {
  const file = path.join(results, shard === 'only' ? `only/${name}.json` : `${name}-${shard}.json`)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, JSON.stringify(out))
  console.log(name, shard, out.length, 'done')
}
