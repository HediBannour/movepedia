"""Balance: a half ball, tilting boards, a chair, standing on one leg. Written for Movepedia."""
from lib import *
from extra import *
from things import *
from gear import DARK, WOOD
from mistakes import M, TEMPO, add, each, half, num, put, sag
from sets.g_push import pushup
from sets.m_core import eplank, ep, fore, matf
from sets.d_hinge import bridge
from sets.mv_a_yoga import GL, NECK, OB
from sets.mv_o_core import HEAD, PULLH
from sets.r_cardio import cos, cycle, sin
from sets.mv_x_glides import way
from sets.mv_w_locomotion import FOLDED, KNEEIN, LOOKF, STIFFL

DOME, TOPD = 0x3E86C4, .222      # height of the feet on the half ball
def dome(z=0., flip=False, x=0.):
    """Half a ball on a flat base, or turned over with the base on top."""
    def g_(g):
        a = np.radians(np.linspace(0, 90, 14)); r = .325; prof = [(.255 * np.sin(t), r * np.cos(t) ** .72 if t < np.pi / 2 - .01 else .012) for t in a]; c = V(x, 0, z)
        if flip: lathe_(g.mesh, c + V(0, .238, 0), V(0, -1, 0), [(q * .93, w) for q, w in prof], DOME); lathe_(g.mesh, c + V(0, .236, 0), UP, [(0, .02), (0, .335), (.024, .335), (.024, .02)], DARK)
        else: lathe_(g.mesh, c + V(0, .030, 0), UP, [(q * .80, w) for q, w in prof], DOME); lathe_(g.mesh, c, UP, [(0, .02), (0, .335), (.034, .335), (.034, .30)], DARK); [torus(g.mesh, c + V(0, .030 + .80 * .255 * np.sin(t), 0), UP, r * np.cos(t) ** .72, .0035, 0x2F6FA8, 40, 6) for t in np.radians((30, 52, 70))]
    return g_
from shapes import lathe as lathe_
WOB = M('wobble', 'Ankles roll inwards', 'feet', 'front', add(1, 1, kn=(-.5, 0, .2))); ONTOP = lambda d: d - TOPD / 1.82
DB = dict(fw=.066, fo=9, fy=TOPD, kn=(.30, 0, 1), h=(.02, -.06, .56), th=(-.3, 1, 0), el=(.6, -1, -.1), nod=-4)
ex('Balance Dome Squat', 'q g.9 ca.6 co.6 ti.5 ad.4', [dict(drop=ONTOP(.012), lean=3, h=(.04, -.44, .30)), dict(drop=ONTOP(.205), lean=36, nod=-12)], 4.2, REP, DB, root='bal', arm='ik', rig='palm', gear=dome(), camera=(.85, .2, 1), wrong=[KNEEIN, FOLDED, LOOKF])
ex('Balance Dome Single-Leg Stand', 'ca g.7 ti.8 ab.7 co.6 q.4', [dict(side=1.5, pside=-1, u=(.8, -.45, .1)), dict(side=-1.5, pside=1.5, u=(.75, -.6, .16), hfL=46)], 3.2, [0, .5], {**OB, 'fwR': .010, 'fyR': .236, 'drop': -.236 / 1.82 + .020, 'hfL': 40, 'kbL': 62, 'haL': 6, 'apL': 10, 'el': (.2, -1, -.2), 'eb': 24, 'tw': 90, 'lean': 2}, root='bal', flow=True, rig='palm', gear=dome(), camera=(.6, .18, 1), wrong=[M('hip', 'Hip drops on one side', 'hips', 'front', add(1, 1, pside=12, side=-9)), WOB, LOOKF], **GL)
# up onto the half ball
def step_dome(knee=True):
    A = lambda a, b: dict(uR=(.2, -1, a), uL=(.2, -1, b)); down = dict(hip=(0, 0, -.53), fzR=-.53, fzL=-.53, **A(0, 0)); foot_ = dict(hip=(0, 0, -.40), fzR=0, fyR=TOPD + .012, fzL=-.53, drop=.030, lean=13, **A(-.35, .55)); push_ = dict(hip=(0, 0, -.13), fzR=0, fyR=TOPD + .012, fzL=-.48, fpL=52, fyL=.0, drop=ONTOP(.125), lean=20, **A(-.2, .2))
    top = dict(hip=(0, 0, 0), fzR=0, fyR=TOPD + .012, upL=1, hfL=86, kbL=92, drop=ONTOP(.014), lean=3, **A(.65, -.45)); return [down, foot_, push_, top, {**top, 'hfL': 90, 'uL': (.45, -.84, -.46), 'ebL': 62}, push_, foot_]      # the arm behind goes round the hip on its way down
ex('Balance Dome Step-Up with Knee Drive', 'q g.9 ca.6 hf.6 co.6 h.4', step_dome(), 4.0, [0, .13, .27, .42, .54, .70, .84], dict(fw=.055, fo=4, kn=(.12, 0, 1), eb=70, el=(.3, 0, -1), tw=80, apL=8), flow=True, root='high', leg='mix', lf='w', rig='palm', fast=True, gear=dome(), camera=(1, .18, .55), wrong=[KNEEIN, FOLDED, M('push', 'Pushing off the floor foot', 'feet', 'side', put(1, 1, fpL=70))])
# from side to side over the half ball
def over_dome(p):
    side_ = way(p, [(0, -1), (.36, -1), (.5, 1), (.86, 1)]); air = max(0., np.sin(np.pi * ((p - .36) / .14))) if .36 < p < .5 else max(0., np.sin(np.pi * ((p - .86) / .14))) if p > .86 else 0.; f = lambda x: x / 1.82
    mid = max(0., 1 - abs(side_)); sink = way(p, [(0, 1), (.16, .55), (.34, 1.05), (.43, .2), (.50, 1), (.66, .55), (.84, 1.05), (.93, .2)]); R = way(p, [(0, .02), (.37, .02), (.50, .42), (.87, .42)]); L = way(p, [(0, .42), (.37, .42), (.50, .02), (.87, .02)]); y = lambda x: TOPD * float(np.clip((.34 - x) / .24, 0, 1))
    return dict(hip=(.235 * side_, 0, 0), fwR=f(R), fwL=f(L), fyR=y(R) + .11 * air, fyL=y(L) + .11 * air, fp=26 * air, drop=.060 * sink + .006 - .5 * TOPD / 1.82 - .055 * air, lean=17, side=-7 * side_, uR=(.25, -1, .5 - .5 * side_), uL=(.25, -1, .5 + .5 * side_))
cycle('Balance Dome Side-to-Side Hop', 'q g.9 ab.8 ca.8 ad.6 co.5', over_dome, 2.4, N=24, base=dict(fo=5, kn=(.12, 0, 1), eb=86, el=(.35, 0, -1), tw=80), rig='palm', gear=dome(), camera=(.35, .2, 1), wrong=[STIFFL, FOLDED, KNEEIN])
pushup('Balance Dome Push-Up', 'ch tr.8 fd.7 co.8 ob.5', wide=.285, hy=.262, gear=dome(flip=True), wrong=[sag(9), M('tilt', 'The platform tilts', 'wrists', 'front', add(1, 1, pside=7, side=-4)), half('Half range', 'elbows', .5)])
eplank('Balance Dome Forearm Plank', 'co fd.5 g.4 q.3 ob.5', [dict(lean=78.5, ap=-12.5, **fore(-8)), dict(lean=78.8, ap=-12.8, **fore(-7))], base=dict(pin=(0, .056 + .205, .0)), gear=all_(dome(-.02 + .16), matf(-1.75, .5)), wrong=[M('sag', 'Hips drop', 'hips', 'side', add(1, 1, lean=6, bend=-16)), M('high', 'Hips rise too high', 'hips', 'side', add(1, 1, lean=-10, hf=22)), NECK(30, 'Head hangs down')])
# one foot on the half ball, the other one goes back
ex('Balance Dome Reverse Lunge', 'q g.9 ca.6 h.5 ad.4 co.5', [dict(drop=ONTOP(.012), fzL=0, fyL=TOPD, lean=2, hip=(0, 0, 0)), dict(drop=ONTOP(.300), fzL=-.62, fyL=0, fpL=58, lean=15, hip=(0, 0, -.19), knL=(.06, -.4, 1))], 3.8, REP, dict(fw=.050, fo=5, fyR=TOPD, kn=(.12, 0, 1), h=(.27, -.42, .02), th=(-.1, 1, 0), el=(1, -.3, -.6)), root='high', arm='ik', hand='sh', soft=True, rig='palm', gear=dome(), lift=.05, camera=(1, .18, .6), wrong=[KNEEIN, FOLDED, M('long', 'Step back is too short', 'knees', 'side', add(1, .2, fzL=.30))])
# lying over it, feet on it
ex('Balance Dome Crunch', 'co ob.4 hf.3', [dict(lean=-70, bend=-22, nod=2), dict(lean=-66, bend=24, nod=12)], 3.2, REP, {'hip': (0, .245, -.02), 'fw': .085, 'fo': 8, 'fz': .50, 'kn': (.15, 1, .5), **HEAD}, root='fix', af='c', rig='palm', gear=lambda g: (dome(g.at('hips')[2] - .20)(g), g.mat(-1.1, 1.0)), camera=(1, .24, .5), wrong=[PULLH, half('Coming up only a little', 'torso', .45, 'side'), TEMPO])
bridge('Balance Dome Glute Bridge', 'g h.9 q.3 co.5 ca.3', keys=[dict(lean=-90, hip=(0, .115, -.60)), dict(lean=-111, hip=(0, .385, -.60), nod=21)], base=dict(fy=TOPD, fz=-.05, fw=.055), gear=lambda g: dome(g.sole('R', 0)[2])(g), wrong=[half('Hips stop too low', 'hips', .55, 'side'), M('arch', 'Lower back arches', 'back', 'side', add(1, .2, bend=-20, nod=26)), M('knees', 'Knees fall outwards', 'knees', 'high', add(1, .3, kn=(1.1, 0, 0)))])
# --- boards that tilt
import lib, shapes
lib.HELD.update({'rocker-board': lambda: shapes.make(lambda m: (rounded_box(m, [0, -.010, 0], [.76, .020, .38], .009, WOOD), rounded_box(m, [0, .0008, 0], [.68, .004, .30], .002, DARK), *[loft(m, [[[.255 * np.cos(q), -.018 - .078 * max(0, np.sin(q)) ** .8, z] for q in np.linspace(0, np.pi, 18)] for z in (z0 - .018, z0 + .018)], 0x8A6A46) for z0 in (-.12, .12)])),
                 'wobble-board': lambda: shapes.make(lambda m: (lathe_(m, [0, 0, 0], [0, -1, 0], [(0, 0), (0, .205), (.022, .205), (.022, .13)], WOOD), torus(m, [0, -.011, 0], [0, 1, 0], .205, .011, 0x8A6A46, 48, 8), lathe_(m, [0, -.020, 0], [0, -1, 0], [(.075 * np.sin(t), .115 * np.cos(t)) for t in np.linspace(0, np.pi / 2, 10)], DARK), lathe_(m, [0, .0005, 0], [0, 1, 0], [(0, 0), (0, .19), (.003, .19), (.003, 0)], DARK)))})
def on_board(h, tilt, fw, fo=8):
    """Both feet on a board whose top is h high in the middle. tilt(p) -> (roll, pitch) in degrees."""
    def step(k, _, p): sd = 1 if k == 'R' else -1; a, b = tilt(p['t']); R = roll(a) @ pitch(b); return V(0, h, 0) + R @ V(sd * fw * p['S'], 0, .0), R @ Y, R @ unit(V(sd * np.tan(np.radians(fo)), 0, 1))
    return step
ROCK = lambda t: (8.5 * sin(t), 0.); CIRC = lambda t: (10 * sin(t), 10 * cos(t))
def on_top(name, m, sec, piece, h, tilt, fw, f, wrong, camera): cycle(name, m, f, sec, N=16, base=dict(kn=(.12, .1, 1), drop=.022 - h / 1.82, u=(.75, -.65, .18), el=(.2, -1, -.2), eb=22, tw=88, nod=-2), leg='on', step=on_board(h, tilt, fw), rig='palm', gear=lambda g: g.carry(piece, lambda i: (roll(tilt(i / (g.n - 1))[0]) @ pitch(tilt(i / (g.n - 1))[1]), V(0, h, 0))), camera=camera, wrong=wrong)
on_top('Rocker Board Side Tilt', 'ca ab.8 ti.7 ad.6 co.6 q.4', 3.0, 'rocker-board', .098, ROCK, .235, lambda p: dict(hip=(.050 * sin(p - .06), 0, 0), pside=-3 * sin(p), side=6 * sin(p)), [M('body', 'Whole body leans over', 'torso', 'front', each(lambda k, x: k.update(side=-2.2 * num(k['side'])))), STIFFL, LOOKF], (.25, .16, 1))
on_top('Wobble Board Circles', 'ca ti.9 ab.6 co.6 q.4', 3.2, 'wobble-board', .097, CIRC, .095, lambda p: dict(hip=(.026 * sin(p - .05), 0, .026 * cos(p - .05)), lean=-3 * cos(p), side=3 * sin(p)), [M('hips', 'Hips circle instead of the ankles', 'hips', 'front', each(lambda k, x: k.update(hip=tuple(3.2 * num(k['hip']))))), STIFFL, LOOKF], (.6, .2, 1))
# --- on one leg
FREEL = dict(hfL=26, kbL=52, haL=5, apL=10); ARMS1 = dict(u=(.62, -.8, .15), el=(.2, -1, -.2), eb=26, tw=88)
def cushion(g): c = g.sole('R', 0); g.box([c[0], .030, c[2] + .01], [.42, .060, .40], 0x6FA8C9, .025)
def one_leg(name, m, keys, sec, times, base={}, **kw): ex(name, m, keys, sec, times, {**OB, 'drop': .012, **FREEL, **ARMS1, **base}, **{**GL, 'rig': 'palm', 'camera': (.6, .16, 1), 'root': 'bal', **kw})
HIPD = M('hip', 'Hip drops on one side', 'hips', 'front', add(1, 1, pside=12, side=-9)); STIFF1 = M('stiff', 'Knee is locked', 'knees', 'side', each(lambda k, x: k.update(drop=.001)))
one_leg('Single-Leg Stand on Cushion', 'ca ti.8 ab.8 g.6 co.5', [dict(side=1.5, pside=-1), dict(side=-1.6, pside=1.6, hfL=30)], 3.4, [0, .5], dict(fyR=.052, drop=.012 - .052 / 1.82), flow=True, gear=cushion, wrong=[HIPD, LOOKF, STIFF1])
ex('Tandem Stand', 'ca ab.7 ti.7 co.6 ad.5', [dict(side=1.4, pside=-.8, hip=(.004, 0, 0)), dict(side=-1.4, pside=1.0, hip=(-.004, 0, 0))], 4.0, [0, .5], dict(fw=.004, fo=1, fzR=.140, fzL=-.150, kn=(.06, 0, 1), drop=.010, u=(.28, -1, .05), el=(.3, 0, -1), eb=12, tw=88), flow=True, root='bal', rig='palm', gear=lambda g: g.box([0, .001, 0], [.05, .002, 1.5], 0xE0813C, .0005), camera=(.7, .16, 1), wrong=[LOOKF, M('apart', 'Feet are not in line', 'feet', 'front', add(1, 1, fw=.055))])
# the free foot points to places round a clock
def clock():
    out = []
    for j, a in enumerate((0, 45, 90, 135, 180)): r = np.radians(a); x, z = -np.sin(r) * .52, np.cos(r) * .52; out += [dict(upL=0, fwL=(-x + .04) / 1.82, fzL=z, fpL=0 if a < 30 else 24 if a > 120 else 10, drop=.085, lean=14 + 8 * np.cos(np.radians(180 - a)), pside=-4 * np.sin(r)), dict(upL=0, fwL=.055, fzL=.0, fyL=.05, drop=.022, lean=4)]
    return out
ex('Clock Reach', 'g ab.9 q.8 ca.6 ad.5 co.5', clock(), 9.0, None, {**OB, 'fwR': .020, 'fo': 2, 'h': (.02, -.46, .02), 'hR': (.10, -.40, .06), 'hL': (.10, -.40, .06), 'th': (0, 0, 1), 'el': (1, -.2, -.6)}, flow=True, root='high', leg='mix', legR='plant', lf='w', arm='ik', soft=True, stand='R', rig='palm', gear=lambda g: [g.fix(0, .09, .09, 0xE0813C, V(g.at('ankleR')[0] - .52 * np.sin(np.radians(a)) * 1.02 - .02, 0, .52 * np.cos(np.radians(a)) + .06), V(g.at('ankleR')[0] - .52 * np.sin(np.radians(a)) * 1.02 - .02, .003, .52 * np.cos(np.radians(a)) + .06)) for a in (0, 45, 90, 135, 180)], camera=(-.35, .3, 1), wrong=[KNEEIN, M('weight', 'Weight goes onto the free foot', 'hips', 'front', each(lambda k, x: k.update(hip=(.6 * -1.82 * num(k.get('fwL', .05)) + .06, 0, .55 * num(k.get('fzL', 0)))))), FOLDED])
