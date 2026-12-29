"""Squats."""
from lib import *
from mistakes import M, add, half, knees

FEET = dict(fw=.098, fo=17, kn=(.32, 0, 1)); WIDE = dict(fw=.16, fo=32, kn=(.62, 0, 1))
UP, LOW = dict(drop=.004, lean=2), dict(drop=.240, lean=38)
SMITH = lambda g: smith(g)

RAIL = -.1231
def smith(g, k=None):
    """The Smith machine around its bar. k: only the hand of this side holds it, across the body."""
    from gym import Piece
    low, high = V(0, .294, .320), V(0, 2.033, .106); q = (lambda i: g.bars[i]) if k is None else (lambda i: g.grip(k, i)); turn = 0 if k is None else 90
    P = Piece('smith-machine', turn=turn); c = q(0); at = lambda y: P.R @ (low + (high - low) * (y - low[1]) / (high[1] - low[1])); g.place(P.put((c - at(c[1])) * V(1, 0, 1)), height=lambda i: (q(i)[1] - low[1]) / (high[1] - low[1]))
def box_behind(h, z=-.42, w=.45, d=.40): return lambda g: g.box([0, h / 2 * g.S, z * g.S], [w, h * g.S, d], 0xC9A67B, .015)
def seat_box(g): g.pad(('pelvis', 'thigh'), UP_, (.46, .40, .06), color=0xC9A67B)
UP_ = V(0, 1, 0)
def touch_box(g):
    """A box that the buttocks touch at the lowest point. It goes 4 to 5 cm into this body: ours have flatter buttocks.
    Its front edge is under the thighs and behind the heels."""
    from flow import skin_part
    i = int(np.argmin([w['hips'][1] for w in g.W])); hips = g.W[i]['hips'][2]; q = skin_part(g.b, ('pelvis', 'thigh'), 2).pose(g.M[i])
    h = q[q[:, 2] < hips + .03, 1].min() + (.041 if g.S > .97 else .050); front = min(hips + .09, min(g.at('ankle' + k, i)[2] for k in 'LR') - .075)
    g.box([0, h / 2, front - .19], [.50, h, .38], 0xC9A67B, .015)

ex('Bodyweight Squat', 'q g.85 ad.5 h.35', [{**UP, **LOOSE}, {**FRONT, 'drop': .245, 'lean': 40}], 4.0, LOWER, FEET)
ex('Barbell Squat', 'q g.9 ad.5 lb.4 h.35', [UP, LOW], 4.0, LOWER, {**FEET, **back_bar()}, prop='bar-heavy', arm='bar', barf='back', load=.7)
ex('Pause Squat', 'q g.9 ad.5 lb.4 h.35', [UP, LOW], 5.2, (.04, .36, .66, .95), {**FEET, **back_bar()}, prop='bar-heavy', arm='bar', barf='back', load=.7)
ex('Front Squat', 'q g.8 ad.4 co.4 ub.35', [UP, dict(drop=.250, lean=24)], 4.0, LOWER, {**FEET, **front_bar()}, prop='bar', arm='bar', barf='front', load=.6)
def bands(g):
    for s in (-1, 1): g.box([s * .80, .02, .0], [.10, .04, .30], 0x1F2328); g.stretch(V(s * .80, .04, 0), lambda i, s=s: g.bars[i] + V(s * .80, 0, 0), .03)
ex('Barbell Banded Back Squat', 'q g.9 ad.5 lb.4 h.35', [UP, LOW], 4.0, LOWER, {**FEET, **back_bar()}, prop='bar', arm='bar', barf='back', load=.7, gear=bands)
ex('Barbell Box Squats', 'g q.95 h.5 ad.5 lb.45', [UP, dict(drop=.225, lean=42, hip=(0, 0, -.03))], 4.6, (.05, .46, .58, .92), {**FEET, 'fw': .115, 'fo': 22, **back_bar(-.03)}, prop='bar-heavy', arm='bar', barf='back', load=.7, gear=touch_box)
ex('Bodyweight Box Squat', 'q g.9 ad.4 h.35', [{**UP, **LOOSE}, {**FRONT, 'drop': .222, 'lean': 40, 'hip': (0, 0, -.03)}], 4.4, (.05, .46, .56, .92), {**FEET, 'fw': .11}, gear=touch_box)
ex('Barbell Hack Squat', 'q g.8 h.4 fa.4 tp.3', [dict(drop=.006, lean=2), dict(drop=.205, lean=26, u=(.16, -1, -.36))], 4.0, LOWER, {**FEET, 'fw': .085, 'fo': 12, 'u': (.16, -1, -.34), 'el': (.6, 0, -1), 'eb': 6, 'tw': 178}, prop='bar', load=.6,
   wrong=[knees(), M('lean', 'Chest falls forward', 'torso', 'side', add(1, 0, lean=18, nod=-5.4, u=(0, 0, -.12))), half('Squat is too shallow', 'hips', .52, 'side')])      # in the lean the arms reach a little further back: the elbows do not catch on the body
ex('Barbell Thruster', 'q g.8 fd.8 tr.6 sd.5 co.4', [dict(drop=.245, lean=24, bar=(.03, .005), el=(.14, -.68, .72), hook=1), dict(drop=.004, lean=-1, bar=(.03, .005), el=(.14, -.68, .72), hook=1), dict(drop=.004, lean=-1, bar=(.585, -.13), el=(1, -.3, .3))], 4.0,
   [(0, 1), (.05, 1), (.32, 0), (.36, 0), (.56, 1), (.72, 2), (.80, 2), (.97, 1), (1, 1)], {**FEET, 'gw': .122, 'th': (-1, 0, 0)}, prop='bar', arm='bar', barf='front', load=.5, rig='overhead')
def belt(g):
    g.box([0, .06, .06], [1.0, .115, 1.0], 0x3A4048)
    hip = lambda i: g.at('hips', i) + V(0, -.02, .15)
    for s in (-1, 1): g.move(1, .03, .012, 0x2B2F36, lambda i, s=s: g.at('hips', i) + V(s * .035, -.07, .13), lambda i: V(0, g.at('hips', i)[1] - .30, .10))
    g.cable(V(0, .12, .10), lambda i: V(0, g.at('hips', i)[1] - .30, .10), .006)
    y, z = g.mid(0)[1:]
    for s in (-1, 1): g.beam([s * .42, .03, z], [s * .42, y, z], .05)
    g.tube([-.42, y, z], [.42, y, z], .015)
ex('Belt Squat', 'q g.8 ad.5 h.3', [dict(drop=-.062, lean=2), dict(drop=.179, lean=22)], 4.0, LOWER, {**FEET, 'fy': .12, 'th': (-1, 0, 0), 'el': (.6, -1, -.2), 'h': (.27, 1.17, .38)}, arm='ik', hand='w', rig='grip', gear=belt)
ex('Bodyweight Squat to Stand', 'h g.7 q.6 ad.5 lb.4', [dict(drop=.02, lean=108, bend=36, nod=20), dict(drop=.02, lean=108, bend=36, nod=20), dict(drop=.20, lean=80, bend=22, nod=4), dict(drop=.385, lean=44, bend=6, nod=-10), dict(drop=.385, lean=44, bend=6, nod=-10), dict(drop=.20, lean=80, bend=22, nod=4)], 5.6, [0, .05, .24, .43, .62, .81],
   {'fw': .105, 'fo': 24, 'kn': (.7, .1, 1), 'fl': 1, 'hw': (.165, .055, .15), 'th': (-1, .1, 0), 'el': (1, .3, -.1)}, flow=True, root='bal', arm='mix', rig='grip')      # the hands hold the toes all the way
ex('Dumbbell Squat', 'q g.85 ad.4 fa.4 h.35', [UP, dict(drop=.235, lean=34)], 4.0, LOWER, {**FEET, 'fw': .085, 'fo': 12, 'kn': (.2, 0, 1), 'u': (.20, -1, .02), 'el': (.3, 0, -1), 'eb': 7, 'tw': 90}, prop='dumbbell', held='LR', load=.3)
ex('Dumbbell Sumo Squat', 'ad g.95 q.85 h.4', [UP, dict(drop=.205, lean=22)], 4.0, LOWER, {**WIDE, 'fw': .19, 'u': (-.24, -1, .22), 'el': (.8, 0, -1), 'eb': 6, 'tw': 90, 'h': (-.15, -.565, .09), 'th': (0, .1, 1)}, prop='goblet-dumbbell', arm='ik', load=.3)
FS = {**FEET, **SHOULDERS}
ex('Dumbbell Front Squat', 'q g.8 ad.4 co.4', [UP, dict(drop=.250, lean=22)], 4.0, LOWER, FS, prop='dumbbell', held='LR', af='c', load=.3)
ex('Dumbbell Front Squat (Tempo)', 'q g.8 ad.4 co.4', [UP, dict(drop=.250, lean=22)], 6.4, (.03, .60, .68, .94), FS, prop='dumbbell', held='LR', af='c', load=.3)
def wedge(g):
    q = g.skin('foot'); 
    for s in (-1, 1): x = s * .098 * g.b.h; placed_wedge(g, x)
def placed_wedge(g, x): z = g.at('ankleR')[2]; g.box([x, .022, z - .02], [.16, .044, .12], 0x1F2328, .006)
ex('Heel Elevated Dumbbell Front Squat', 'q g.65 ad.4 co.4', [UP, dict(drop=.265, lean=15)], 4.0, LOWER, {**FS, 'fp': 12, 'fy': .008}, prop='dumbbell', held='LR', af='c', load=.3, gear=wedge)
G = {**FEET, **GOBLET}
ex('Dumbbell Goblet Squat', 'q g.85 ad.5 co.35', [UP, dict(drop=.258, lean=24)], 4.0, LOWER, G, prop='goblet-dumbbell', arm='ik', af='c', load=.3)
ex('Kettlebell Goblet Squat', 'q g.85 ad.5 co.35', [UP, dict(drop=.258, lean=24)], 4.0, LOWER, G, prop='goblet-kettlebell', arm='ik', af='c', load=.3)
PRY = {**G, 'fw': .14, 'fo': 36, 'kn': (.9, 0, 1), 'drop': .34, 'lean': 32, 'bend': 12, 'nod': -12, 'h': (-.12, -.06, .21), 'el': (.3, -1, 0), 'th': (-.4, .9, .2), 'lean': 30, 'bend': 10, 'nod': -11}      # low, the elbows inside the knees, pushing them out
ex('Goblet Squat Prying Hold', 'ad g.8 q.7 hf.4', [dict(hip=(-.07, 0, 0), side=-5, pside=2), dict(hip=(.07, 0, 0), side=5, pside=-2)], 4.0, HOLD, PRY, prop='goblet-kettlebell', arm='ik', af='c', load=.3)
ex('Prying Goblet Squat', 'ad g.85 q.8 hf.4', [dict(drop=.004, lean=2, bend=0, nod=0, h=(-.13, -.13, .225), el=GOBLET['el'], th=GOBLET['th']), dict(hip=(-.07, 0, 0), side=-5), dict(hip=(.07, 0, 0), side=5)], 6.4, [(0, 0), (.03, 0), (.28, 1), (.32, 1), (.46, 2), (.60, 1), (.74, 2), (.76, 2), (.97, 0), (1, 0)], PRY, prop='goblet-kettlebell', arm='ik', af='c', load=.3)
OH = dict(u=(.26, 1, .02), el=(1, 0, -.5), eb=6, tw=175)
ex('Dumbbell Overhead Squat', 'q g.8 sd.6 co.5 ub.45 ad.4', [dict(drop=.004, lean=2, u=(.22, 1, .02)), dict(drop=.245, lean=24, u=(.30, 1, -.06))], 4.4, LOWER, {**FEET, 'el': (1, 0, -.4), 'eb': 6, 'tw': 175}, prop='dumbbell', held='LR', load=.2, rig='overhead')
RACK = dict(u=(.10, -1, .42), el=(.4, -1, -.3), eb=146, tw=70)
ex('Kettlebell Thruster', 'q g.8 fd.8 tr.6 co.4', [dict(drop=.245, lean=20, **RACK), dict(drop=.004, lean=0, **RACK), dict(drop=.004, lean=-1, u=(.10, 1, .04), el=(1, 0, .3), eb=6, tw=130)], 4.0,
   [(0, 1), (.05, 1), (.32, 0), (.36, 0), (.55, 1), (.72, 2), (.80, 2), (.97, 1), (1, 1)], FEET, prop='kettlebell-rack', held='LR', load=.3, rig='overhead')
ex('Dumbbell Thruster', 'q g.8 fd.8 tr.6 sd.5 co.4', [dict(drop=.245, lean=20, **SHOULDERS), dict(drop=.004, lean=0, **SHOULDERS), dict(drop=.004, lean=-1, u=(.10, 1, .04), el=(1, 0, .3), eb=6, tw=110)], 4.0,
   [(0, 1), (.05, 1), (.32, 0), (.36, 0), (.55, 1), (.72, 2), (.80, 2), (.97, 1), (1, 1)], FEET, prop='dumbbell', held='LR', load=.3, rig='overhead')
def squat_band(g):
    for s, k in SIDES_: g.wrap(g.underfoot(k), lambda i, k=k: g.grip(k, i), V(s, 0, .25))
SIDES_ = ((-1, 'L'), (1, 'R'))
ex('Band Squat', 'q g.85 ad.5 h.35', [UP, dict(drop=.245, lean=26)], 4.0, LOWER, FS, af='c', rig='grip', gear=squat_band)
ex('Zercher Squat', 'q g.85 co.6 ub.5 bi.4', [UP, dict(drop=.245, lean=24)], 4.0, LOWER, {**FEET, 'fw': .115, 'u': (-.02, -1, .50), 'el': (.2, -1, .2), 'ebL': 112, 'ebR': 124, 'tw': 40}, prop='bar', held=None, af='c', load=.5, bar=(0, -.19, -.16))
ex('Smith Machine Squat', 'q g.85 ad.4 h.3', [dict(drop=.004, lean=2), dict(drop=.240, lean=20)], 4.0, LOWER, {**FEET, **back_bar(), 'fz': .16, 'pin': (0, 0, -.02)}, prop='bar-heavy', arm='bar', barf='back', root='high', zpin='hands', gear=smith)
ex('Smith Machine Front Squat', 'q g.7 ad.4 co.35', [dict(drop=.004, lean=2), dict(drop=.245, lean=16)], 4.0, LOWER, {**FEET, **front_bar(), 'fz': .06, 'pin': (0, 0, .10)}, prop='bar', arm='bar', barf='front', root='high', zpin='hands', gear=smith)
ex('Squat to Calf Raise', 'q ca.9 g.8', [dict(drop=.245, lean=36, **FRONT), dict(drop=.004, lean=2, **LOOSE), dict(drop=-.045, lean=1, fp=34, **LOOSE)], 4.4, [(0, 1), (.04, 1), (.34, 0), (.38, 0), (.62, 1), (.76, 2), (.84, 2), (.97, 1), (1, 1)], FEET)
def wall(g): q = g.skin(('chest', 'pelvis')); z = q[:, 2].min() + .006; g.box([0, 1.0, z - .03], [1.3, 2.0, .06], 0xDDE3E6, .01)
ex('Wall Sit', 'q g.6 ad.4 ca.3', [dict(), dict(bend=1)], 4.0, HOLD, {'hip': (0, .53, -.40), 'fw': .085, 'fo': 6, 'fz': .02, 'lean': 0, 'u': (.25, -1, .35), 'el': (.4, 0, -1), 'eb': 40, 'tw': 150}, root='fix', gear=wall)
ball_hold = dict(h=(-.09, -.14, .24), th=(.2, 1, 0), el=(.8, -1, 0))
