/** Strength: estimate of the heaviest single repetition, and the plates to put on a bar. */

export const MAX_REPS = 10

export interface Estimate {
  /** Lowest and highest of the two formulas, in the unit of the load. */
  low: number
  high: number
  mean: number
}

/** Epley (1985) and Brzycki (1993). Beyond ten repetitions the two drift apart, so nothing is given. */
export function oneRepMax(load: number, reps: number): Estimate | null {
  if (!(load > 0) || !Number.isInteger(reps) || reps < 1 || reps > MAX_REPS) return null
  if (reps === 1) return { low: load, high: load, mean: load }
  const values = [load * (1 + reps / 30), (load * 36) / (37 - reps)]
  return { low: Math.min(...values), high: Math.max(...values), mean: (values[0] + values[1]) / 2 }
}

/** The load for a number of repetitions, by turning the two formulas round. */
export function loadFor(max: number, reps: number): number | null {
  if (!(max > 0) || !Number.isInteger(reps) || reps < 1 || reps > MAX_REPS) return null
  if (reps === 1) return max
  return (max / (1 + reps / 30) + (max * (37 - reps)) / 36) / 2
}

export interface Plate { weight: number; /** Pairs that are there. */ pairs: number }
export interface Loading { perSide: number[]; total: number; missing: number }

/** The plates for one side of the bar. Comes as close to the target as it can from below, with as few plates as possible. */
export function plates(target: number, bar: number, own: Plate[]): Loading | null {
  if (!(target >= 0) || !(bar >= 0) || target < bar) return null
  const STEP = 1000 // whole grams, so that sums are exact
  const goal = Math.round(((target - bar) / 2) * STEP)
  // best[weight] = fewest plates that make this weight on one side
  let best = new Map<number, number[]>([[0, []]])
  for (const { weight, pairs } of [...own].sort((a, b) => b.weight - a.weight)) {
    const w = Math.round(weight * STEP)
    if (w <= 0 || pairs <= 0) continue
    const next = new Map(best)
    for (const [sum, list] of best)
      for (let n = 1; n <= Math.min(pairs, 12); n++) {
        const total = sum + n * w
        if (total > goal) break
        const known = next.get(total)
        if (!known || known.length > list.length + n) next.set(total, [...list, ...Array<number>(n).fill(weight)])
      }
    best = next
  }
  const reached = Math.max(...best.keys())
  const total = bar + (2 * reached) / STEP
  return { perSide: best.get(reached)!, total, missing: Math.round((target - total) * STEP) / STEP }
}
