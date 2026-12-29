/**
 * A body that lies down rests on its shoulders, on its hips, and mostly on its head; on its belly, on its thighs and its toes too. Ours have less
 * flesh on the seat and on the thighs than the plain one, a woman on her side has wider hips than shoulders, and the plain body is not always
 * quite down itself: laid down like a plank, one end stays in the air.
 */
import { LENGTH, TURN, type Track } from '../src/files'
import type { Stage } from '../src/stage'
import { PARTS } from './engine'
import type { ends, knees, skull } from './ends'
import { BROAD, type Ground } from './ground'
import type { skin } from './skin'

/** The plain body lies on something when its shoulders and its hips come at least this near to it, at one moment of the good form. */
const NEAR = [0.03, 0.055]
/** Its head rests when the skull is not further up than this, compared with a flat back and a straight neck. */
const CLOSE = 0.075
/** A neck that bends back further than this, or to a side, looks broken: 24 degrees. */
const NECK = 0.42
/** On the belly the hips come nearer than this: a push-up only comes close to the floor. */
const BELLY = 0.025
/** The same for a knee under a thigh that looks down, and for the toes. */
const [KNEE, TOES] = [0.06, 0.15]
/** What an end lacks at its lowest is given back while it rises by so much: a bridge begins on the floor, and is as high as before at the top. */
const RISE = 0.1
/** Skin that goes this deep into the floor does not show. */
const SOFT = 0.003
/** The most that a trunk tips, that a head turns, and that a thigh comes down: 12, 40 and 14 degrees. */
const MOST = [0.21, 0.7, 0.24]
/** Less cannot be seen: 3 mm at the hips. */
const LEAST = 0.006
const CELL = 0.02

const least = (a: Float64Array) => a.every((x) => Math.abs(x) < LEAST)
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
const smooth = (x: number) => clamp(x, 0, 1) ** 2 * (3 - 2 * clamp(x, 0, 1))
const is = (test: RegExp) => PARTS.map((p) => test.test(p))
const [BODY, HEAD, ARMS] = [is(/^(trunk|head|thigh|shin|foot)/), is(/^head/), is(/^(upper|fore|hand)/)]
/** How far something is above its support, less the skin that gives way. */
const air = (gap: number) => Math.max(0, gap + SOFT)

type Each = (call: (x: number, y: number, z: number, part: number) => void) => void
/** How high a head is above what is under it: the floor, a bench, or an arm of the same body. `far` tells where, from the neck. Give the points of the skull and of the arms. */
export function headAbove(each: Each, floor: Ground, neck?: { x: number; z: number }) {
  const cell = (x: number, z: number) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL)
  const arms = new Map<number, number>()
  const head: [number, number, number][] = []
  each((x, y, z, part) => {
    if (HEAD[part]) head.push([x, y, z])
    else if (ARMS[part]) arms.set(cell(x, z), Math.max(y, arms.get(cell(x, z)) ?? -9))
  })
  let [gap, far] = [9, 0]
  const lowest = Math.min(...head.map(([, y]) => y))
  for (const [x, y, z] of head) {
    if (y > lowest + 0.05) continue // an arm beside the ears carries nothing
    const arm = arms.get(cell(x, z)) ?? -9
    const h = y - Math.max(floor.under(x, y, z), arm < y + 0.06 ? arm : -9)
    if (h < gap) [gap, far] = [h, neck ? Math.hypot(x - neck.x, z - neck.z) : 0]
  }
  return { gap, far }
}

/** One form of a film on its stage. Row r is its stored pose r, with the arrays that were added so far. */
export interface Scene {
  key: string
  rows: number
  /** The rows that are measured: the others lie between two of them. */
  used: number[]
  stage: Stage
  ground(): Ground
  ours: ReturnType<typeof skin>
  end: ReturnType<typeof ends>
  knee: ReturnType<typeof knees>
  skull: ReturnType<typeof skull>
  /** For every measured row, how high the shoulders, the hips and the head of the plain body are above what is under them, */
  theirs: number[][]
  /** and its knees and feet, L and R. Null when something is fixed to its feet. */
  legs: { knees: number[]; feet: number[] }[] | null
  added: Map<string, Track>
  /** Moves the whole body up or down until the same parts touch the same things. Done again after each change. */
  lift(): void
  /** An average over the rows nearby: nothing jumps. */
  soften(a: ArrayLike<number>): Float64Array<ArrayBuffer>
  /** What hand L (0) or R (1) holds in row r: some points of it, and how thick it is around them. Null when it is fixed somewhere. */
  load(side: number, r: number): { points: [x: number, y: number, z: number][]; thick: number } | null
  /** The hands stay where they are when the body is lifted. */
  still: boolean
}

/** What the good form tells its mistakes: how low its shoulders, hips and head come, what they lack there, and how the head slopes then. What is too high in a mistake must stay too high. */
export interface Rest { low: number[]; lack: number[]; slope: number; belly: number; knees: ({ low: number; lack: number; toes: number } | null)[] }

export function lie(s: Scene, good: Rest | null): Rest | null {
  const { key, rows, used, stage, ours, theirs, added } = s
  const low = good?.low ?? [0, 1, 2].map((e) => Math.min(...used.map((r) => theirs[r][e])))
  /** Up on the hands or the forearms: only the legs lie. */
  const propped = low[0] > NEAR[0]
  const end = ours.part.map((p, n) => s.end(PARTS[p], ours.rest[3 * n + 1]))
  const both = end.map((e) => e === 0 || e === 1)
  const above = ours.part.map((p, n) => ARMS[p] || (HEAD[p] && s.skull(ours.rest[3 * n + 1])))
  /** The back of a head is further forward than the back: on our man by 6 cm. */
  const back = (of: (n: number) => boolean) => ours.part.reduce((z, _, n) => (of(n) ? Math.min(z, ours.rest[3 * n + 2]) : z), 9)
  const near = CLOSE + back((n) => HEAD[ours.part[n]] && above[n]) - back((n) => PARTS[ours.part[n]] === 'trunk' && end[n] === 0)
  /** Hips that never come down: such a body only rests its head, when it stands on its shoulders. */
  const high = low[1] > (propped ? BELLY : NEAR[1])
  if (high && (propped || low[2] > near)) return null
  const knee = ours.part.map((p, n) => s.knee(PARTS[p], ours.rest[3 * n + 1]))
  const under = knee.map((k) => k >= 0)
  const { figure } = stage.body
  const { neck, shoulderL, shoulderR } = figure.skeleton.rest
  const at = (p: number[]) => figure.carry('chest', stage.body.mesh.position.clone().set(p[0], p[1], p[2]))

  /** How high both ends are above what is under them, how far the hips are from the shoulders along the floor, and how the trunk slopes up: from 1 when it sits to -1 when it stands on the shoulders. */
  const trunk = (r: number) => {
    stage.pose(r, { good: 1 })
    const floor = s.ground()
    const pivot = at(shoulderL).lerp(at(shoulderR), 0.5)
    const spine = at(neck).sub(figure.segments.get('pelvis')!.place)
    const front = pivot.clone().set(0, 0, 1).applyQuaternion(figure.segments.get('chest')!.turn).y
    const gaps = [9, 9]
    let far = 0
    ours.each((x, y, z, part, n) => {
      const h = y - floor.under(x, y, z, undefined, BROAD[part])
      if (h >= gaps[end[n]]) return
      gaps[end[n]] = h
      if (end[n] === 1) far = Math.hypot(x - pivot.x, z - pivot.z)
    }, both)
    return { gaps, far, front, slope: spine.y / spine.length() }
  }
  /** How high the skull is, how far from the neck it comes down, how much further the neck may bend that way, and how the head slopes up. */
  const head = (r: number) => {
    stage.pose(r, { good: 1 })
    const [chest, own] = ['chest', 'head'].map((n) => stage.body.mesh.position.clone().set(0, 1, 0).applyQuaternion(figure.segments.get(n)!.turn))
    const bent = Math.atan2(figure.nape().dot(own.clone().cross(chest)), chest.dot(own))
    return { ...headAbove((call) => ours.each(call, above), s.ground(), at(neck)), room: Math.max(0, NECK - bent), up: Math.asin(clamp(own.y, -1, 1)) }
  }
  /** How high both knees are, how far from the hips, and how much each thigh looks down. */
  const thighs = (r: number) => {
    stage.pose(r, { good: 1 })
    const floor = s.ground()
    const both = (['L', 'R'] as const).map((k) => figure.segments.get('thigh' + k)!)
    const [gaps, far] = [[9, 9], [0, 0]]
    ours.each((x, y, z, part, n) => {
      const h = y - floor.under(x, y, z, undefined, BROAD[part])
      if (h < gaps[knee[n]]) [gaps[knee[n]], far[knee[n]]] = [h, Math.hypot(x - both[knee[n]].place.x, z - both[knee[n]].place.z)]
    }, under)
    return { gaps, far, down: both.map(({ turn }) => smooth((-stage.body.mesh.position.clone().set(0, 0, 1).applyQuaternion(turn).y - 0.4) / 0.4)) }
  }
  /** From 1 where an end rests to 0 where it is well above. A head may stay down all along while it is not always at its lowest. */
  const rests = (e: number, r: number) => 1 - smooth((theirs[r][e] - (e === 2 ? near : low[e] + 0.01)) / RISE)
  /** What an end lacks where it rests, and how high it may stay in every row. */
  const aim = (gaps: number[], down: number[], known?: number) => {
    const lack = known ?? Math.max(0, ...gaps.filter((_, i) => down[i] > 0.95).map(air))
    return { lack, goal: gaps.map((gap, i) => air(gap) - down[i] * Math.min(air(gap), lack)) }
  }

  const first = used.map(trunk)
  /** On its belly, on its back or on its side? */
  const prone = first.map(({ front }) => front < -0.5)
  if (!good && (prone[used.findIndex((r) => theirs[r][1] === low[1])] ? low[1] > BELLY : propped)) return null
  const level = (slope: number) => 1 - smooth((Math.abs(slope) - 0.6) / 0.2)
  const calm = used.map((r, i) => (propped || high ? 0 : level(first[i].slope) * rests(0, r) * rests(1, r)))
  const down = calm.map((x, i) => (prone[i] ? 0 : x))
  const [shoulders, hips] = [0, 1].map((e) => aim(first.map(({ gaps }) => gaps[e]), down, good?.lack[e]))
  const done: Rest = { low, lack: [shoulders.lack, hips.lack, 0], slope: good?.slope ?? 0, belly: good?.belly ?? 0, knees: [null, null] }
  let [tip, nod]: Float64Array[] = [new Float64Array(rows), new Float64Array(rows)]
  const lower = [new Float64Array(rows), new Float64Array(rows)]
  let ways: Float64Array | null = null
  const store = () => {
    const columns = least(lower[0]) && least(lower[1]) ? (ways ? 8 : 2) : 10
    const data = new Int16Array(rows * columns)
    for (let r = 0; r < rows; r++) {
      data[r * columns] = Math.round(tip[r] / TURN)
      data[r * columns + 1] = Math.round(nod[r] / TURN)
      if (ways) for (let c = 0; c < 6; c++) data[r * columns + 2 + c] = Math.round(ways[6 * r + c] / LENGTH)
      if (columns > 8) lower.forEach((a, k) => (data[r * columns + 8 + k] = Math.round(a[r] / TURN)))
    }
    added.set(key + '.tip', { rows, columns, data })
  }
  /** Changes an angle until `off` says that nothing is left to do. */
  const turn = (angle: () => Float64Array, set: (a: Float64Array<ArrayBuffer>) => void, off: (r: number, i: number, pass: number) => number, most: number) => {
    for (let pass = 0; pass < 4; pass++) {
      const next = new Float64Array(rows)
      let more = 0
      used.forEach((r, i) => {
        next[r] = clamp(angle()[r] + off(r, i, pass), -most, most)
        more = Math.max(more, Math.abs(next[r] - angle()[r]))
      })
      if (more < LEAST / 2) break
      set(s.soften(between(next, used)))
      store()
    }
  }

  if (Math.max(shoulders.lack, hips.lack) > LEAST) {
    turn(() => tip, (a) => { tip = a; store(); s.lift() }, (r, i, pass) => {
      const { gaps, far } = pass ? trunk(r) : first[i]
      return far < 0.2 ? 0 : (air(gaps[1]) - hips.goal[i] - air(gaps[0]) + shoulders.goal[i]) / far
    }, MOST[0])
  }
  // On the belly, it or the chest touches in between: the hips come down by the same angle all along, and nothing else changes.
  if (prone.some((x) => x) && !prone.some((x, i) => !x && down[i] > 0.5)) {
    const apply = () => {
      tip = s.soften(between(spread(calm.map((x, i) => (prone[i] ? x * done.belly : 0)), used, rows), used))
      store()
      s.lift()
    }
    const still = used.filter((_, i) => prone[i] && calm[i] > 0.95)
    const some = still.filter((_, i) => i % Math.ceil(still.length / 5) === 0)
    for (let pass = 0; !good && some.length && pass < 4; pass++) {
      const off = some.map(trunk).reduce((sum, { gaps, far }) => sum + (far < 0.2 ? 0 : air(gaps[1]) / far), 0) / some.length
      if (off < LEAST / 2) break
      done.belly = Math.min(MOST[0], done.belly + off)
      apply()
    }
    if (good?.belly) apply()
  }
  if (s.legs && !high) {
    const { legs } = s
    const start = used.map(thighs)
    const lowest = [0, 1].map((k) => good?.knees[k]?.low ?? Math.min(9, ...used.filter((_, i) => start[i].down[k] > 0.5).map((r) => legs[r].knees[k])))
    lowest.forEach((low, k) => {
      const known = good?.knees[k]
      if (Math.min(...lowest) > KNEE || low > KNEE + 0.02) return
      const down = used.map((r, i) => rests(1, r) * start[i].down[k] * (1 - smooth((legs[r].knees[k] - low - 0.01) / RISE)))
      const { lack, goal } = aim(start.map(({ gaps }) => gaps[k]), down, known?.lack)
      const toes = known?.toes ?? Math.max(0, Math.min(...used.filter((_, i) => down[i] > 0.95).map((r) => legs[r].feet[k])))
      done.knees[k] = { low, lack, toes }
      if (lack <= LEAST) return
      if (toes < TOES) feet(s, k, s.soften(between(spread(down, used, rows), used)), toes)
      turn(() => lower[k], (a) => { lower[k] = a }, (r, i, pass) => {
        const { gaps, far } = pass ? thighs(r) : start[i]
        return far[k] < 0.15 ? 0 : (air(gaps[k]) - goal[i]) / far[k]
      }, MOST[2])
    })
  }
  if (added.has(key + '.tip')) ways = along(s)
  if (!propped && low[2] <= near) {
    const start = used.map(head)
    // A head that is raised by the neck itself is let go. On the belly a neck stays as it is.
    done.slope = good?.slope ?? start[used.findIndex((r) => theirs[r][2] === low[2])].up
    const calm = (i: number) => 1 - smooth((start[i].up - done.slope - 0.12) / 0.2)
    // It lies while the trunk stands on the shoulders, not while it sits, nor while the hips are held up as high as a bench.
    const free = (slope: number) => (high ? smooth((-slope - 0.35) / 0.2) : slope < 0 ? 1 : level(slope))
    const rest = aim(start.map(({ gap }) => gap), used.map((r, i) => (prone[i] ? 0 : free(first[i].slope) * rests(0, r) * rests(2, r) * calm(i))), good?.lack[2])
    done.lack[2] = rest.lack
    if (rest.lack > LEAST) turn(() => nod, (a) => { nod = a }, (r, i, pass) => {
      const { gap, far, room } = pass ? head(r) : start[i]
      if (far < 0.05) return 0
      // One turn too far is given back, but a head that was that deep before stays so.
      return gap < -SOFT ? Math.max(-nod[r], (gap + SOFT) / far) : Math.min(room, (air(gap) - rest.goal[i]) / far)
    }, MOST[1])
  }
  if ([tip, nod, ...lower].every(least)) {
    added.delete(key + '.tip')
    s.lift()
  } else store()
  return done
}

/** The toes of a leg that lies on its front come down to the floor as well: `toes` is how high they were at their lowest. */
function feet({ key, rows, added }: Scene, k: number, down: Float64Array, toes: number) {
  const touch = added.get(key + '.l')!
  for (let r = 0; r < rows; r++) {
    const c = r * touch.columns + 3 * k
    const gap = touch.data[c] * LENGTH
    const by = down[r] * (1 - smooth((gap - toes - 0.01) / RISE)) * Math.min(toes, Math.max(0, gap))
    touch.data[c] = Math.round((gap - by) / LENGTH)
  }
}

const spread = (a: number[], used: number[], rows: number) => {
  const out = new Float64Array(rows)
  used.forEach((r, i) => (out[r] = a[i]))
  return out
}

/** Fills the rows between two measured ones, and after the last one. */
function between(a: Float64Array, used: number[], columns = 1) {
  const rows = a.length / columns
  used.forEach((r, i) => {
    const next = used[i + 1]
    for (let k = r + 1; k < (next ?? rows); k++) {
      for (let c = 0; c < columns; c++) a[k * columns + c] = a[r * columns + c] + (next === undefined ? 0 : ((k - r) / (next - r)) * (a[next * columns + c] - a[r * columns + c]))
    }
  })
  return a
}

/** Hands that lie on a thigh, on the belly, or hold a bar on the hips, go down with them. Those that hold a handle or lie on the floor stay. */
function along(s: Scene) {
  const { key, rows, used, stage, ours, added } = s
  const [tip, up] = ['.tip', '.up'].map((k) => added.get(key + k))
  if (!tip) return null
  const ways = new Float64Array(6 * rows)
  const few = (list: number[], count: number) => list.filter((_, i) => i % Math.ceil(list.length / count) === 0)
  const own = ['handL', 'handR'].map((name) => few(ours.part.flatMap((p, n) => (PARTS[p] === name ? [n] : [])), 80))
  const body = few(ours.part.flatMap((p, n) => (BODY[p] ? [n] : [])), 2500)
  const look = (r: number) => {
    const at = new Float64Array(3 * ours.part.length)
    stage.pose(r, { good: 1 })
    ours.each((x, y, z, _, n) => at.set([x, y, z], 3 * n))
    return at
  }
  let most = 0
  for (const r of used) {
    const after = look(r)
    added.delete(key + '.tip')
    added.delete(key + '.up')
    const before = look(r)
    const floor = s.ground()
    const lifted = s.still || !up ? 0 : up.data[r] * LENGTH
    ;[0, 1].forEach((side) => {
      const load = s.load(side, r)
      if (!load) return
      const hand = own[side].map((n): [number, number, number] => [before[3 * n], before[3 * n + 1], before[3 * n + 2]])
      const above = Math.min(...hand.map(([x, y, z]) => y - floor.under(x, y, z)))
      let [near, place]: [number, number[]] = [Infinity, []]
      for (const [points, thick, on] of [[hand, 0, false], [load.points, load.thick, true]] as const) {
        for (const p of points) {
          let square = Infinity
          for (const n of body) {
            if (on && before[3 * n + 1] > p[1]) continue // a bar below the body does not lie on it
            const [x, y, z] = [p[0] - before[3 * n], p[1] - before[3 * n + 1], p[2] - before[3 * n + 2]]
            const d = x * x + y * y + z * z
            if (d < square) square = d
          }
          const d = Math.sqrt(square) - thick
          if (d < near) [near, place] = [d, p]
        }
      }
      const weight = (1 - smooth((near - 0.02) / 0.05)) * (load.points.length ? 1 : smooth((above - 0.01) / 0.02))
      if (!weight) return
      // The way of the skin around that place, less what the hand does by itself.
      const nearby = body.map((n) => [n, Math.hypot(...place.map((x, c) => x - before[3 * n + c]))]).sort((a, b) => a[1] - b[1]).slice(0, 12)
      for (let c = 0; c < 3; c++) {
        const way = nearby.reduce((sum, [n]) => sum + after[3 * n + c] - before[3 * n + c], 0) / nearby.length
        ways[6 * r + 3 * side + c] = weight * (way - (c === 1 ? lifted : 0))
        most = Math.max(most, Math.abs(ways[6 * r + 3 * side + c]))
      }
    })
    added.set(key + '.tip', tip)
    if (up) added.set(key + '.up', up)
  }
  if (most < 0.003) return null
  between(ways, used, 6)
  const out = new Float64Array(ways.length)
  for (let c = 0; c < 6; c++) s.soften(Float64Array.from({ length: rows }, (_, r) => ways[6 * r + c])).forEach((x, r) => (out[6 * r + c] = x))
  return out
}
