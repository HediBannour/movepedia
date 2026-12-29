/** What a foot stands on: how high the thing under its ball is, how high the thing under its heel is, and how far its lowest point is above the two. */
import type { Ground } from './ground'

export interface Stand { gap: number; front: number; back: number }
/** Points of one end of a foot, and the height of what is under each. */
type Ends = Record<'front' | 'back', number[]>

const middle = (a: number[]) => a.sort((x, y) => x - y)[a.length >> 1] ?? 0
export const along = (z: number, back: number, front: number) => {
  const length = front - back
  return Math.min(1, Math.max(0, ((z - back) / length - 0.12) / 0.63))
}

export class Foot {
  /** 0 at the heel, 1 at the ball, for every point. */
  private readonly place: number[]
  private readonly ball: number[] = []
  private readonly heel: number[] = []

  /** @param rest height above the sole and place along the foot of its points, when it stands flat */
  constructor(rest: [y: number, z: number][]) {
    const sole = rest.map(([y], i) => [y, i] as const).filter(([y]) => y < 0.025).map(([, i]) => i)
    const [back, front] = [Math.min(...sole.map((i) => rest[i][1])), Math.max(...sole.map((i) => rest[i][1]))]
    this.place = rest.map(([, z]) => along(z, back, front))
    const length = front - back
    for (const i of sole) {
      const f = (rest[i][1] - back) / length
      if (Math.abs(f - 0.75) < 0.1) this.ball.push(i)
      if (Math.abs(f - 0.12) < 0.1) this.heel.push(i)
    }
  }

  /** @param now x, y, z of the same points */
  under(now: Float64Array, floor: Ground): Ends {
    const under = (i: number) => floor.under(now[3 * i], now[3 * i + 1], now[3 * i + 2], 0.02, 2)
    return { front: this.ball.map(under), back: this.heel.map(under) }
  }

  on(now: Float64Array, floor: Ground): Stand {
    const { front, back } = this.under(now, floor)
    return this.above(now, middle(front), middle(back))
  }

  above(now: Float64Array, front: number, back: number): Stand {
    let gap = Infinity
    this.place.forEach((s, i) => { gap = Math.min(gap, now[3 * i + 1] - back - (front - back) * s) })
    return { gap, front, back }
  }
}
