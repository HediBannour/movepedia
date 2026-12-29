/** Energy that the body uses in a day. Adults only. */

export interface Person { sex: 'male' | 'female'; age: number; /** kg */ weight: number; /** cm */ height: number }
export type Activity = 'low' | 'active' | 'very'

/** Ages of the people on whom the formula was built. */
export const AGES = [19, 78] as const
export const ADULT = 18
/** The formula falls within a tenth of the measured value for most people, and further for some. */
export const MARGIN = 0.1

/** Ranges of the FAO, WHO and UNU report "Human energy requirements" (2001). */
export const LEVELS: Record<Activity, [number, number]> = { low: [1.4, 1.69], active: [1.7, 1.99], very: [2, 2.4] }

const sane = (p: Person) => p.weight >= 30 && p.weight <= 300 && p.height >= 120 && p.height <= 230 && p.age <= 110

/** Energy at rest, in kilocalories a day: Mifflin and St Jeor, 1990. */
export function resting(p: Person): number | null {
  if (p.age < ADULT || !sane(p)) return null
  return 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === 'male' ? 5 : -161)
}

export interface Needs { rest: number; day: [number, number]; /** Never below what the body uses at rest. */ gentle: { less: number; more: number } | null }

export const bodyMass = (p: Person) => p.weight / (p.height / 100) ** 2
/** Under this value a lower intake is never suggested. */
export const THIN = 18.5

export function needs(p: Person, activity: Activity): Needs | null {
  const rest = resting(p)
  if (rest === null) return null
  const [low, high] = LEVELS[activity]
  const middle = (rest * (low + high)) / 2
  return {
    rest: Math.round(rest),
    day: [Math.round((rest * low) / 10) * 10, Math.round((rest * high) / 10) * 10],
    gentle: bodyMass(p) < THIN ? null : { less: Math.round(Math.max(rest, middle * 0.9) / 10) * 10, more: Math.round((middle * 1.1) / 10) * 10 },
  }
}
