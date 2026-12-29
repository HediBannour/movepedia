/** The ends of a body that lies down: between them, the back or the waist may well be in the air. */
import type { Skeleton } from '../src/pose'
import type { Part } from './engine'

export const ENDS = ['shoulders', 'hips', 'legs'] as const

/** Tells which end a point of the skin belongs to, from its part and its height when the body stands: its place in ENDS, or -1. */
export function ends({ rest }: Skeleton) {
  const [hip, neck, shoulder, elbow] = [rest.hips[1], rest.neck[1], rest.shoulderL[1], rest.elbowL[1]]
  return (part: Part, y: number) => {
    if (part === 'trunk' ? y > hip + 0.62 * (neck - hip) : part.startsWith('upper') && y > elbow + 0.65 * (shoulder - elbow)) return 0
    if (part === 'trunk' ? y < hip + 0.18 * (neck - hip) : part.startsWith('thigh') && y > 0.8 * hip) return 1
    return /^(thigh|shin)/.test(part) ? 2 : -1
  }
}

/** Tells which knee a point of the skin is near: 0 for L, 1 for R, or -1. Of a leg that lies on its front, this is what rests. */
export function knees({ rest }: Skeleton) {
  return (part: Part, y: number) => {
    const side = part.endsWith('L') ? 'L' : 'R'
    const above = y - rest['knee' + side][1]
    return (part.startsWith('thigh') && above < 0.16) || (part.startsWith('shin') && above > -0.08) ? 'LR'.indexOf(side) : -1
  }
}

/** Tells whether a point of a head is on the skull, from its height when the body stands: the nape stays up when a head lies down. */
export function skull({ rest }: Skeleton) {
  return (y: number) => y > rest.neck[1] + 0.1
}
