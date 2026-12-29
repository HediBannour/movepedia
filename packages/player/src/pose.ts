/** From a packed motion to the place and turn of every bone. Knows nothing about drawing, so it also runs in tests. */
import { Matrix4, Quaternion, Vector3 } from 'three'
import { JOINTS, LENGTH, TURN, type Motion, type Vec3 } from './files'

type Side = 'L' | 'R'
/** Share of each form ("good" or a mistake) in the pose. They add up to 1. */
export type Forms = Record<string, number>

export interface Bone {
  name: string
  at: Vec3
  /** Follows one segment. */
  of?: string
  /** Lies between two segments: from, to, share. */
  mix?: [string, string, number]
  /** Lies around the shoulder, as the deltoid does: from, to, share. */
  wrap?: [string, string, number]
  finger?: [Side, string, number]
  toes?: Side
  axis?: Vec3
  parent?: string
}

export interface Skeleton {
  /** Points of a foot that may touch the floor, at rest, and how much each of them follows the toes. */
  soles: Record<Side, [x: number, y: number, z: number, toes: number][]>
  /** The same for a flat hand, which is stiff. */
  palms: Record<Side, Vec3[]>
  bones: Bone[]
  rest: Record<string, Vec3>
  /** The closed hand: its middle, its axes (thumb, fingers, palm side), and how far a flat palm must come down. */
  hands: Record<Side, { at: Vec3; R: Vec3[]; drop: number }>
}

export interface Segment {
  /** Turn away from the rest pose. */
  turn: Quaternion
  /** The joint at rest, and where it is now. */
  rest: Vector3
  place: Vector3
}

const SIDES: Side[] = ['L', 'R']
const v = (a: ArrayLike<number>) => new Vector3(a[0], a[1], a[2])
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
/** How much a foot or a hand is held by what is under it: fully up to 3 cm above it, not at all from 8 cm. */
const held = (gap: number) => 1 - smooth((gap - 0.03) / 0.05)
const smooth = (x: number) => clamp(x, 0, 1) ** 2 * (3 - 2 * clamp(x, 0, 1))
/** Skin gives way a little: a foot or a hand that rests on something goes this deep into it. */
const SOFT = 0.002
const Z = new Vector3(0, 0, 1)
const STILL = new Quaternion()
/** How much of the turn of a low arm on itself reaches the muscle around the shoulder. */
const CALM = 0.2
/**
 * For joints that can turn more than half a circle: a turn in the middle of what they can do, for the left side of the movements. A part that follows a share of
 * the turn goes the way round that is nearest to it. The shortest way would jump from one side to the other in a plank, where the forearm is turned by half a circle.
 */
const MIDDLE: Record<string, Quaternion> = {
  radius: new Quaternion(0.138, 0.536, -0.198, 0.809),
  thigh: new Quaternion(-0.505, -0.171, -0.105, 0.84),
  upper: new Quaternion(-0.284, 0.297, 0.109, 0.905),
}

/** The numbers of one moment: 19 turns, hips, shoulders, and what moves with the body. */
export interface Moment {
  turns: Quaternion[]
  hips: Vector3
  shoulders: Vector3[]
  /** Our bodies are not as thick as the one that was calculated: how much higher the hips must be to rest on the same things. */
  up: number
  /** By how much a lying trunk tips on its shoulders, in radians, so that shoulders and hips rest: above 0 the hips come down. */
  tip: number
  /** By how much the head then comes down to rest too. */
  nod: number
  /** By how much thighs L and R come down around the hip, in radians, so that the legs of a body on its belly rest. */
  legs: [number, number]
  /** How far hands L and R then go along with what they lie on: a thigh, the belly, a bar on the hips. */
  along: Vector3[]
  /** The hands hold a handle or a cable: they stay there when the hips are moved. */
  still: boolean
  /** The feet are under rollers: they stay there too. */
  hooked: boolean
  /** Feet L and R: how far above what is under them, and how high that is under the ball and under the heel. */
  feet: [gap: number, ball: number, heel: number][]
  /** Flat hands L and R: how far above the thing under it, and how high that thing is. */
  palms: [gap: number, on: number][]
  /** Hands L and R: how far they are closed round something, from 0 to 1, where a flat hand also takes hold of things. */
  grasp: [number, number]
  bar: Vector3 | null
  parts: Float32Array
  rigid: Float32Array
}

const seen = (ends: ArrayLike<number>, i: number) => ends[i] !== ends[i + 3] || ends[i + 1] !== ends[i + 4] || ends[i + 2] !== ends[i + 5]

/**
 * What moves near the body, between two moments: two ends for each thing. A ball that has flown away has both ends in the same point.
 * Such a thing comes and goes at once: it does not grow on its way from nowhere.
 */
function things(a: ArrayLike<number>, i: number, b: ArrayLike<number>, j: number, length: number, t: number, unit = 1) {
  const out = new Float32Array(length)
  for (let c = 0; c < length; c += 6) {
    const way = seen(a, i + c) && seen(b, j + c) ? t : Math.round(t)
    for (let x = c; x < c + 6; x++) out[x] = lerp(a[i + x], b[j + x], way) * unit
  }
  return out
}

/** Two turns more than 150 degrees apart. */
const OVER = Math.cos((75 * Math.PI) / 180)

/**
 * A piece between two moments: its place, then its turn. One that turns over at once is another one that lies there now, like the next tyre
 * on the way: it does not turn in between.
 */
function piece(a: ArrayLike<number>, i: number, b: ArrayLike<number>, j: number, t: number, unit = 1) {
  const [from, to] = ([[a, i], [b, j]] as const).map(([m, at]) => new Quaternion(m[at + 3], m[at + 4], m[at + 5], m[at + 6]).normalize())
  const way = Math.abs(from.dot(to)) < OVER ? Math.round(t) : t
  return [...[0, 1, 2].map((c) => lerp(a[i + c], b[j + c], way) * unit), ...from.slerp(to, way).toArray()]
}

/** Reads the motion between two stored poses, and between forms. */
export function sample(motion: Motion, frame: number, forms: Forms = { good: 1 }): Moment {
  let out: Moment | null = null
  let total = 0
  const depth = motion.track('depth')
  const { free, hand, hooked = false } = motion.header
  for (const [form, weight] of Object.entries(forms)) {
    if (!(weight > 0)) continue
    const key = motion.header.forms[form] ?? 'good'
    const q = motion.track(key + '.q')
    const n = depth.rows
    const f = ((frame % n) + n) % n
    const f0 = Math.floor(f)
    const d0 = depth.data[f0] * TURN
    const d1 = depth.data[(f0 + 1) % n] * TURN
    // The path is a loop for movements that never turn back: do not run through it backwards at the seam.
    const d = Math.abs(d1 - d0) > 0.5 ? d0 : lerp(d0, d1, f - f0)
    const x = clamp(d, 0, 1) * (q.rows - 1)
    const k = Math.min(Math.floor(x), q.rows - 2)
    const t = x - k
    const mix = (track: { data: Int16Array; columns: number }, c: number, unit: number) =>
      lerp(track.data[k * track.columns + c], track.data[(k + 1) * track.columns + c], t) * unit
    const p = motion.track(key + '.p')
    const s = motion.track(key + '.s')
    const vec = (track: { data: Int16Array; columns: number }, c: number) =>
      new Vector3(mix(track, c, LENGTH), mix(track, c + 1, LENGTH), mix(track, c + 2, LENGTH))
    const quat = (track: { data: Int16Array; columns: number }, c: number) => {
      const a = new Quaternion().fromArray(track.data as unknown as number[], k * track.columns + c).normalize()
      const b = new Quaternion().fromArray(track.data as unknown as number[], (k + 1) * track.columns + c).normalize()
      return a.slerp(b, t)
    }
    const parts = motion.has(key + '.parts') ? motion.track(key + '.parts') : null
    const rigid = motion.has(key + '.rigid') ? motion.track(key + '.rigid') : null
    const touch = motion.has(key + '.l') ? motion.track(key + '.l') : null
    const grasp = motion.has(key + '.grasp') ? motion.track(key + '.grasp') : null
    const up = motion.has(key + '.up') ? mix(motion.track(key + '.up'), 0, LENGTH) : 0
    const tip = motion.has(key + '.tip') ? motion.track(key + '.tip') : null
    const read = (c: number) => mix(touch!, c, LENGTH)
    const now: Moment = {
      turns: JOINTS.map((_, i) => quat(q, 4 * i)),
      hips: vec(p, 0),
      shoulders: [vec(s, 0), vec(s, 3)],
      up,
      tip: tip ? mix(tip, 0, TURN) : 0,
      nod: tip ? mix(tip, 1, TURN) : 0,
      legs: tip && tip.columns > 8 ? [mix(tip, 8, TURN), mix(tip, 9, TURN)] : [0, 0],
      along: [2, 5].map((c) => (tip && tip.columns > c ? vec(tip, c) : new Vector3())),
      still: !free && (hand === 'grip' || hand === 'overhead'),
      hooked,
      feet: touch ? [0, 3].map((c) => [read(c), read(c + 1), read(c + 2)]) : [],
      palms: touch && touch.columns > 6 ? [6, 8].map((c) => [read(c), read(c + 1)]) : [],
      grasp: grasp ? [mix(grasp, 0, TURN), mix(grasp, 1, TURN)] : [0, 0],
      bar: motion.has(key + '.bar') ? vec(motion.track(key + '.bar'), 0) : null,
      parts: parts ? things(parts.data, k * parts.columns, parts.data, (k + 1) * parts.columns, parts.columns, t, LENGTH) : new Float32Array(),
      rigid: new Float32Array(rigid?.columns ?? 0),
    }
    if (free && now.bar) now.bar.add(now.along[0].clone().lerp(now.along[1], 0.5)).y += up
    if (rigid) {
      const { columns, data } = rigid
      for (let i = 0; i < columns; i += 7) now.rigid.set(piece(data, k * columns + i, data, (k + 1) * columns + i, t, LENGTH), i)
    }
    total += weight
    if (!out) out = now
    else blend(out, now, weight / total)
  }
  if (!out) throw new Error('No form to show')
  return out
}

function blend(a: Moment, b: Moment, t: number) {
  a.turns.forEach((q, i) => q.slerp(b.turns[i], t))
  a.hips.lerp(b.hips, t)
  a.shoulders.forEach((s, i) => s.lerp(b.shoulders[i], t))
  a.up = lerp(a.up, b.up, t)
  a.tip = lerp(a.tip, b.tip, t)
  a.nod = lerp(a.nod, b.nod, t)
  a.legs = [lerp(a.legs[0], b.legs[0], t), lerp(a.legs[1], b.legs[1], t)]
  a.along.forEach((s, i) => s.lerp(b.along[i], t))
  a.feet = a.feet.map((x, i) => [lerp(x[0], b.feet[i][0], t), lerp(x[1], b.feet[i][1], t), lerp(x[2], b.feet[i][2], t)])
  a.palms = a.palms.map((x, i) => [lerp(x[0], b.palms[i][0], t), lerp(x[1], b.palms[i][1], t)])
  a.grasp = [lerp(a.grasp[0], b.grasp[0], t), lerp(a.grasp[1], b.grasp[1], t)]
  if (a.bar && b.bar) a.bar.lerp(b.bar, t)
  a.parts = things(a.parts, 0, b.parts, 0, a.parts.length, t)
  for (let i = 0; i < a.rigid.length; i += 7) a.rigid.set(piece(a.rigid, i, b.rigid, i, t), i)
}

/** How far each finger joint bends, in degrees: closed round a bar, relaxed, flat. */
const CURL: Record<string, Record<string, number[]>> = {
  grip: { index: [66, 78, 40], middle: [72, 80, 42], ring: [76, 80, 42], little: [78, 76, 40], thumb: [28, 30, 34] },
  palm: { index: [10, 16, 10], middle: [13, 18, 12], ring: [16, 20, 12], little: [18, 20, 12], thumb: [6, 10, 8] },
  // Solved by check/flat.ts so that every finger touches the surface.
  flat: { index: [10, -29, -20], middle: [-2, -25, -3], ring: [-9, -21, -2], little: [-18, 0, -1], thumb: [-8, 10, 0] },
}

/**
 * Moves the end of a limb to a goal: the middle joint gives way first. What cannot be reached moves the whole limb.
 * @param front 1 for a knee, which only bends forward, -1 for an elbow, which only bends back: a straight limb does not show it by itself
 */
function bend(upper: Segment, lower: Segment, end: Segment, goal: Vector3, front: 1 | -1) {
  const [a, b] = [upper.place.distanceTo(lower.place), lower.place.distanceTo(end.place)]
  const line = goal.clone().sub(upper.place)
  const far = line.length()
  const reach = Math.min(far, (a + b) * 0.9995)
  line.divideScalar(far)
  const root = goal.clone().addScaledVector(line, -reach)
  const out = lower.place.clone().sub(upper.place)
  out.addScaledVector(line, -out.dot(line))
  const way = new Vector3(0, 0, front).applyQuaternion(upper.turn)
  way.addScaledVector(line, -way.dot(line))
  out.addScaledVector(way, 0.04 * (1 - smooth(out.length() / 0.06))).normalize()
  const along = (reach * reach + a * a - b * b) / (2 * reach)
  const middle = root.clone().addScaledVector(line, along).addScaledVector(out, Math.sqrt(Math.max(0, a * a - along * along)))
  const swing = (from: Vector3, to: Vector3) => new Quaternion().setFromUnitVectors(from.normalize(), to.normalize())
  const above = swing(lower.place.clone().sub(upper.place), middle.clone().sub(root))
  const below = swing(end.place.clone().sub(lower.place), goal.clone().sub(middle))
  upper.turn.premultiply(above)
  upper.place.copy(root)
  lower.turn.premultiply(below)
  lower.place.copy(middle)
  end.place.copy(goal)
}

/** Works out all segments of a body for one moment. */
export class Figure {
  readonly segments = new Map<string, Segment>()
  readonly bones: { turn: Quaternion; place: Vector3; rest: Vector3 }[]
  private readonly rest: Record<string, Vector3>
  private readonly toes: Record<Side, Bone>
  private readonly palm: Record<Side, { frame: Quaternion; at: Vector3; normal: Vector3 }>
  private readonly soles: Record<Side, { at: Vector3; toes: number; ball: number }[]>
  private readonly palms: Record<Side, Vector3[]>
  /** Height of what the ball of each foot is on or above. */
  private readonly on: Record<Side, number> = { L: 0, R: 0 }

  constructor(readonly skeleton: Skeleton) {
    this.rest = Object.fromEntries(Object.entries(skeleton.rest).map(([k, p]) => [k, v(p)]))
    this.palm = Object.fromEntries(
      SIDES.map((k) => {
        const [x, y, z] = skeleton.hands[k].R
        const m = new Matrix4().set(x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, 0, 0, 0, 1)
        return [k, { frame: new Quaternion().setFromRotationMatrix(m), at: v(skeleton.hands[k].at), normal: new Vector3(x[2], y[2], z[2]) }]
      }),
    ) as typeof this.palm
    this.toes = Object.fromEntries(SIDES.map((k) => [k, skeleton.bones.find((b) => b.toes === k)!])) as typeof this.toes
    this.soles = Object.fromEntries(
      SIDES.map((k) => {
        const flat = skeleton.soles[k].filter((p) => p[1] < 0.025).map((p) => p[2])
        const [heel, tip] = [Math.min(...flat), Math.max(...flat)]
        // From 0 at the middle of the heel to 1 at the ball.
        return [k, skeleton.soles[k].map((p) => ({ at: v(p), toes: p[3], ball: clamp(((p[2] - heel) / (tip - heel) - 0.12) / 0.63, 0, 1) }))]
      }),
    ) as typeof this.soles
    this.palms = Object.fromEntries(SIDES.map((k) => [k, skeleton.palms[k].map(v)])) as typeof this.palms
    this.bones = skeleton.bones.map((b) => ({ turn: new Quaternion(), place: v(b.at), rest: v(b.at) }))
  }

  stand() {
    for (const b of this.bones) {
      b.turn.identity()
      b.place.copy(b.rest)
    }
  }

  private put(name: string, turn: Quaternion, rest: Vector3, place: Vector3) {
    this.segments.set(name, { turn: turn.clone(), rest, place })
  }

  /** Where a point of the rest pose is now, carried by a segment. */
  carry(name: string, point: Vector3) {
    const s = this.segments.get(name)
    if (!s) throw new Error(`Unknown segment "${name}"`)
    return point.clone().sub(s.rest).applyQuaternion(s.turn).add(s.place)
  }

  /** Middle of the closed hand and its turn, for things that are held. */
  hold(side: Side) {
    return { place: this.carry('hand' + side, this.palm[side].at), turn: this.segments.get('hand' + side)!.turn.clone().multiply(this.palm[side].frame) }
  }

  pose(m: Moment, hand: string) {
    const r = this.rest
    const turn = Object.fromEntries(JOINTS.map((j, i) => [j, m.turns[i]])) as Record<string, Quaternion>
    this.put('pelvis', turn.pelvis, r.hips, m.hips.clone())
    this.put('chest', turn.chest, r.waist, this.carry('pelvis', r.waist))
    const joints = () => SIDES.map((k, i) => ({
      hip: this.carry('pelvis', r['hip' + k]),
      shoulder: this.carry('chest', r['shoulder' + k]).add(m.shoulders[i].clone().applyQuaternion(this.segments.get('chest')!.turn)),
    }))
    const before = joints()
    this.lie(m.up, m.tip)
    const after = joints()
    this.put('head', turn.head, r.neck, this.carry('chest', r.neck))
    if (m.nod) this.segments.get('head')!.turn.premultiply(new Quaternion().setFromAxisAngle(this.nape(), -m.nod))
    SIDES.forEach((k, i) => {
      const { hip, shoulder } = after[i]
      this.on[k] = m.feet[i]?.[1] ?? 0
      this.put('thigh' + k, turn['thigh' + k], r['hip' + k], hip)
      if (m.legs[i]) this.lower(k, m.legs[i])
      this.put('shin' + k, turn['shin' + k], r['knee' + k], this.carry('thigh' + k, r['knee' + k]))
      this.put('foot' + k, turn['foot' + k], r['ankle' + k], this.carry('shin' + k, r['ankle' + k]))
      if (m.hooked) this.stay(k, before[i].hip.sub(hip))
      else if (m.feet[i]) this.plant(k, ...m.feet[i])
      this.put('upper' + k, turn['upper' + k], r['shoulder' + k], shoulder)
      const elbow = this.carry('upper' + k, r['elbow' + k])
      // The hand turns with the radius around the ulna. The motion spreads this turn over three shares: .12, .5 and .85.
      const along = r['wrist' + k].clone().sub(r['elbow' + k]).normalize()
      const between = turn['fore0' + k].clone().invert().multiply(turn['fore2' + k])
      let twist = 2 * Math.atan2(along.x * between.x + along.y * between.y + along.z * between.z, between.w)
      twist = Math.atan2(Math.sin(twist), Math.cos(twist))
      const inward = k === 'L' ? -1 : 1
      if (twist * inward < -1.2) twist += 2 * Math.PI * inward
      const whole = twist / 0.73
      const ulna = turn['fore0' + k].clone().multiply(new Quaternion().setFromAxisAngle(along, -0.12 * whole))
      this.put('ulna' + k, ulna, r['elbow' + k], elbow)
      this.put('radius' + k, ulna.clone().multiply(new Quaternion().setFromAxisAngle(along, whole)), r['elbow' + k], elbow)
      const wrist = this.carry('ulna' + k, r['wrist' + k])
      this.put('hand' + k, turn['grip' + k], r['wrist' + k], wrist)
      // The hand stays where it was; what it holds freely is lifted with the body, and it goes along with what it lies on.
      const by = before[i].shoulder.sub(shoulder).add(m.along[i])
      if (!m.still) by.y += m.up
      if (hand === 'palm-flat') this.lay(k, by, 1 - m.grasp[i], m.palms[i])
      else if (by.lengthSq() > 1e-9) this.reach(k, by)
      this.girdle(k)
    })
    this.skeleton.bones.forEach((bone, i) => this.follow(bone, i, hand, m.grasp))
    return this.bones
  }

  /** The level line across a lying trunk. A turn around it brings the hips down and the head up. */
  private across() {
    const spine = this.carry('chest', this.rest.neck).sub(this.segments.get('pelvis')!.place)
    return new Vector3(-spine.z, 0, spine.x).normalize()
  }

  /** The level line across a lying head. A turn back around it brings the head down, also when the trunk stands on the shoulders. */
  nape() {
    const up = new Vector3(0, 1, 0).applyQuaternion(this.segments.get('head')!.turn)
    return new Vector3(-up.z, 0, up.x).normalize()
  }

  /** Lifts the trunk, and tips it like a plank on the middle of the shoulders. */
  private lie(up: number, tip: number) {
    const [pelvis, chest] = ['pelvis', 'chest'].map((n) => this.segments.get(n)!)
    if (tip) {
      const pivot = this.carry('chest', this.rest.shoulderL.clone().lerp(this.rest.shoulderR, 0.5))
      const turn = new Quaternion().setFromAxisAngle(this.across(), tip)
      for (const s of [pelvis, chest]) {
        s.turn.premultiply(turn)
        s.place.sub(pivot).applyQuaternion(turn).add(pivot)
      }
    }
    for (const s of [pelvis, chest]) s.place.y += up
  }

  /** Turns a thigh around its hip until the knee is lower. The shin keeps its direction. */
  private lower(k: Side, by: number) {
    const thigh = this.segments.get('thigh' + k)!
    const way = this.carry('thigh' + k, this.rest['knee' + k]).sub(thigh.place)
    thigh.turn.premultiply(new Quaternion().setFromAxisAngle(new Vector3(way.z, 0, -way.x).normalize(), by))
  }

  /** Brings a foot back to where it was before its hip was moved. */
  private stay(k: Side, by: Vector3) {
    const [thigh, shin, foot] = ['thigh', 'shin', 'foot'].map((n) => this.segments.get(n + k)!)
    if (by.lengthSq() > 1e-9) bend(thigh, shin, foot, foot.place.clone().add(by), 1)
  }

  /** Moves a hand: the elbow gives way first, then the shoulder. */
  private reach(k: Side, by: Vector3) {
    const [upper, ulna, radius, hand] = ['upper', 'ulna', 'radius', 'hand'].map((n) => this.segments.get(n + k)!)
    const before = ulna.turn.clone()
    bend(upper, ulna, hand, hand.place.clone().add(by), -1)
    radius.turn.premultiply(ulna.turn.clone().multiply(before.invert()))
    radius.place.copy(ulna.place)
  }

  /** The body of the movements has thicker palms. Brings a flat hand down to what it lies on: along its own direction first, which also serves on a wall, then exactly. */
  private lay(k: Side, by: Vector3, open: number, touch?: [gap: number, on: number]) {
    const hand = this.segments.get('hand' + k)!
    const normal = this.palm[k].normal.clone().applyQuaternion(hand.turn)
    by.addScaledVector(normal, this.skeleton.hands[k].drop * open)
    if (touch) {
      const [gap, on] = touch
      let low = Infinity
      for (const p of this.palms[k]) low = Math.min(low, this.carry('hand' + k, p).y)
      const flat = smooth((-normal.y - 0.2) / 0.3) * open
      by.y -= clamp((low + by.y - Math.max(0, gap) - on + SOFT) * held(gap) * flat, -0.05, 0.05)
    }
    this.reach(k, by)
  }

  /** Keeps a foot as far above the thing under it as it was calculated, with the toes flat when only the heel is up. A step may end behind the ball. */
  private plant(k: Side, gap: number, front: number, back: number) {
    const [thigh, shin, foot] = ['thigh', 'shin', 'foot'].map((n) => this.segments.get(n + k)!)
    const bone = this.toes[k]
    const weight = held(gap)
    if (!weight) return
    let goal: number | null = null
    for (let i = 0; i < 8; i++) {
      const toes = this.toe(bone, k)
      let low = Infinity
      for (const { at, toes: share, ball } of this.soles[k]) {
        const y = share < 1 ? this.carry('foot' + k, at).y : 0
        const z = share > 0 ? at.clone().sub(v(bone.at)).applyQuaternion(toes.turn).add(toes.place).y : 0
        low = Math.min(low, y * (1 - share) + z * share - lerp(back, front, ball))
      }
      goal ??= lerp(low, Math.max(0, gap) - SOFT * (1 - smooth(gap / 0.02)), weight)
      const by = clamp(goal - low, -0.06, 0.04)
      if (Math.abs(by) < 0.0003) return
      bend(thigh, shin, foot, foot.place.clone().add(new Vector3(0, by, 0)), 1)
    }
  }

  private toe(bone: Bone, k: Side) {
    const foot = this.segments.get('foot' + k)!
    const place = this.carry('foot' + k, v(bone.at))
    // With the heel up and the ball of the foot on something, the toes stay flat.
    const slope = Z.clone().applyQuaternion(foot.turn).y
    const near = 1 - clamp((place.y - this.on[k] - 0.03) / 0.04, 0, 1)
    const angle = slope < 0 ? Math.min(1.2, Math.asin(Math.min(1, -slope))) * near : 0
    return { place, turn: foot.turn.clone().multiply(new Quaternion().setFromAxisAngle(v(bone.axis!), angle)) }
  }

  /** The shoulder blade turns up with the arm and keeps its socket at the shoulder joint. The collarbone points at it. */
  private girdle(k: Side) {
    const bones = this.skeleton.bones
    const suffix = k === 'L' ? '_r' : '_l' // the right of the body is the negative side of the movements
    const blade = bones.find((b) => b.name === 'scapula' + suffix)
    const collar = bones.find((b) => b.name === 'clavicle' + suffix)
    const chest = this.segments.get('chest')!
    const joint = this.segments.get('upper' + k)!
    const down = this.rest['elbow' + k].clone().sub(this.rest['shoulder' + k]).normalize()
    const arm = down.clone().applyQuaternion(joint.turn).applyQuaternion(chest.turn.clone().invert())
    const lift = Math.max(0, down.angleTo(arm) - 0.5)
    const axis = blade?.axis ? v(blade.axis) : new Vector3(0, 0, k === 'L' ? -1 : 1)
    const turn = chest.turn.clone().multiply(new Quaternion().setFromAxisAngle(axis, Math.min(0.9, 0.34 * lift)))
    this.put('scapula' + k, turn, joint.rest, joint.place)
    if (!collar) return
    const root = v(collar.at)
    const from = joint.rest.clone().sub(root)
    const place = this.carry('chest', root)
    const to = joint.place.clone().sub(place).applyQuaternion(chest.turn.clone().invert())
    const swing = new Quaternion().setFromUnitVectors(from.normalize(), to.normalize())
    this.put('clavicle' + k, chest.turn.clone().multiply(swing), root, place)
  }

  /**
   * How the second of two segments is turned as seen from the first, and by what angle: up to a whole circle. An arm that goes all the way round, as in the crawl,
   * must change from one way round to the other somewhere: `sure` falls to 0 there.
   */
  private apart(a: string, b: string) {
    const turn = this.segments.get(a)!.turn.clone().invert().multiply(this.segments.get(b)!.turn)
    const { x, y, z, w } = MIDDLE[b.slice(0, -1)] ?? STILL
    const mirror = b.endsWith('L') ? 1 : -1
    const near = turn.x * x + (turn.y * y + turn.z * z) * mirror + turn.w * w
    if (near < 0) turn.set(-turn.x, -turn.y, -turn.z, -turn.w)
    return { turn, angle: 2 * Math.acos(clamp(turn.w, -1, 1)), sure: b.startsWith('upper') ? smooth(Math.abs(near) / 0.25) : 1 }
  }

  /** The turn of a part that follows a share of the way from one segment to another. Where the way round changes it follows the second one, which is the same on both sides. */
  private between(a: string, b: string, t: number) {
    const { turn, angle, sure } = this.apart(a, b)
    const axis = new Vector3(turn.x, turn.y, turn.z)
    const from = this.segments.get(a)!.turn.clone()
    return axis.lengthSq() < 1e-12 ? from : from.multiply(new Quaternion().setFromAxisAngle(axis.normalize(), angle * lerp(1, t, sure)))
  }

  /**
   * The turn of a part that lies around the shoulder. It goes with the arm wherever the arm points. But when a low arm turns on itself, as in a clean,
   * this part keeps most of its own place on the shoulder: otherwise it would be wrung like a cloth. From the level of the shoulder up it follows like any other
   * part, and also when blade and arm face away from each other: which way round is then no longer clear.
   */
  private around(a: string, b: string, t: number) {
    const plain = this.between(a, b, t)
    const { turn, angle, sure } = this.apart(a, b)
    const k = b.slice(-1) as Side
    const down = this.rest['elbow' + k].clone().sub(this.rest['shoulder' + k]).normalize()
    const lift = down.angleTo(down.clone().applyQuaternion(turn))
    const low = (1 - smooth((lift - 0.87) / 0.61)) * (1 - smooth((angle - 2.4) / 0.6)) * sure
    if (!low) return plain
    const twist = 2 * Math.atan2(down.x * turn.x + down.y * turn.y + down.z * turn.z, turn.w)
    const swing = turn.multiply(new Quaternion().setFromAxisAngle(down, -twist))
    const calm = this.segments.get(a)!.turn.clone().multiply(new Quaternion().slerp(swing, t)).multiply(new Quaternion().setFromAxisAngle(down, CALM * twist * t))
    return plain.slerp(calm, low)
  }

  private follow(bone: Bone, i: number, hand: string, grasp: [number, number]) {
    const out = this.bones[i]
    if (bone.of) {
      const s = this.segments.get(bone.of)!
      out.turn.copy(s.turn)
      out.place.copy(this.carry(bone.of, out.rest))
    } else if (bone.mix) {
      const [a, b, t] = bone.mix
      out.turn.copy(this.between(a, b, t))
      out.place.copy(this.carry(a, out.rest)).lerp(this.carry(b, out.rest), t)
    } else if (bone.wrap) {
      const [a, b, t] = bone.wrap
      out.turn.copy(this.around(a, b, t))
      out.place.copy(this.carry(a, out.rest)).lerp(this.carry(b, out.rest), t)
    } else if (bone.toes) {
      const { place, turn } = this.toe(bone, bone.toes)
      out.place.copy(place)
      out.turn.copy(turn)
    } else if (bone.finger) {
      const [k, name, joint] = bone.finger
      const parent = this.skeleton.bones.findIndex((b) => b.name === bone.parent)
      const from = joint === 1 ? null : this.bones[parent]
      const base = from?.turn ?? this.segments.get('hand' + k)!.turn
      out.place.copy(from ? out.rest.clone().sub(from.rest).applyQuaternion(from.turn).add(from.place) : this.carry('hand' + k, out.rest))
      const own = CURL[hand === 'palm' ? 'palm' : hand === 'palm-flat' ? 'flat' : 'grip'][name][joint - 1]
      const shape = lerp(own, CURL.grip[name][joint - 1], grasp[k === 'L' ? 0 : 1])
      out.turn.copy(base).multiply(new Quaternion().setFromAxisAngle(v(bone.axis!), (shape * Math.PI) / 180))
    }
  }
}
