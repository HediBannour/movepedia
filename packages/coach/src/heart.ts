/** Effort zones. Highest heart rate from the age: Tanaka, 2001. Zones: American College of Sports Medicine, 2011. */

export type Zone = 'light' | 'moderate' | 'vigorous'
/** Share of the highest rate, share of the reserve, and effort felt on the scale from 6 to 20. */
export const ZONES: Record<Zone, { max: [number, number]; reserve: [number, number]; felt: [number, number] }> = {
  light: { max: [0.57, 0.63], reserve: [0.3, 0.39], felt: [9, 11] },
  moderate: { max: [0.64, 0.76], reserve: [0.4, 0.59], felt: [12, 13] },
  vigorous: { max: [0.77, 0.95], reserve: [0.6, 0.89], felt: [14, 17] },
}
/** Two people of the same age commonly differ by this much. */
export const SPREAD = 10

export const highest = (age: number): number | null => (age >= 18 && age <= 100 ? Math.round(208 - 0.7 * age) : null)

export function zones(age: number, resting?: number): Record<Zone, [number, number]> | null {
  const top = highest(age)
  if (top === null || (resting !== undefined && !(resting >= 30 && resting <= 110))) return null
  const find = (z: Zone): [number, number] => {
    const [low, high] = resting === undefined ? ZONES[z].max.map((x) => x * top) : ZONES[z].reserve.map((x) => resting + x * (top - resting))
    return [Math.round(low), Math.round(high)]
  }
  return { light: find('light'), moderate: find('moderate'), vigorous: find('vigorous') }
}
