"""Where people stand when a film opens, for the movements whose usual view is behind a wall, a post or a plate.

packages/player/check/views.ts finds them. look(round, up, ids): degrees from the front of the figure towards its left side, and above it.
"""
from math import cos, radians, sin
from lib import ALL

def look(round, up, ids):
    for id in ids.split():
        e = next((e for e in ALL if e['id'] == id), None)
        if not e: raise KeyError(f'z_views: no movement is called {id}')
        a, b = radians(round), radians(up); e['camera'] = (sin(a) * cos(b), sin(b), cos(a) * cos(b))

# --- a wall, a door, a table
look(150, 26, 'wall-straddle-stretch')
look(96, 10, 'soleus-stretch standing-calf-stretch-at-a-wall wall-downward-dog towel-doorframe-row')
look(108, 12, 'table-row')
# --- plates in front of the trunk
look(136, 24, 'barbell-hip-thrust b-stance-hip-thrust hip-thrust-hold machine-hip-thrust')
look(25, 34, 'hip-thrust-with-band-abduction')
look(33, 20, 'barbell-glute-bridge')
look(28, 16, 'smith-machine-hip-thrust smith-machine-inverted-row barbell-incline-bench-press barbell-high-incline-bench-press bench-pin-press smith-machine-close-grip-bench-press smith-machine-incline-bench-press')
look(35, 16, 'spider-curl')
look(130, 18, 'incline-barbell-row')
look(150, 18, 'chest-supported-t-bar-row')
look(75, 11, 'plate-forward-lunge plate-counterbalance-squat plate-squeeze-press')
look(12, 10, 'bent-arm-lateral-raise')
look(20, 14, 'dumbbell-incline-curl dumbbell-incline-hammer-curl')
look(45, 12, 'barbell-back-extension')
look(85, 14, 'dumbbell-wrist-curl dumbbell-wrist-extension loaded-wrist-extensor-eccentric loaded-wrist-flexor-eccentric')
look(-100, 14, 'dumbbell-single-arm-incline-bench-preacher-curl')
# --- the frame of a machine
look(-60, 20, 'lying-leg-curl')
look(105, 14, 'hamstring-curl machine-leg-press machine-seated-calf-raise')
look(110, 18, 'high-foot-leg-press low-foot-leg-press narrow-stance-leg-press wide-stance-leg-press machine-45-degree-single-leg-press')
look(95, 14, 'machine-horizontal-leg-press')
look(0, 14, 'pendulum-squat-v-squat')
look(89, 12, 'machine-tricep-extension')
look(100, 12, 'machine-low-row')
look(110, 14, 'machine-underhand-row machine-neutral-row plate-loaded-iso-lateral-row')
look(-110, 14, 'plate-loaded-single-arm-iso-lateral-row')
look(76, 12, 'plate-loaded-high-row plate-loaded-single-arm-high-row lever-lateral-wide-pulldown machine-pulldown machine-chest-press machine-goblet-sissy-squat')
look(68, 12, 'machine-plate-loaded-front-military-press decline-machine-chest-press')
look(66, 9, 'lat-pulldown narrow-pulldown neutral-grip-lat-pulldown wide-grip-lat-pulldown')
look(-70, 10, 'single-arm-lat-pulldown')
look(150, 12, 'reverse-hack-squat')
look(140, 16, 'reverse-pec-deck')
look(-5, 12, 'viking-press')
# --- the post of a frame, or a pole to hold on to
look(75, 11, 'suspension-assisted-hip-hinge suspension-assisted-single-leg-squat suspension-assisted-reverse-lunge suspension-assisted-jump-squat suspension-crossing-balance-lunge suspension-squat kettlebell-assisted-bulgarian-split-squat')
look(30, 12, 'suspension-assisted-lateral-lunge')
look(93, 12, 'suspension-hip-press')
look(76, 10, 'eccentric-calf-lowers step-calf-stretch')
look(46, 10, 'bent-knee-soleus-raise eccentric-nordic-assisted smith-machine-single-leg-calf-raise')
look(27, 10, 'overhead-pin-press')
# --- skis and boots
look(60, 10, 'alpine-ski-turn')
