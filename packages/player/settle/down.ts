import type { Part } from './engine'

/**
 * What rests on the ground in these movements, although the plain body, as the text of the movement puts it, stays one to seven centimetres above:
 * the knee of somebody who kneels, the heels of somebody who lies on the back, the seat of somebody who sits cross-legged. settle.ts brings it down:
 * a knee or a seat with the whole body, a foot with its leg, a hand with its arm. check/balance.ts finds such movements.
 */
export const DOWN: Record<string, readonly Part[]> = {}
const [KNEE_L, KNEE_R, KNEES, SEAT, FOOT_L, FOOT_R, FEET, HANDS]: Part[][] = [['shinL'], ['shinR'], ['shinL', 'shinR'], ['thighL', 'thighR'], ['footL'], ['footR'], ['footL', 'footR'], ['handL', 'handR']]
const down = (parts: Part[], ids: string) => ids.trim().split(/\s+/).forEach((id) => (DOWN[id] = [...(DOWN[id] ?? []), ...parts]))

down(KNEE_L, `ankle-rocks banded-ankle-dorsiflexion-mobilization bird-dog-row gate-pose half-kneeling-cable-lift half-kneeling-dumbbell-press half-kneeling-hip-flexor-rock
  half-kneeling-pallof-press half-kneeling-side-reach-stretch half-kneeling-single-arm-cable-row half-kneeling-single-arm-lat-pulldown half-splits-pose`)
down(KNEE_R, 'half-kneeling-cable-chop half-kneeling-medicine-ball-rotational-throw penetration-step')
down(KNEES, 'kneeling-battle-ropes kneeling-to-standing kneeling-medicine-ball-chest-throw kneeling-medicine-ball-slam reverse-nordic-curl toe-squat-stretch')
down(SEAT, 'cow-face-pose easy-pose easy-twist-pose recumbent-bike seated-side-bend')
down(FOOT_L, 'clamshell banded-clamshell open-book-rotation reclining-hand-to-big-toe-pose seated-side-leg-twist single-knee-to-chest supine-hamstring-stretch supine-spinal-twist')
down(FOOT_R, 'pilates-single-leg-circles seated-straddle-side-reach suspension-hamstring-stretch')
down(FEET, `abdominals-stretch-variation-four banana-pose butterfly-sit-up corpse-pose fish-pose floor-angels frog-crunch knee-flexion-extension-range-of-motion lying-cable-curl lying-pelvic-tilt pancake-stretch pilates-neck-pull
  pilates-roll-up pilates-saw pilates-spine-stretch-forward pilates-spine-twist single-leg-v-up seated-straddle-hamstring-stretch staff-pose supine-iron-cross-stretch
  supine-overhead-shoulder-flexion-test supine-stick-overhead-reach`)
down(HANDS, `abdominals-stretch-variation-four banana-pose corpse-pose floor-angels legs-up-the-wall lying-knee-drops lying-windshield-wipers pilates-supine-spine-twist
  reclined-bound-angle-pose sun-salutation-b supine-iron-cross-stretch supine-spinal-twist wall-straddle-stretch`)
