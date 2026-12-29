"""How an exercise is written down, and the equipment that is held."""
import re, sys
import numpy as np
import shapes
from flow import Flow, rep, mirror, REP, LOWER
from body import V, X, Y, Z, unit, pitch, yaw, roll, rot

ALL = []
SHORT = dict(q='Quads', g='Glutes', h='Hamstrings', ad='Adductors', ab='Abductors', ca='Calves', ti='Tibialis', hf='Hip Flexors', ch='Chest', fd='Front Delts', sd='Side Delts', rd='Rear Delts', tr='Triceps', bi='Biceps',
             fa='Forearms', la='Lats', ub='Upper Back', tp='Traps', lb='Lower Back', co='Core', ob='Obliques', ne='Neck')
def muscles(text):
    """'q g.85 h.4' -> [('Quads', 1), ('Glutes', .85), ('Hamstrings', .4)]"""
    out = []
    for w in text.split(): m = re.fullmatch(r'([a-z]+)([\d.]*)', w); out.append((SHORT[m[1]], float(m[2] or 1)))
    return out
slug = lambda name: re.sub(r'[^a-z0-9]+', '-', name.lower().replace('’', '').replace("'", '')).strip('-')

G = lambda name, R=None, t=(0, 0, 0): (lambda: shapes.load('gym-held-' + name, R, t))      # from gym3d
def K(out, across=(1, 0, 0), at=(0, 0, 0)):
    """Kettlebell with its handle through `at` along `across`, the ball in direction `out`."""
    o = unit(V(*out)); a = V(*across); a = unit(a - o * (a @ o)); return G('kettlebell', np.stack([a, -o, np.cross(a, -o)], 1), at)
UPRIGHT = np.array([[0, 1, 0], [1, 0, 0], [0, 0, -1.]])
HELD = {
    **{n: G(n) for n in ('bar', 'bar-heavy', 'bar-light', 'bar-empty', 'bar-small', 'dumbbell', 'dumbbell-small', 'trapbar')},
    'kettlebell': K((0, 1, 0)), 'kettlebell-rack': K((0, -.55, -1)), 'kettlebell-down': K((0, -1, 0)), 'kettlebell-up': K((0, 1, 0)),
    'swing-bell-R': K((0, 1, 0), at=(-.035, 0, 0)), 'swing-bell-L': K((0, 1, 0), at=(.035, 0, 0)),
    'lap-dumbbell': G('dumbbell', np.eye(3) * 1.25), 'lap-kettlebell': K((0, -.45, .893), at=(0, .072, -.142)),
    'goblet-dumbbell': G('dumbbell', UPRIGHT, (0, -.055, 0)), 'cup-dumbbell': G('dumbbell', UPRIGHT, (-.052, -.055, 0)),
    'horns-kettlebell': K((-1, 0, 0), (0, 0, 1), (.035, 0, .082)),      # both hands on the sides of the handle, the ball on the side of the thumbs: held='R'
    'goblet-kettlebell': K((0, -1, 0), at=(0, .035, 0)), 'goblet-kettlebell-up': K((0, 1, 0), at=(0, -.075, 0)),
    'plate-turn': G('plate', None, (-.185, 0, 0)), 'pinch-plate': G('plate', None, (0, .215, 0)), 'plate-front': G('plate'), 'plate-flat': G('plate', [[1, 0, 0], [0, 0, 1], [0, -1, 0]]), 'plate-side': G('plate', [[0, 0, 1], [0, 1, 0], [-1, 0, 0]]),
    'backpack': lambda: shapes.make(lambda m: (shapes.rounded_box(m, [0, -.27, 0], [.30, .40, .17], .06, 0x46617F), shapes.rounded_box(m, [0, -.33, .095], [.22, .20, .05], .025, 0x3A516B), shapes.tube(m, [-.05, -.07, 0], [-.05, 0, 0], .010, 0x2B2F36), shapes.tube(m, [.05, -.07, 0], [.05, 0, 0], .010, 0x2B2F36), shapes.tube(m, [-.10, 0, 0], [.10, 0, 0], .012, 0x2B2F36))),
    'ez': G('ez', [[1, 0, 0], [0, 0, 1], [0, -1, 0]]), 'cambered': lambda: shapes.make(lambda m: shapes.cambered(m)),
    'circus-dumbbell': lambda: shapes.dumbbell(.44, .118), 'mace': lambda: shapes.make(lambda m: (shapes.tube(m, [-.10, 0, 0], [.92, 0, 0], .0155, 0x9AA1A8), shapes.ball(m, [.97, 0, 0], .085, 0x2B2F36))), 'club': lambda: shapes.make(lambda m: (shapes.tube(m, [-.075, 0, 0], [.12, 0, 0], .015, 0x9AA1A8), shapes.tube(m, [.12, 0, 0], [.42, 0, 0], .040, 0x2B2F36), shapes.ball(m, [-.080, 0, 0], .024, 0x2B2F36), shapes.ball(m, [.42, 0, 0], .040, 0x2B2F36))),
    'gym-ring': lambda: shapes.make(lambda m: shapes.torus(m, [0, .104, 0], [0, 0, 1], .104, .014, 0xC9A67B)),
    'medball': lambda: shapes.make(lambda m: shapes.ball(m, [0, 0, 0], .15, 0x4A5560)), 'stick': lambda: shapes.make(lambda m: shapes.tube(m, [-.75, 0, 0], [.75, 0, 0], .012, 0xC9A67B)),
}

# Movements whose forearms lie on the floor the whole time: beside a body that lies down, over its head or under it. See `fores` in flow.py
ARMS_DOWN = set("""
glute-bridge band-glute-bridge glute-bridge-hold glute-bridge-march frog-pump single-leg-glute-bridge feet-elevated-glute-bridge stability-ball-glute-bridge balance-dome-glute-bridge
glute-bridge-with-ball-squeeze glute-bridge-with-band-abduction supported-bridge-pose pilates-shoulder-bridge pilates-pelvic-curl lying-pelvic-tilt lying-ball-squeeze hip-lift-with-legs-up
towel-slide-leg-curl single-leg-slider-leg-curl stability-ball-leg-curl stability-ball-single-leg-curl hamstring-walkout suspension-hamstring-curl suspension-hip-press suspension-hamstring-stretch
lying-straight-leg-raise reverse-crunch cable-reverse-crunch lying-flutter-kicks lying-scissor-kicks lying-leg-circles lying-windshield-wipers lying-knee-drops
pilates-single-leg-circles pilates-corkscrew pilates-roll-over pilates-jackknife pilates-toe-taps pilates-supine-spine-twist
corpse-pose legs-up-the-wall reclined-bound-angle-pose supine-spinal-twist supine-iron-cross-stretch wall-straddle-stretch fish-pose plough-pose ear-pressure-pose banana-pose floor-angels
knee-flexion-extension-range-of-motion abdominals-stretch-variation-four
crocodile-pose half-locust-pose scorpion-reach prone-chest-stretch pilates-heel-beats band-leg-curl
""".split())

# What stands on the floor when the lift begins: how high the hands are then, in metres. See `fit` in flow.py
FROM_FLOOR = {name: at for at, names in {
    ('hands', .225): 'power-clean squat-clean muscle-clean split-clean barbell-clean-pull clean-high-pull clean-deadlift barbell-clean-and-press barbell-clean-and-jerk barbell-cluster barbell-complex sumo-deadlift-high-pull '
                     'barbell-snatch barbell-power-snatch barbell-muscle-snatch split-snatch snatch-pull snatch-grip-high-pull',
    ('hands', .2285): 'kettlebell-deadlift kettlebell-sumo-deadlift kettlebell-sumo-high-pull', ('hands', .271): 'double-kettlebell-deadlift', ('gripL', .271): 'suitcase-deadlift',
    ('hands', .0775): 'dumbbell-power-clean dumbbell-squat-clean dumbbell-cluster dumbbell-clean-and-jerk double-dumbbell-snatch', ('gripL', .0775): 'single-arm-dumbbell-snatch dumbbell-single-arm-clean-and-press',
}.items() for name in names.split()}

# Movements on the feet or on the hands whose hips are written by hand: the body leans and swings by itself so that it never falls. The heights that carry it, in
# metres, when it climbs on something. See `poise` in flow.py
POISED = {name: at for at, names in {
    (0,): 'fighting-stance forward-stance cat-stance brush-knee-and-push part-the-wild-horses-mane white-crane-spreads-wings capoeira-side-dodge fencing-lunge fencing-advance-and-retreat penetration-step '
          'front-kick roundhouse-kick low-kick martial-arts-side-kick hook-kick back-kick axe-kick crescent-kick push-kick spinning-back-kick leg-check knee-strike sumo-leg-stomp '
          'walking-lunge walking-lunge-with-twist goblet-walking-lunge sandbag-walking-lunge kettlebell-walking-lunges dumbbell-walking-lunges barbell-walking-lunge barbell-front-rack-walking-lunge barbell-overhead-walking-lunge '
          'forward-lunge plate-forward-lunge overhead-lunge lunge-with-biceps-curl dumbbell-lunge-to-press dumbbell-overhead-lunge dumbbell-front-rack-lunge dumbbell-goblet-forward-lunge dumbbell-alternating-forward-lunge '
          'alternating-barbell-forward-lunges bodyweight-reverse-lunge bodyweight-alternating-reverse-lunges dumbbell-reverse-lunge dumbbell-goblet-reverse-lunge dumbbell-suitcase-reverse-lunge kettlebell-front-rack-reverse-lunge '
          'kettlebell-goblet-reverse-lunge barbell-reverse-lunge barbell-front-rack-reverse-lunge zercher-reverse-lunge reverse-lunge-with-twist reverse-lunge-with-overhead-reach reverse-lunge-with-knee-drive '
          'dumbbell-reverse-lunge-with-knee-drive bodyweight-curtsy-lunge dumbbell-curtsy-lunge barbell-curtsy-lunge kettlebell-alternating-curtsy-lunge dumbbell-goblet-alternating-curtsy-lunge clock-lunge '
          'curtsy-lunge-to-lateral-raise squat-with-side-leg-raise squat-to-front-kick sissy-squat '
          'banded-monster-walk lateral-band-walk band-anti-rotation-walkout heel-and-toe-walks walking-hamstring-scoop romanian-deadlift-hamstring-sweeps marching-in-place front-rack-march overhead-march suitcase-march '
          'kettlebell-suitcase-carry dumbbell-suitcase-carry kettlebell-farmers-carry dumbbell-farmer-carry trap-bar-carry plate-pinch-carry front-rack-carry single-arm-front-rack-carry bottoms-up-kettlebell-carry goblet-carry '
          'cross-body-carry overhead-carry single-arm-overhead-carry zercher-carry bear-hug-carry '
          'high-knee-carioca toprock box-drill figure-eight-run pro-agility-drill shuttle-run t-drill tennis-forehand disc-backhand-throw javelin-throw '
          'cartwheel front-walkover back-walkover crow-pose lateral-plank-walk lizard-crawl step-back-burpee',
    (0, .13): 'bodyweight-deficit-reverse-lunge dumbbell-deficit-reverse-lunge barbell-deficit-reverse-lunge', (0, .24): 'dumbbell-step-up-low', (0, .50): 'dumbbell-step-up-high',
    (0, .36): 'lateral-step-up dumbbell-lateral-step-up barbell-step-up barbell-step-up-knee-drive barbell-front-rack-step-up-knee-drive',
    (0, .40): 'bodyweight-step-up goblet-step-up kettlebell-step-up step-up-with-knee-drive dumbbell-step-up-with-knee-drive box-step-over',
}.items() for name in names.split()}
# feet that step from one place on the floor to another between two keys of a flow, and how high they are lifted for it
STEPS = {name: high for high, names in {
    .03: 'bowling-delivery disc-backhand-throw 2-to-1-landing technical-stand-up',
    .04: 'split-jerk split-clean split-snatch tall-jerk behind-the-neck-jerk barbell-clean-and-jerk ginga tennis-forehand tennis-serve badminton-smash cartwheel round-off kip-up',
    .05: 'dumbbell-turkish-get-up kettlebell-turkish-get-up floor-to-stand kneeling-to-standing atlas-stone-load side-steps-with-arm-reach broad-jump shot-put-throw handball-jump-throw',
    .07: 'sun-salutation-a sun-salutation-b kettlebell-pass-through-lunge kneeling-jump-to-squat football-instep-kick overhand-ball-throw javelin-throw',
}.items() for name in names.split()}

def writing():
    """The file of sets/ that is being read: a set may import another one before its turn."""
    f = sys._getframe(1)
    while f and not (f.f_code.co_name == '<module>' and f.f_globals.get('__name__', '').startswith('sets.')): f = f.f_back
    return f and f.f_globals['__name__'][5:]
def ex(name, muscle, keys, seconds=3.4, times=None, base=None, rig=None, camera=(.9, .24, 1), prop=None, held=None, gear=None, bar=(0, 0, 0), id=None, flow=False, wrong=None, **modes):
    """keys: key poses. times: [(time, key)] or REP / LOWER for there and back. held: 'LR', 'L' or 'R' for equipment in the hand, None for a bar in the middle of both.
    gear(g): extra equipment. Everything else sets the modes of the engine."""
    if times is None: times = [j / len(keys) for j in range(len(keys))] if flow else REP
    if isinstance(times, tuple) and len(times) == 4 and not isinstance(times[0], tuple): times = rep(times)
    if rig is None: rig = 'palm-flat' if 'flat' in (modes.get('arm'), modes.get('armL'), modes.get('armR')) else 'grip' if prop or modes.get('arm') in ('bar', 'hang') else 'palm'
    if (id or slug(name)) in ARMS_DOWN: modes.setdefault('fores', 'LR')
    if (id or slug(name)) in FROM_FLOOR: modes['fit'] = {0: FROM_FLOOR[id or slug(name)]}
    if (id or slug(name)) in STEPS: modes.setdefault('steps', STEPS[id or slug(name)])
    if (id or slug(name)) in POISED: modes.update(poise=.02, floors=POISED[id or slug(name)])
    ALL.append(dict(id=id or slug(name), set=writing(), name=name, muscles=muscles(muscle), seconds=seconds, rig=rig, camera=camera, prop=prop, held=held, gear=gear, bar=bar, wrong=wrong,
                    spec=dict(base=base or {}, keys=keys, times=times, flow=flow, modes=modes)))

def vary(parent, name, muscle=None, base=None, all=None, low=None, top=None, also=None, wrong=None, **kw):
    """A movement that differs from another one by a grip, a stance, a load or a rhythm: only what changes is written.
    base: what stays the same in every pose. all: changes every pose. low, top: changes the poses with the hips lowest and highest, or the last and the first one when the hips stay.
    also(g): more equipment. Everything else as in ex(). The mistakes are those of the parent."""
    import mistakes
    old = next(e for e in ALL if e['name'] == parent); spec = old['spec']; keys = [{**k, **(all or {})} for k in spec['keys']]
    drop = [float(np.asarray(k.get('drop', -k['hip'][1] if 'hip' in k and k['hip'][1] else 0))) for k in keys]; span = max(drop) - min(drop)
    for j, k in enumerate(keys):
        if span > .02: down, up = drop[j] > max(drop) - .15 * span, drop[j] < min(drop) + .15 * span
        else: down, up = j == 1, j == 0
        k.update({**(low or {} if down else {}), **(top or {} if up else {})})
    gear, more = kw.pop('gear', old['gear']), {**spec['modes'], **{k: v for k, v in kw.items() if k not in ('seconds', 'times', 'rig', 'camera', 'prop', 'held', 'bar', 'id', 'keys', 'flow')}}
    both = gear if not also else (lambda g: (gear and gear(g), also(g)))
    ex(name, muscle or 'q', kw.pop('keys', keys), kw.pop('seconds', old['seconds']), kw.pop('times', spec['times']), {**spec['base'], **(base or {})}, **{'rig': None if 'prop' in kw or 'arm' in kw else old['rig'], 'camera': old['camera'], 'prop': old['prop'], 'held': old['held'], 'bar': old['bar'], 'flow': spec['flow'], **{k: v for k, v in kw.items() if k in ('rig', 'camera', 'prop', 'held', 'bar', 'id', 'flow')}}, gear=both,
       wrong=wrong if wrong is not None else mistakes.of(old), **more)
    if not muscle: ALL[-1]['muscles'] = old['muscles']

def fit(name, keys, base=None, **kw):
    """The same exercise with other equipment: takes the place of the one with this name and keeps what is not given again."""
    i = next(j for j, e in enumerate(ALL) if e['name'] == name); old = ALL[i]; n = len(ALL); m = kw.pop('muscle', None)
    ex(name, m or 'q', keys, kw.pop('seconds', old['seconds']), kw.pop('times', old['spec']['times']), base, **{'camera': old['camera'], 'rig': 'grip', 'flow': old['spec']['flow'], 'id': old['id'], **kw}); new = ALL.pop()
    new.update(set=old['set'], **({} if m else {'muscles': old['muscles']})); ALL[i] = new

# --- common holds, all as (out, up, forward)
HANG = dict(u=(.14, -1, .02), el=(.3, 0, -1), eb=9, tw=88)                                   # weights by the side
LOOSE = dict(u=(.24, -1, .05), el=(.3, 0, -1), eb=14, tw=72)                                 # empty hands
FRONT = dict(u=(.06, 0, 1), el=(.9, -.5, 0), eb=8, tw=95)                                    # arms straight ahead
SHOULDERS = dict(u=(.20, -.62, .80), el=(.2, -1, .1), eb=141, tw=92)                           # dumbbells on the shoulders
def back_bar(y=0, z=0, gw=.20): return dict(bar=(y, z), gw=gw, th=(-1, 0, 0), el=(.25, -1, -.55))
def front_bar(gw=.122): return dict(bar=(.03, .005), gw=gw, th=(-1, 0, 0), el=(.14, -.68, .72), hook=1)
GOBLET = dict(h=(-.130, -.13, .20), th=(.1, 1, .15), el=(.55, -1, -.1))                       # both hands in front of the chest: arm='ik', af='c'
HIPS = dict(u=(.804, -.516, -.297), el=(1, 0, -.5), eb=121, tw=40)                                 # hands on the hips
HEAD = dict(hd=(.120, .142, .0), el=(1, -.25, .50))                                          # hands on the sides of the head, in the axes of the head
CHEST = dict(u=(.35, -1, .25), el=(.8, -.5, -.5), eb=128, tw=60)                              # hands together in front of the chest
ALT = [(0, 0), (.03, 0), (.24, 1), (.28, 1), (.48, 0), (.53, 0), (.74, 2), (.78, 2), (.98, 0), (1, 0)]
def alt(a, b): return [a, b, mirror({**b})]
HOLD = [(0, 0), (.5, 1), (1, 0)]

# --- lying on the back with the feet on the floor. The upper back stays where it is
BRIDGE = dict(u=(.34, -.015, 1), el=(1, 0, -.1), eb=10, tw=175, pin=(0, .042, -1.03), fw=.062, fo=5, kn=(.06, 1, 0))
ONBACK = dict(root='pin', at='back', axes=(0, 1, 1), camera=(1, .22, .5))
def up_(t, **m): return dict(lean=-90 - t, bend=.22 * t, nod=5 + .6 * t, **m)
# on hands and knees
QUAD = dict(lean=85, hf=85, kb=90, ap=62, ha=1, h=(.185, 0, .515), el=(.5, 0, -1), hy=0, pin=(0, .056, 0), nod=-10)
FOURS = dict(root='pin', at='kneeR', axes=(0, 1, 1), leg='fk', arm='flat', camera=(1, .25, .45))
# on the left side of the picture's body: head to -x, face to the camera
ONSIDE = lambda S: dict(pside=90 + 45 * (1 - S))      # own: wider hips than shoulders, so the chest has further to go down
SIDELIE = dict(pside=90, uL=(.07, 1, .18), elL=(.2, .3, 1), ebL=112, twL=90, uR=(-.05, -1, .28), elR=(.6, 0, -1), ebR=30, twR=80, sideR=0)

# --- on a bench, head to the back. Directions are those of the trunk: up is towards the head
def lying(a=0, y=.53, **m):
    """a: slope of the back in degrees, up (+) or down (-)."""
    if a < 0: return dict(lean=-90 + a, hip=(0, .66, 0), hf=96 - a, kb=100, ha=6, nod=6, **m)
    return dict(lean=-90 + a, hip=(0, y, -.40), fw=.135, fo=18, fz=.03 if a < 30 else .0, kn=(.35, .8, .8), nod=6 if a < 30 else 10, bend=-3, **m)
def LIE(a=0): return dict(root='fix', af='c', camera=(1, .3, .7), **(dict(leg='fk', lf='w') if a < 0 else {}))
SITTING = dict(hip=(0, .55, -.30), lean=-6, fw=.12, fo=14, fz=.12, kn=(.3, .4, 1))
