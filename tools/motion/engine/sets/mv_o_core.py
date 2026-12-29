"""More for the trunk: crunches, planks, hanging raises, and holding still against a pull from the side. Written for Movepedia."""
import lib
import numpy as np
from lib import *
from extra import *
from gear import BAND, BLUE, DARK, FRAME, PAD, RUBBER, STEEL, STRAP, WOOD
from mistakes import M as MK, TEMPO, add, arch, each, half, num, slouch, swing
from sets.a_squat import UP_
from sets.e_glutes import FK1, STANDR
from sets.g_push import bench_x, plank
from sets.i_raise import SW, mined
from sets.k_rows import KN, KNEEL, ptower
from sets.l_pulls import rack as pull_rack
from sets.m_core import BUG, CO, FEET, FORE, L_, LEGF, ONE_HOLD, OUT, OVER, P, PF, ROPEHEAD, SH, SIDEARM, SP, TILT, UPARM, UPT, captain, decl, ep, eplank, floor, fore, hang, matf, side_band, side_cable, sidep, twist_
from sets.mv_a_yoga import NECK, ROUND, SHRUG, SIDECAM
from sets.mv_b_pilates import SID, SI
from sets.mv_d_gymnastics import LS
from sets.mv_f_wanted import HP, MATP, SAGP, TAPS, TWISTP, UPH
from sets.q_mobility import HK, HKM, SLOW

CRW, KEYS_CR = faults('Crunches'), [dict(bend=0), dict(bend=40, lean=-86, nod=12)]
LOWB = MK('arch', 'Lower back lifts off the floor', 'back', 'side', add(1, .5, bend=-18, lean=4, nod=10)); CHINN = NECK(26, 'Chin is pulled to the chest')
PULLH = MK('pull', 'Pulling with the hands', 'neck', 'side', add(1, .2, nod=30)); ONLYARMS = MK('arms', 'Only the arms move', 'torso', 'home', each(lambda k, x: k.update(twist=.2 * num(k['twist']))))
def two(k, s): return {n + s: v for n, v in k.items()}
# --- crunches and sit-ups on the back
floor('Long-Arm Crunch', 'co ob.3', KEYS_CR, 2.8, REP, {**FEET, **OVER}, wrong=[MK('swing', 'Swinging the arms', 'arms', 'side', add(1, 0, u=(0, -.6, 1))), LOWB, TEMPO])
floor('Weighted Crunch', 'co ob.3', KEYS_CR, 2.8, REP, {**FEET, 'h': (-.130, -.12, .20), 'th': (.1, 1, .15), 'el': (.6, -1, -.1)}, prop='goblet-dumbbell', arm='ik', wrong=[CHINN, LOWB, TEMPO])
floor('Cross-Body Crunch', 'co ob.9 hf.4', alt(dict(bend=0), dict(lean=-85, bend=32, twist=24, hfL=176, kbL=112, apL=16, nod=12)), 4.4, ALT, {'hf': 138, 'kb': 106, 'ap': 30, 'ha': 2, **HEAD}, above=.003, wrong=[PULLH, ONLYARMS, TEMPO], **LEGF)
BFLY = dict(ft=(.075, -.034, .37), kn=(1, .16, .30), ap=20)
floor('Butterfly Sit-Up', CO, [dict(bend=0, **{**OVER, 'u': (.10, 1, -.04)}), dict(bend=36, lean=-66, nod=12, u=(.06, .35, 1), ft=(.075, .010, .37)), dict(bend=30, lean=22, nod=8, u=(.02, -.60, 1), ft=(.075, .004, .37))], 3.2, UPT, {**BFLY, 'el': (1, -.2, 0), 'eb': 8, 'tw': 90}, leg='follow', above=.003, on=('pelvis', 'thigh', 'chest', 'shin', 'foot'), camera=(.75, .26, .9), gear=matf(-1.22, .60), wrong=[MK('knees', 'Knees close to help', 'knees', 'home', add(1, 0, kn=(-.8, .7, 0))), LOWB, TEMPO])
UP1 = dict(hfL=147, lean=-52, bend=32, nod=6, u=(.04, .10, 1), el=(1, -.3, 0), eb=6, tw=120); KNB = MK('knees', 'Knees bend', 'knees', 'side', add(1, .5, kb=34))
floor('Single-Leg V-Up', CO + ' hf.6', alt(dict(**OVER), UP1), 4.4, ALT, dict(hf=93, kb=5, ha=1, ap=26), wrong=[KNB, half('Trunk stays on the floor', 'torso', .5, 'side', only=('lean', 'bend')), TEMPO], **LEGF)
floor('Tuck-Up', CO + ' hf.7', [dict(hf=103, kb=4, lean=-88, bend=16, **OVER), dict(hf=152, kb=128, lean=-42, bend=26, nod=4, u=(.20, -.62, .9), el=(1, -.2, 0), eb=16, tw=90)], 2.6, REP, dict(ha=1, ap=26), above=.003, wrong=[LOWB, half('Trunk stays on the floor', 'torso', .5, 'side', only=('lean', 'bend')), TEMPO], **LEGF)
SVU = {**SI, 'hf': 10, 'shL': (-.045, 0, 0), 'uL': (.10, .05, 1), 'elL': (1, 0, .1), 'ebL': 14, 'twL': 175, **two(HEAD, 'R')}
ex('Side V-Up', 'ob co.7 ab.5 hf.3', [dict(side=0, haL=4, haR=-11), dict(side=-30, haR=23, haL=-30, tilt=-6)], 2.8, REP, SVU, wrong=[MK('roll', 'Chest rolls forward', 'torso', 'home', add(1, .3, twist=26)), half('Legs barely lift', 'hips', .4, 'home'), TEMPO], **SID)
def legs_on(h=.46, z=-.02):
    """A bench across, under the calves."""
    def g_(g): matf(-1.5, .25)(g); c = (g.limb('L', .5, -.06) + g.limb('R', .5, -.06)) / 2; y = min(g.skin(('shinL', 'shinR'))[:, 1]) + .004; g.slab([0, y, c[2] + z], UP_, (.95, .36, .09)); [(g.beam([s * .34, 0, c[2] + z], [s * .34, y - .08, c[2] + z], .05), g.box([s * .34, .02, c[2] + z], [.05, .04, .42])) for s in (-1, 1)]
    return g_
floor('Crunch with Feet on a Bench', 'co ob.3', KEYS_CR, 2.8, REP, {'hf': 178, 'kb': 90, 'ha': 3, 'ap': 8, **HEAD}, gear=legs_on(z=.03), wrong=CRW, **LEGF)
floor('Single-Arm Overhead Sit-Up', CO + ' fd.4 tr.3', [dict(bend=0, uL=(.02, -.02, 1)), dict(bend=34, lean=-74, nod=4, uL=(.02, .30, 1)), dict(bend=14, lean=-16, nod=2, uL=(.03, 1, .18))], 3.6, UPT, {**FEET, 'elL': (1, -.1, .1), 'ebL': 6, 'twL': 90, 'uR': (.24, -1, .02), 'elR': (1, 0, -.2), 'ebR': 8, 'twR': 176}, prop='dumbbell', held='L', above=.003, wrong=[MK('drop', 'Arm falls forward', 'arms', 'side', add(1, 0, 'L', u=(0, -.8, .6))), LOWB, TEMPO])
# --- declined and flat benches
decl('Decline Oblique Crunch', alt(dict(bend=2), dict(bend=36, lean=-102, twist=26, nod=12)), 4.4, ALT, HEAD, 'ob co.9', wrong=[PULLH, ONLYARMS, TEMPO])
def slope_down(g):
    """A bench that slopes down to the head, for somebody who sits up on it from the first moment."""
    n = V(0, np.cos(np.radians(18)), -np.sin(np.radians(18))); c = g.pad(('pelvis',), n, (.30, 1.02, .08), slide=-.36); t = V(0, -np.sin(np.radians(18)), -np.cos(np.radians(18))); f = c - t * .36; b = c + t * .36; r = (g.at('ankleL') + g.at('ankleR')) / 2 + V(0, .09, .06)
    g.beam(c - n * .11 - t * .42, c - n * .11 + t * .42, .06); [(g.beam([0, .03, q[2]], [0, q[1] - .10, q[2]], .06), g.box([0, .025, q[2]], [.5, .05, .06])) for q in (f, b)]; g.beam([0, .03, f[2]], [0, .03, b[2]], .05); g.tube([-.20, r[1], r[2]], [.20, r[1], r[2]], .045, PAD); g.beam([0, f[1] - .10, f[2]], [0, r[1], r[2] + .03], .045)
DRT = {**lying(-18), 'lean': -50, 'bend': 20, 'nod': 8, 'h': (-.130, -.20, .36), 'th': (.1, 1, .15), 'el': (.7, -1, -.1)}
ex('Decline Russian Twist', 'ob co.9 hf.4', [dict(twist=36, look=-14), dict(twist=-36, look=14)], 3.2, [(0, 0), (.06, 0), (.46, 1), (.56, 1), (.96, 0), (1, 0)], DRT, root='fix', af='c', arm='ik', prop='goblet-dumbbell', leg='fk', lf='w', gear=slope_down, camera=(.9, .26, .9), wrong=[ONLYARMS, slouch(20), TEMPO])
def head_high(g):
    """A sloping bench with the head at the upper end, and the rollers it is held by."""
    n = V(0, np.cos(np.radians(20)), np.sin(np.radians(20))); t = V(0, np.sin(np.radians(20)), -np.cos(np.radians(20))); c = g.pad(('chest',), n, (.30, 1.16, .08), slide=.22); h = g.mid(0); f, b = c - t * .42, c + t * .42
    g.tube(h - V(.24, 0, 0), h + V(.24, 0, 0), .016, RUBBER); g.beam(b - n * .10, h, .05); g.beam(c - n * .11 - t * .50, c - n * .11 + t * .50, .06); [(g.beam([0, .03, q[2]], [0, q[1] - .10, q[2]], .06), g.box([0, .025, q[2]], [.5, .05, .06])) for q in (f, b)]; g.beam([0, .03, f[2]], [0, .03, b[2]], .05)
ex('Decline Reverse Crunch', 'co hf.4 ob.3', [dict(lean=-70, hf=166, kb=96), dict(lean=-106, bend=34, hf=208, kb=112)], 3.2, REP, {'pin': (0, .60, -.60), 'ha': 2, 'ap': 10, 'nod': 4, 'u': (.16, 1, .22), 'el': (1, -.2, .6), 'eb': 50, 'tw': 175}, root='pin', at='back', af='c', leg='fk', lf='w', rig='grip', gear=head_high, camera=(1, .22, .5), wrong=[swing(-14, 0, 'Legs swing to help'), half('Hips stay on the bench', 'hips', .4, 'side'), TEMPO])
FBL = {**lying(0), 'h': (.163, .338, -1.10), 'th': (0, 0, 1), 'el': (1, .4, .2), 'kb': 5, 'ha': 1, 'ap': 20}; HB = dict(root='fix', arm='ik', hand='w', leg='fk', lf='w', rig='grip', gear=lambda g: g.flat_bench(1.22, -.20), camera=(1, .22, .5))
ex('Flat Bench Leg Raise', 'co hf.9', [dict(hf=88), dict(hf=172)], 3.4, LOWER, {**FBL, 'ha': -1.5}, wrong=[MK('arch', 'Lower back lifts off the bench', 'back', 'side', add(0, 1, bend=-16, lean=4)), KNB, TEMPO], **HB)
ex('Flat Bench Knee Tuck', 'co hf.8', [dict(hf=92, kb=6), dict(hf=196, kb=124)], 3.0, REP, FBL, wrong=[MK('arch', 'Lower back lifts off the bench', 'back', 'side', add(0, 1, bend=-16, lean=4)), half('Knees stop too early', 'knees', .5, 'side'), TEMPO], **HB)
# --- twists that sit
RTW = [ONLYARMS, slouch(20), TEMPO]
twist_('Kettlebell Russian Twist', 'goblet-kettlebell'); lib.ALL[-1]['wrong'] = RTW; lib.ALL[-1]['spec']['base']['h'] = (-.130, -.12, .37)
twist_('Medicine Ball Russian Twist', 'medball'); lib.ALL[-1]['wrong'] = RTW; lib.ALL[-1]['spec']['base'].update(h=(-.045, -.20, .40), th=(0, 1, .25))
def cable_side_low(g): matf(-.9, .7)(g); side_cable(.62, 1.35)(g)
twist_('Cable Russian Twist', None); lib.ALL[-1].update(wrong=RTW, gear=cable_side_low, rig='grip'); lib.ALL[-1]['spec']['base'].update(h=(-.185, -.12, .48), th=(0, 1, .15)); lib.ALL[-1]['spec']['modes'].update(shaft=ONE_HOLD)
def seat_only(g): bench_x(g.pad(('pelvis', 'thigh'), UP_, (.01, .01, .01))[1] / g.S, g.at('hips')[2] + .04, .95)(g)
STICKB = dict(arm='bar', barf='back', across='c', af='c', rig='grip', prop='stick', ghost=True, gear=turned('stick')); STB = {**back_bar(gw=.33), 'el': (.4, -1, -.5)}
TWH = [MK('hips', 'Hips turn as well', 'hips', 'home', each(lambda k, x: k.update(pturn=.6 * num(k['twist'])))), TEMPO]
ex('Standing Broomstick Twist', 'ob co.5', [dict(twist=38, look=-10), dict(twist=-38, look=10)], 3.0, [0, .5], {**STB, 'fw': .11, 'fo': 12, 'drop': .015}, flow=True, root='bal', camera=(.5, .22, 1), wrong=TWH, **STICKB)
ex('Seated Barbell Twist', 'ob co.6 lb.3', [dict(twist=32, look=-8), dict(twist=-32, look=8)], 3.6, [0, .5], {**back_bar(gw=.24), 'hip': (0, .55, -.30), 'fw': .13, 'fo': 14, 'fz': .10, 'kn': (.3, .4, 1), 'lean': 2}, flow=True, root='fix', arm='bar', barf='back', across='c', af='c', rig='grip', prop='bar-empty', ghost=True, gear=lambda g: (seat_only(g), turned()(g)), camera=(.5, .22, 1), wrong=[slouch(20), MK('far', 'Turning too far', 'torso', 'home', each(lambda k, x: k.update(twist=1.4 * num(k['twist'])))), TEMPO])
ex('Barbell Side Bend', 'ob co.5 lb.4', alt(dict(), dict(side=20, pside=2)), 4.6, ALT, {**back_bar(gw=.24), 'fw': .11, 'fo': 10, 'drop': .010, 'lean': 2}, root='balx', arm='bar', barf='back', across='c', af='c', rig='grip', prop='bar-empty', ghost=True, gear=turned(), camera=(.1, .2, 1), wrong=[MK('lean', 'Bending forward as well', 'torso', 'side', add(1, 0, lean=16, bend=12)), MK('hips', 'Hips push out to the side', 'hips', 'front', add(1, 0, pside=10)), TEMPO])
# --- cables: pulling the ribs down
ROPED = lambda g, p: g.cable(p, g.rope(p, .37)); HIPB = MK('hips', 'Hips sit back to pull', 'hips', 'side', add(1, 0, lean=18, bend=-24))
ex('Standing Cable Crunch', 'co ob.3', [dict(lean=6, bend=2, nod=2), dict(lean=16, bend=54, nod=14, hip=(0, 0, -.05))], 3.0, REP, {'fw': .09, 'fo': 8, 'drop': .035, **ROPEHEAD}, root='bal', af='c', rig='grip', exact=True, gear=ptower(2.12, ROPED, .85), camera=(1, .24, .6), wrong=[HIPB, MK('arms', 'Arms pull instead', 'arms', 'side', add(1, 0, u=(0, -.7, 0))), TEMPO])
def seat_back_tower(g): seat_only(g); z = g.at('hips')[2]; p = g.tower(z - .62, 2.0, height=2.15); g.cable(p, g.rope(p, .36))      # the rope comes from behind, on both sides of the head
ex('Seated Cable Crunch', 'co ob.3', [dict(lean=0, bend=2), dict(lean=8, bend=52, nod=14)], 3.0, REP, {**SITTING, 'u': (.80, -.30, .80), 'el': (.5, -1, .3), 'eb': 138, 'tw': 96}, root='fix', af='c', rig='grip', gear=seat_back_tower, camera=(1, .24, .7), wrong=[HIPB, TEMPO])
vary('Kneeling Cable Crunch', 'Band Kneeling Crunch', gear=lambda g: (g.mat(-.6, .45), (lambda z: (g.beam([-.5, 2.12 * g.S, z], [.5, 2.12 * g.S, z], .06), [g.beam([s * .5, 0, z], [s * .5, 2.15 * g.S, z], .06) for s in (-1, 1)], [g.box([s * .5, .02, z], [.08, .04, .8]) for s in (-1, 1)], [(g.stretch(V(s * .03, 2.10 * g.S, z), lambda i, k=k: g.grip(k, i), .024), g.handle(k, .045, BAND)) for s, k in SIDES]))(g.mid(0)[2] + .42)))
vary('Kneeling Cable Crunch', 'Cable Oblique Crunch', 'ob co.9', keys=[dict(lean=8, bend=4), dict(lean=26, bend=46, twist=30, nod=14)], wrong=[HIPB, ONLYARMS, TEMPO])
def cable_feet(g): g.mat(-1.5, 1.0); p = g.tower(1.55, .16, back=1, height=2.0); c = [g.cuff(k) for k in 'LR']; m = lambda i: (c[0](i) + c[1](i)) / 2 + V(0, .0, .10); [g.stretch(m, q, .02, STRAP) for q in c]; g.cable(p, m)
floor('Cable Reverse Crunch', 'co hf.6 ob.3', [dict(hf=168, kb=92), dict(hf=212, kb=112, lean=-126, bend=36)], 3.2, REP, {'ha': 2, 'ap': 4, **SIDEARM, 'pin': (0, .042, -.95)}, root='pin', at='back', axes=(0, 1, 1), gear=cable_feet, wrong=[swing(-14, 0, 'Legs swing to help'), LOWB, TEMPO], **LEGF)
# --- the ball
def ball_low(g): z = g.at('waist')[2] * .35 + g.at('hips')[2] * .65; top = g.skin(('pelvis', 'chest')); y = top[abs(top[:, 2] - z) < .06][:, 1].min() + .012; g.fix(2, y * 1.04, y * 1.04, BLUE, V(0, 0, z), V(0, y, z))
ex('Stability Ball Crunch', 'co ob.3', [dict(lean=-84, bend=-14, nod=2), dict(lean=-80, bend=30, nod=12)], 3.2, REP, {'hip': (0, .60, -.30), 'fw': .12, 'fo': 10, 'fz': .16, 'kn': (.2, 1, .6), **HEAD}, root='fix', af='c', rig='palm', gear=ball_low, camera=(1, .24, .5), wrong=[PULLH, MK('hips', 'Hips drop', 'hips', 'side', add(1, 0, hip=(0, -.07, .03))), TEMPO])
def ball_hands_knee(g): t = g.skin(('chest', 'pelvis'))[:, 1].max(); z = g.at('hipL')[2] - .285 * g.S; g.mat(-1.5, .9); g.fix(2, .46 * g.S, .46 * g.S, BLUE, V(0, t + .008, z), V(0, t + .008 + .46 * g.S, z))
BUGB = {**BUG, 'u': (-.03, -.06, 1)}
floor('Stability Ball Dead Bug', 'co hf.5 fd.3', alt(BUGB, {**BUGB, **OUT}), 5.6, ALT, {'ha': 2, 'ap': 12, 'tw': 92}, gear=ball_hands_knee, wrong=[LOWB, CHINN, TEMPO], **LEGF)
def passed(g):
    """The ball goes from the hands to the feet and back."""
    g.mat(-1.6, 1.1); R = .24 * g.S; h = lambda i: g.mid(i) + unit(g.mid(i) - (g.at('shoulderL', i) + g.at('shoulderR', i)) / 2) * np.sqrt(max(.001, (R + .055) ** 2 - np.linalg.norm(g.grip('L', i) - g.grip('R', i)) ** 2 / 4)); f = lambda i: (g.at('ankleL', i) + g.at('ankleR', i)) / 2 + unit((g.at('ankleL', i) + g.at('ankleR', i)) / 2 - g.at('hips', i)) * .02
    def c(i): t = i / (g.n - 1); s = float(np.clip((t - .235) / .03, 0, 1) if t < .5 else 1 - np.clip((t - .735) / .03, 0, 1)); return h(i) * (1 - s) + f(i) * s
    g.move(2, 2 * R, 2 * R, BLUE, lambda i: c(i) - V(0, R, 0), lambda i: c(i) + V(0, R, 0))
MEET = dict(lean=-66, bend=34, hf=152, ha=13, nod=4, u=(.21, .22, 1)); LOWP_ = dict(lean=-89, bend=10, hf=106, ha=3, nod=6, u=(.22, 1, .20)); LOWH_ = dict(LOWP_, ha=13)
floor('Stability Ball Pass', CO + ' hf.8 ad.5 fd.4', [LOWP_, MEET, LOWH_, MEET], 6.0, [(0, 0), (.02, 0), (.22, 1), (.28, 1), (.48, 2), (.52, 2), (.72, 3), (.78, 3), (.98, 0), (1, 0)], {'kb': 6, 'ap': 12, 'el': (1, 0, .1), 'eb': 10, 'tw': 90}, gear=passed, wrong=[LOWB, KNB, TEMPO], **LEGF)
HB_ = .555
def epb(th, x=0., **m):
    """A plank with the forearms on a ball. x: how far the elbows are to the side."""
    a = np.degrees(np.arcsin((.042 + .235 * np.cos(np.radians(th)) - .205 + HB_) / L_)); f = fore(th); return dict(lean=90 - a, ap=a - 24, uL=(-x, *f['u'][1:]), uR=(x, *f['u'][1:]), el=f['el'], eb=f['eb'], **m)
def ball_under(roll=.5):
    def g_(g):
        q = lambda i: (g.at('elbowL', i) + g.at('elbowR', i) + g.at('wristL', i) + g.at('wristR', i)) / 4; d = HB_ * g.S; matf(-1.9, .55)(g); c = lambda i: V(q(0)[0], 0, q(0)[2]) + (q(i) - q(0)) * V(1, 0, 1) * roll; g.move(2, d, d, BLUE, lambda i: c(i), lambda i: c(i) + V(0, d - .004, 0))
    return g_
BPL = {'kb': 3, 'ha': 7, 'nod': -8, 'tw': 180}; ZB = -1.405
def onball(name, m, keys, sec, times, **kw): ex(name, m, keys, sec, times, {**BPL, 'pin': (0, 0, ZB)}, **{'root': 'pin', 'at': 'tips', 'leg': 'fk', 'gear': ball_under(), 'camera': (1, .22, .4), 'wrong': [SAGP, MK('pike', 'Hips stick up', 'hips', 'side', add(1, 1, lean=14, hf=26))], **kw})
onball('Stability Ball Plank', 'co ob.5 fd.4 g.4', [epb(2), epb(3, bend=1)], 4.0, HOLD)
onball('Stir the Pot', 'co ob.8 fd.6 g.4', [epb(20), epb(3, .55), epb(-16), epb(3, -.55)], 2.8, [0, .25, .5, .75], flow=True, gear=ball_under(.8), camera=(.9, .3, .5))
KNP = {'pin': (0, .056, 0), 'hf': 0, 'ha': 2, 'ap': 66, 'nod': -4, 'th': (0, 1, .5), 'el': (.5, -1, .1)}
def ball_roll(g): d = .55 * g.S; g.mat(-.65, .35); z = lambda i: .62 + (g.mid(i)[2] - g.mid(0)[2]) * .60; g.move(2, d, d, BLUE, lambda i: V(0, 0, z(i)), lambda i: V(0, d, z(i)))
ex('Stability Ball Rollout', 'co la.6 fd.4 tr.3', [dict(lean=14, kb=78, h=(.10, .585, .56)), dict(lean=52, kb=40, h=(.09, .585, 1.20))], 3.8, REP, KNP, root='pin', at='knees', leg='fk', arm='ik', hand='w', soft=True, rig='palm', gear=ball_roll, camera=SIDECAM, wrong=[arch(-22, .2), MK('hips', 'Hips stay behind', 'hips', 'side', add(1, 0, hf=30, kb=30)), TEMPO])
def shins(way):
    """The ball rolls under the shins without slipping. way: [(ankle, ball)], how far forward each of them is, in metres."""
    A, B = np.array(way).T
    def g_(g):
        d = .55 * g.S; z = lambda i: np.interp((g.at('ankleL', i)[2] + g.at('ankleR', i)[2]) / 2 / g.S, A, B) * g.S; g.move(2, d, d, BLUE, lambda i: V(0, 0, z(i)), lambda i: V(0, d, z(i))); matf(-1.75, .35)(g)
    return g_
THERE = [0, .05, .17, .235, .30, .42, .49, .62, .685, .75]; back_ = lambda a, b, c, d, e: [a, a, b, c, d, e, e, d, c, b]      # there and back through three places on the way
def rolling(name, parent, way, poses): vary(parent, name, keys=[dict(pin=(0, .545, 0), nod=-10, ap=50, kb=4, **k) if 'kb' not in k else dict(pin=(0, .545, 0), nod=-10, ap=50, **k) for k in back_(*poses)], times=THERE, flow=True, seconds=3.8, gear=shins(way))
rolling('Stability Ball Knee Tuck', 'Suspension Knee Tuck', ((-1.342, -1.222), (-1.185, -1.152), (-1.041, -1.082), (-.902, -1.012), (-.767, -.942)),
        (dict(lean=93.2, hf=2), dict(lean=121.8, hf=70, kb=52), dict(lean=127.6, hf=96, kb=78), dict(lean=127.4, hf=115, kb=101), dict(lean=121.2, hf=128, kb=124)))
rolling('Stability Ball Pike', 'Suspension Pike', ((-1.342, -1.142), (-1.266, -1.102), (-1.19, -1.062), (-1.115, -1.022), (-1.044, -.982)),
        (dict(lean=93.2, hf=2), dict(lean=122.5, hf=48), dict(lean=134.1, hf=65.4), dict(lean=144, hf=79.3), dict(lean=152.7, hf=90)))
# --- on all fours
QF = dict(root='fix', leg='fk', arm='flat', gear=matf(-1.0, .85), camera=(1, .25, .45)); Q0 = {k: v for k, v in QUAD.items() if k != 'pin'}; Q0['hip'] = (0, .490, 0); ROT = MK('rotate', 'Hips rotate', 'hips', 'home', add(1, 0, pturn=14))
ex('Bird Dog Crunch', 'co g.7 lb.6 ob.5 fd.4', [dict(uL=(.04, 1, .04), elL=(1, 0, .2), ebL=5, hfR=-2, kbR=5, apR=60), dict(uL=(-.30, -.40, .80), elL=(.2, -1, .4), ebL=104, hfR=126, kbR=146, haR=-6, apR=64, bend=24, lean=86, nod=14)], 3.6, REP, {**Q0, 'twL': 90}, **{**QF, 'arm': None, 'armL': 'fk', 'armR': 'flat', 'af': 'c', 'camera': (-1, .25, .55)}, wrong=[ROT, arch(-20, 0), TEMPO]); lib.ALL[-1]['spec']['modes'].pop('arm')
def row_bench(g): g.slab([0, .45 * g.S, .20], UP_, (.36, 1.10, .09)); [(g.beam([0, .03, z], [0, .45 * g.S - .06, z], .06), g.box([0, .025, z], [.5, .05, .06])) for z in (-.12, .52)]; g.beam([0, .10, -.12], [0, .10, .52], .045)
ex('Bird Dog Row', 'ub la.8 co.8 g.6 bi.5', [dict(uL=(.31, -.06, 1), ebL=8), dict(uL=(.31, -.98, .28), ebL=92)], 3.4, REP, {**Q0, 'hip': (0, .940, 0), 'h': (.10, .45, .50), 'ha': 0, 'hfR': -1, 'kbR': 4, 'apR': 10, 'elL': (.3, -1, -.3), 'twL': 90}, **{**QF, 'arm': None, 'armL': 'fk', 'armR': 'flat', 'af': 'c', 'gear': row_bench, 'prop': 'dumbbell', 'held': 'L', 'rig': 'grip', 'camera': (-1, .22, .5)}, wrong=[ROT, MK('twist', 'Trunk turns with the arm', 'torso', 'home', add(1, 0, twist=20, pturn=8)), TEMPO]); lib.ALL[-1]['spec']['modes'].pop('arm')
BEAR = {'lean': 87, 'hip': (0, .530, 0), 'fw': .085, 'fo': 0, 'fz': -.44, 'fp': 62, 'kn': (.05, -.3, 1), 'nod': -12, 'el': (.6, .1, -.8)}; BEARW = [MK('high', 'Hips stick up', 'hips', 'side', add(1, 1, hip=(0, .13, -.02), lean=10)), ROUND(26, up=0)]
ex('Bear Plank', 'co q.8 fd.6 hf.4', [dict(), dict(hip=(0, .536, 0), bend=2)], 4.0, HOLD, {**BEAR, 'h': (.185, 0, .50)}, root='fix', arm='flat', gear=matf(-.75, .85), camera=(1, .22, .5), wrong=BEARW)
BTAP = {**BEAR, 'h': (-.355, .02, .085), 'hw': (.17, 0, .50), 'fl': 1, 'th': (-.2, 1, .1), 'hy': 0, 'fw': .12}
ex('Bear Plank Shoulder Tap', 'co ob.7 q.6 fd.6', [dict(), {**UPH('L'), 'twist': -2}, dict(**TAPS('L'), twist=-4, pturn=-2), {**UPH('L'), 'twist': -2}, dict(), {**UPH('R'), 'twist': 2}, dict(**TAPS('R'), twist=4, pturn=2), {**UPH('R'), 'twist': 2}], 4.2, [0, .10, .24, .38, .50, .60, .74, .88], BTAP, flow=True, root='fix', arm='mix', palm=True, af='c', rig='palm-flat', gear=matf(-.75, .85), camera=(.8, .24, .7), wrong=[ROT, BEARW[0], TEMPO])
# --- planks that move
EP0 = ep(0); ZP = -L_ * float(np.cos(np.radians(90 - EP0['lean'])))
EPF = {'fw': .055, 'fo': 0, 'fz': -1.335, 'fp': 62, 'kn': (0, -1, .1)}
eplank('Plank Hip Dips', 'ob co.9 fd.4 g.3', alt({**EP0, **EPF}, {**EP0, **EPF, 'pturn': 30, 'twist': -28, 'side': 5}), 3.6, ALT, leg='plant', wrong=[SAGP, MK('roll', 'Shoulders turn as well', 'shoulders', 'home', each(lambda k, x: k.update(twist=.35 * num(k['twist']))))])
REACH_ = two(dict(u=(.05, .12, 1), el=(1, -.2, 0), eb=5, tw=175), 'L')
eplank('Plank with Arm Reach', 'co ob.7 fd.7 g.4', alt(EP0, {**EP0, **REACH_, 'twist': 1}), 5.0, ALT, wrong=[TWISTP, SAGP, TEMPO], at='tips', base={'pin': (0, 0, ZP), 'ha': 6})
KP = dict(**fore(0)); eplank('Knee Plank', 'co fd.4 g.3 q.2', [KP, {**KP, 'bend': 1}], base=dict(kb=76, ap=44), own=lambda S: dict(lean=75.6 - 32 * (1 - S)), gear=matf(-1.25, .45), wrong=[MK('sag', 'Hips drop', 'hips', 'side', add(1, 1, bend=-18, lean=7)), MK('pike', 'Hips stick up', 'hips', 'side', add(1, 1, lean=16, hf=30, kb=14))])
vary('Front Plank on Elbows', 'Weighted Plank', 'co g.5 fd.5 q.4', also=on_back(rise=0.))
yS = L_ * float(np.sin(np.radians(plank(0)[0]))) + .241; b_ = dict(hf=18, kb=5, ap=-14); mid_ = dict(hfL=52, kbL=76, hfR=52, kbR=76, apL=14, apR=14)
ex('Cross-Body Mountain Climber', 'ob co.9 hf.8 fd.5', [{**b_, 'hfL': 131, 'kbL': 143, 'haL': -30, 'apL': 26, 'hfR': 28, 'pturn': -14, 'twist': 12}, {**b_, **mid_}, {**b_, 'hfR': 131, 'kbR': 143, 'haR': -30, 'apR': 26, 'hfL': 28, 'pturn': 14, 'twist': -12}, {**b_, **mid_}], 1.8, None, {'h': (.19, 0, .02), 'el': (.6, .1, -.8), 'lean': 88, 'pin': (0, yS, 0), 'ha': 2, 'nod': -10}, flow=True, gear=matf(-1.6, .4), wrong=[MK('pike', 'Hips stick up', 'hips', 'side', add(1, 1, lean=16, hf=12)), TEMPO], **SH)
def sliders2(g):
    matf(-1.35, .65)(g); t = lambda k, i: (g.at('ankle' + k, i) + g.M[i][g.J.index('foot' + k)][:, :3] @ (V(0, .004, g.b.toe) - g.b.p['ankle' + k] * V(0, 1, 1)))[2] - .02
    for k in 'LR': g.move(1, .16, .20, RUBBER, lambda i, k=k: V(g.at('ankle' + k, i)[0], .014, t(k, i)), lambda i, k=k: V(g.at('ankle' + k, i)[0], .026, t(k, i)))
SLB = {'hip': (0, .585, -.20), 'lean': 83, 'h': (.19, 0, .30), 'fw': .060, 'fo': 0, 'fp': 62, 'kn': (.24, -.1, 1), 'el': (.6, .1, -.8), 'nod': -10}; SLM = dict(fzL=-.87, fzR=-.87)
ex('Slider Mountain Climber', 'co hf.8 fd.5 q.4', [dict(fzL=-.38, fzR=-.92, twist=-2), SLM, dict(fzR=-.38, fzL=-.92, twist=2), SLM], 2.4, None, SLB, flow=True, root='fix', arm='flat', lift=0, fast=True, gear=sliders2, camera=(1, .22, .45), wrong=[MK('pike', 'Hips stick up', 'hips', 'side', add(1, 1, hip=(0, .15, -.02), lean=12)), MK('sag', 'Hips drop', 'hips', 'side', add(1, 1, hip=(0, -.07, 0), bend=-12)), TEMPO])
W_ = .17
def side_walk():
    """Hand and foot of one side go out, the others follow, and the same way back. Everything in metres to the right of the picture."""
    f = 1 / 1.82; out = []
    for hL, hR, fL, fR, up in ((-W_, W_, -.09, .09, ''), (-W_, W_ + .12, -.09, .09 + .12, 'R'), (-W_, W_ + .24, -.09, .09 + .24, ''), (-W_ + .12, W_ + .24, -.09 + .12, .09 + .24, 'L'), (-W_ + .24, W_ + .24, -.09 + .24, .09 + .24, ''), (-W_ + .12, W_ + .24, -.09 + .12, .09 + .24, 'L'), (-W_, W_ + .24, -.09, .09 + .24, ''), (-W_, W_ + .12, -.09, .09 + .12, 'R')):
        x = (hL + hR + fL + fR) / 4; k = dict(hL=(-hL, 0, 1.352), hR=(hR, 0, 1.352), fwL=-fL * f, fwR=fR * f, hip=(x, .415, .857), twist=0)
        if up: k['h' + up] = (abs(k['h' + up][0]), .06, 1.352); k['fy' + up] = .045
        out.append(k)
    return out
ex('Lateral Plank Walk', 'co ob.7 fd.7 ab.5 tr.4', side_walk(), 4.0, None, {'lean': 78, 'fp': 62, 'fz': 0, 'fo': 0, 'kn': (.05, 0, 1), 'el': (.6, .1, -.8), 'nod': -10}, flow=True, root='fix', arm='flat', lift=0, fast=True, gear=lambda g: g.box([.12, .006, .75], [1.3, .012, 2.0], BLUE, .005), camera=(.8, .3, .9), wrong=[MK('sag', 'Hips drop', 'hips', 'side', add(1, 1, hip=(0, -.07, 0), bend=-12)), MK('pike', 'Hips stick up', 'hips', 'side', add(1, 1, hip=(0, .16, -.04), lean=14)), TEMPO])
def dragged(kind='dumbbell', y=.065):
    """Something on the floor beside one hand that the other hand reaches for under the body and pulls across."""
    def g_(g):
        MATP(g); n = g.n; a, b = int(.20 * n), int(.38 * n); c, d = int(.70 * n), int(.88 * n); P = lambda k, i: g.grip(k, i) * V(1, 0, 1)
        def at(i): return (P('R', d) if i < a else P('L', i) if i < b else P('L', b) if i < c else P('R', i) if i < d else P('R', d)) + V(0, y, 0)
        def of(i):      # the two hands put it down in the same place
            e = P('L', a) + V(0, y, 0) - at(0); return at(i) + e * (1. if i < a else 0.)
        if kind == 'dumbbell': g.carry('gym-held-dumbbell', lambda i: (np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0.]]), of(i)))
        else: g.carry('small-sandbag', lambda i: (yaw(90), of(i) * V(1, 0, 1) + V(0, .058, 0)))
    return g_
def _small_bag(m):
    r, L = .058, .17; prof = [(-L, 0), (-L + .004, r * .42), (-L + .02, r * .74), (-L + .05, r * .94), (-L + .10, r), (L - .10, r), (L - .05, r * .94), (L - .02, r * .74), (L - .004, r * .42), (L, 0)]; shapes.lathe(m, [0, 0, 0], [1, 0, 0], prof, CANVAS, 28); [shapes.torus(m, [x, 0, 0], [1, 0, 0], r + .0005, .005, STRAP, 28, 6) for x in (-.09, .09)]
    shapes.beam(m, [-.060, .072, 0], [.060, .072, 0], .010, .028, STRAP); [shapes.beam(m, [x, .054, 0], [x, .074, 0], .028, .010, STRAP) for x in (-.060, .060)]
lib.HELD['small-sandbag'] = lambda: shapes.make(_small_bag)
def pull_under(k, s, y, z):
    """k: the hand that pulls. Places from its shoulder. z: how far behind the shoulders the load passes, so the arm goes behind the one that stands on the floor."""
    off = {f'fl{k}': 0, f'th{k}': (0, .1, 1)}; o = 'shR' if k == 'L' else 'shL'      # the other shoulder rises with the turn: it goes forward, so that its hand stays on the floor
    return [{**off, f'h{k}': (-.20, -.38, z / 2), 'twist': 12 * s, o: (0, 0, .012)}, {**off, f'h{k}': (-.40, y - .47, z), 'twist': 24 * s, 'pturn': 2 * s, o: (0, 0, .035)}, {**off, f'h{k}': (.13, y - .55, z), 'twist': -4 * s}, {**off, f'h{k}': (.05, -.46, .06), 'twist': 0}]
def bag_up(K, w):
    """With the hips down the shoulders are lower too: how much higher the hand that pulls has to be, step by step, to stay on the strap."""
    for s, j, y in (('L', 1, .063), ('L', 2, .092), ('L', 3, .057), ('L', 4, .06), ('R', 6, .09), ('R', 7, .118), ('R', 8, .058), ('R', 9, .059)): K[j].update({'h' + s: num(K[j]['h' + s]) + V(0, y, 0)})
PULLB = {**HP, 'ha': 11, 'h': (0, -.4, .1), 'hw': (.17, 0, 0), 'fl': 1, 'th': (0, .1, 1), 'hy': 0}
for n_, y_, k_, m_ in (('Plank Pull-Through', .065, 'dumbbell', 'co ob.9 fd.6 la.5 tr.4 g.4'), ('Sandbag Drag', .130, 'bag', 'co la.8 ob.8 fd.5 g.4')):
    k1, k2 = (pull_under(q, s_, y_, -.13 if k_ == 'dumbbell' else -.22) for q, s_ in (('L', 1), ('R', -1)))
    ex(n_, m_, [dict(), k1[0], k1[1], k1[2], k1[3], dict(), k2[0], k2[1], k2[2], k2[3]], 6.4, [0, .09, .20, .38, .445, .50, .59, .70, .88, .945], PULLB, flow=True, root='pin', at='tips', leg='fk', arm='mix', palm=True, rig='palm-flat', grasp={'L': (.20, .38), 'R': (.70, .88)}, gear=dragged(k_, y_), camera=(.7, .26, .8), wrong=[TWISTP, (*SAGP[:4], (*SAGP[4], bag_up)) if k_ == 'bag' else SAGP, TEMPO])
# --- on the side
SIDEW = faults('Elbow Side Plank')
sidep('Side Plank Hip Dips', 'ob co.9 g.4 ab.6', [dict(side=5.5, pside=TILT - 2), dict(side=-27, pside=83)], 2.8, REP, UPARM, wrong=[*SIDEW[:2], TEMPO])
sidep('Side Plank with Leg Raise', 'ab ob.9 g.7 co.7', [dict(haR=-7), dict(haR=34)], 3.2, REP, UPARM, wrong=[*SIDEW[:2], TEMPO])
def side_mat(g): g.box([-.05, .006, .10], [1.75, .012, .75], BLUE, .005)
ex('Kneeling Side Plank', 'ob co.8 g.4 ab.5', [dict(), dict(side=-1.5)], 4.0, HOLD, {**SP, **UPARM, 'haR': -10, 'pside': 64.8, 'kb': 90, 'hf': 0, 'ap': 72, 'pin': (.30, .074, 0)}, root='pin', at='kneeL', lays=FORE, leg='fk', camera=(.25, .22, 1), gear=side_mat, wrong=SIDEW)
# --- against a pull from the side
PFW = faults('Pallof Press') or [MK('rotate', 'Trunk turns towards the band', 'torso', 'home', add(1, 0, twist=18, pturn=6))]; PB = {'th': (0, 1, 0), 'el': (.8, -1, -.2)}; PC = (-.35, .24, 1); IK = dict(arm='ik', shaft=ONE_HOLD, rig='grip', camera=PC)
ex('Tall-Kneeling Pallof Press', 'ob co.9 g.5 fd.3', PF, 3.6, REP, {**KN, 'lean': 2, **PB}, gear=lambda g: (side_band(.82)(g), g.mat(-.70, .45)), wrong=PFW, **IK, **KNEEL)
ex('Half-Kneeling Pallof Press', 'ob co.9 g.5 fd.3', PF, 3.6, REP, {**HK, 'lean': 2, **PB}, root='fix', gear=lambda g: (side_band(.82)(g), HKM(g)), wrong=PFW, **IK)
vary('Pallof Press', 'Overhead Pallof Press', 'ob co.9 fd.6 tr.4', keys=[dict(h=(-.185, -.135, .20)), dict(h=(-.185, .56, .085), el=(1, -.4, .2), th=(0, .15, -1))], wrong=[MK('side', 'Trunk leans to the side', 'torso', 'front', add(1, .2, side=-10, pside=-4)), arch(-18, .3), TEMPO])
vary('Pallof Press', 'Pallof Press with Rotation', 'ob co.9 fd.4', keys=[PF[0], PF[1], dict(h=(-.185, -.06, .61), twist=-36, pturn=-6, look=-6), PF[1]], times=[0, .24, .50, .76], seconds=5.4, flow=True, af='c', base=dict(fw=.12), wrong=[MK('arms', 'Only the arms move', 'torso', 'home', each(lambda k, x: k.update(twist=.2 * num(k['twist'])))), TEMPO])
def walkout():
    """Two steps away from the post and back; the hands stay in front of the chest."""
    out = []; f = 1 / 1.82
    for x, a, b, up in ((0, -.13, .13, ''), (-.09, -.24, .13, 'L'), (-.17, -.36, .13, ''), (-.24, -.36, .02, 'R'), (-.30, -.42, -.10, ''), (-.38, -.55, -.10, 'L'), (-.46, -.67, -.17, ''), (-.53, -.67, -.28, 'R'), (-.54, -.67, -.41, '')):
        k = dict(hip=(x, 0, 0), fwL=-a * f, fwR=b * f); up and k.update({'fy' + up: .05}); out.append(k)
    return out
WALKO = walkout(); ex('Band Anti-Rotation Walkout', 'ob co.9 g.5 ab.4 fd.4', WALKO + WALKO[-2:0:-1], 6.4, None, {**SW, 'fo': 6, 'drop': .035, 'h': (-.185, -.05, .615), **PB}, flow=True, root='high', lift=0, arm='ik', shaft=ONE_HOLD, rig='grip', gear=side_band(1.22, 1.05), camera=PC, wrong=[MK('rotate', 'Trunk turns towards the band', 'torso', 'home', add(1, 1, twist=18, pturn=6)), TEMPO])
def band_head(g): g.mat(-1.5, .9); z = g.at('shoulderL')[2] - .95; g.beam([0, 0, z], [0, .9, z], .07); g.box([0, .02, z], [.5, .04, .4]); [(g.stretch(V(s * .02, .42, z), lambda i, k=k: g.grip(k, i), .024), g.handle(k, .045, BAND)) for s, k in SIDES]
floor('Band Dead Bug', 'co la.6 hf.5', alt(BUG, {**BUG, 'hfL': 101, 'kbL': 8}), 5.0, ALT, {'ha': 2, 'ap': 12, 'tw': 175}, gear=band_head, rig='grip', wrong=[LOWB, CHINN, TEMPO], **LEGF)
HKR = mirror(HK); CHB = {**{k: v for k, v in HKR.items() if k != 'lean'}, 'el': (.8, -.6, -.3)}; CHM = dict(arm='ik', hand='w', soft=True, far=.93, root='fix', rig='grip', camera=PC)
CHW = [MK('hips', 'Hips turn as well', 'hips', 'home', add(1, 0, pturn=-16)), ONLYARMS, TEMPO]
ex('Half-Kneeling Cable Chop', 'ob co.9 g.4 la.5', [dict(**P((.46, 1.46, .34), eye=1.0), twist=30, look=6), dict(**P((-.36, .62, .36), eye=1.0), twist=-30, look=-6, lean=8)], 3.2, REP, CHB, gear=lambda g: (side_cable(1.80)(g), HKM(g)), wrong=CHW, shaft=ONE_HOLD, **CHM)
ex('Half-Kneeling Cable Lift', 'ob co.9 g.4 fd.6', [dict(**P((.42, .56, .36), False, 1.0), twist=30, look=6, lean=8), dict(**P((-.40, 1.42, .32), False, 1.0), twist=-30, look=-6)], 3.2, REP, {**{k: v for k, v in HK.items() if k != 'lean'}, 'el': CHB['el']}, gear=lambda g: (side_cable(.22)(g), HKM(g)), wrong=CHW, shaft=('L', ONE_HOLD[1]), **CHM)
def push_pull(g):
    a = g.tower(1.30, 1.24 * g.S, x=-.30, back=1); g.cable(a, g.d_handle('L', a)); b = g.tower(-1.30, 1.24 * g.S, x=.30, back=-1); g.cable(b, g.d_handle('R', b))
ex('Cable Push-Pull', 'ch ub.9 ob.8 co.6 tr.5 bi.5', [dict(twist=-24, hL=(-.02, -.14, .58), hR=(.10, -.16, .14)), dict(twist=24, hL=(.10, -.20, .06), hR=(-.02, -.14, .58))], 3.4, REP, {'fw': .075, 'fo': 6, 'fzR': -.26, 'fzL': .24, 'fpR': 24, 'kn': (.1, 0, 1), 'drop': .05, 'lean': 4, 'thL': (0, 1, 0), 'thR': (-1, .3, 0), 'el': (.7, -.8, -.5)}, root='high', arm='ik', af='c', rig='grip', gear=push_pull, camera=(1, .24, .7), wrong=[MK('hips', 'Hips turn as well', 'hips', 'home', add(1, 0, pturn=16)), slouch(20), TEMPO])
# --- hanging
SWG = [swing(-14, 8, 'Body swings to help'), half('Legs barely lift', 'hips', .45, 'side'), TEMPO]
hang('Alternating Hanging Knee Raise', 'co hf.9 fa.3', {}); e = lib.ALL[-1]; e['spec'].update(keys=alt(dict(hf=-2, kb=8, bar=(.75, 0), lean=-1), dict(hfL=106, kbL=108, hfR=-2, kbR=8, bar=(.745, .03), lean=-4, bend=6)), times=ALT); e.update(seconds=4.4, wrong=SWG)
def held_feet(g): pull_rack(g); f = lambda i: (g.sole('L', i, -.03, .06) + g.sole('R', i, -.03, .06)) / 2; u = lambda i: g.M[i][g.J.index('footL')][:, :3] @ Y; [g.move(0, .115, .115, RUBBER, lambda i, s=s: f(i) + u(i) * s * .075, lambda i, s=s: f(i) + u(i) * s * .145) for s in (-1, 1)]; g.rod(lambda i: f(i) - u(i) * .08, lambda i: f(i) + u(i) * .08, .016)
vary('Hanging Knee Raises', 'Weighted Hanging Knee Raise', 'co hf.9 ad.4 fa.4', base=dict(ha=1, ap=14), gear=held_feet, wrong=SWG)
hang('Hanging L-Sit', 'co hf.9 q.5 la.4 fa.4', dict(hf=93, kb=3, bend=6, bar=(.745, .05), lean=-6)); e = lib.ALL[-1]; e['spec'].update(keys=[dict(hf=93, kb=3, bend=6, bar=(.745, .05), lean=-6), dict(hf=94, kb=3, bend=7, bar=(.744, .05), lean=-6)], times=HOLD); e.update(seconds=4.0, wrong=[KNB, MK('drop', 'Legs drop', 'hips', 'side', add(1, 0, hf=-24)), SHRUG])
WIPE = dict(lean=-58, bend=20, hf=104, kb=6, bar=(.55, .36)); hang('Hanging Windshield Wipers', 'ob co.95 hf.6 la.6 fa.5', {}); e = lib.ALL[-1]; e['spec'].update(keys=[{**WIPE, 'pturn': 0}, {**WIPE, 'pturn': 44, 'twist': -40}, {**WIPE, 'pturn': 0}, {**WIPE, 'pturn': -44, 'twist': 40}], times=[0, .25, .5, .75], flow=True); e.update(seconds=4.4, camera=(.55, .10, 1), wrong=[KNB, half('Legs barely go to the side', 'hips', .45, 'home'), TEMPO])
CCB = {'hip': (0, 1.12, 0), 'u': (.30, -1, .04), 'el': (.10, 0, -1), 'eb': 90, 'tw': 90, 'ha': 2, 'ap': 24, 'sh': (0, .035, 0)}; CC = dict(root='fix', leg='fk', rig='grip', gear=captain, camera=(.9, .16, .9))
ex("Captain's Chair Leg Raise", 'co hf.9 q.3', [dict(hf=-1, kb=6), dict(hf=94, kb=5, bend=9, lean=-3)], 3.2, REP, CCB, wrong=[KNB, MK('swing', 'Swinging the legs', 'hips', 'side', add(0, 1, hf=-22)), SHRUG], **CC)
ex("Captain's Chair Oblique Raise", 'ob co.9 hf.8', alt(dict(hf=-1, kb=8), dict(hf=86, kb=100, bend=10, lean=-3, pturn=26, twist=-24)), 4.8, ALT, {**CCB, 'u': (.42, -1, .04)}, wrong=[half('Knees stop too early', 'knees', .5), MK('swing', 'Swinging the legs', 'hips', 'side', add(0, 1, hf=-22)), SHRUG], **CC)
vary('Parallel Bar Support Hold', 'Ring Support Hold', 'tr co.7 ch.5 fd.5 la.4', base=dict(h=(.250, 1.20, 0)), gear=rings(2.75), wrong=[MK('bent', 'Elbows bend', 'elbows', 'home', add(1, 1, hip=(0, -.06, -.02))), SHRUG])
# --- on the hands and feet, face up
RPB = {'lean': -66, 'bend': -4, 'nod': 10, 'kb': 3, 'ha': 2, 'ap': 34, 'el': (.4, 0, -1), 'hy': 10}
def rp(t, **m):
    """Heels and hands on the floor, the hips at the height that t asks for: 0 on the floor, 1 in line."""
    y = .110 + t * .295; a = np.degrees(np.arcsin(np.clip((y - .05) / .90, -1, 1))); return dict(hip=(0, y, 0), hf=90 - a, ap=28 + 4 * t, **m)
RP0, RP1 = rp(0, lean=-18, bend=4, nod=0, h=(.20, 0, -.22)), rp(1, lean=-56, bend=-3, nod=-8, h=(.20, 0, -.43))
RPM = {**LS, 'gear': matf(-.85, 1.15), 'camera': SIDECAM}; SUNK = MK('shrug', 'Shoulders creep up to the ears', 'shoulders', 'home', add(1, .6, sh=(.006, .070, .008))); RPW = [MK('sag', 'Hips drop', 'hips', 'side', add(1, 0, hip=(0, -.10, 0), hf=6)), SUNK]
ex('Reverse Plank', 'g h.8 lb.7 rd.5 tr.5 co.4', [{**RP0, 'h': (.20, 0, -.43), 'lean': -30}, RP1], 5.4, SLOW, RPB, wrong=RPW, **RPM)
ex('Reverse Plank Leg Lift', 'g h.9 hf.6 tr.5 co.5', alt(RP1, {**RP1, 'hfL': 116, 'apL': 20}), 5.0, ALT, RPB, wrong=[MK('sag', 'Hips drop', 'hips', 'side', add(1, 1, hip=(0, -.08, 0), hf=5)), KNB, TEMPO], **RPM)
CRB = {'lean': -56, 'bend': 6, 'nod': 14, 'hip': (0, .365, .02), 'el': (.4, 0, -1), 'hy': 176, 'fl': 1, 'hw': (.24, 0, -.42), 'h': (-.10, -.16, .60), 'th': (0, 1, 0), 'ha': 5, 'hf': 109.8, 'kb': 89.6, 'ap': 20}
CRT = dict(hip=(0, .276, .02), hfR=177.6, kbR=40.9, apR=6, hfL=115.2, kbL=92.8, apL=22, flL=0, hL=(.05, 0, .60), elL=(1, -.6, 0), twist=28.3, side=-6.7, lean=-45.9, bend=18.6, look=8, nod=8)      # the hand reaches the foot
ex('Crab Toe Touch', 'co g.8 tr.7 fd.5 hf.6 ob.5', alt(dict(), CRT), 3.4, ALT, {**CRB, 'el': (1, 0, 0)}, root='fix', leg='fk', lf='w', arm='mix', palm=True, af='c', rig='palm-flat', gear=matf(-.8, .9), camera=(1, .24, .7), wrong=[MK('sag', 'Hips drop', 'hips', 'side', add(1, 1, hip=(0, -.10, 0))), SHRUG, TEMPO])
# --- on the back with a bar, and turning over
floor('Floor Wiper', 'ob co.95 hf.7 ch.4 tr.4', [dict(hf=172), dict(hf=165, haL=32, haR=-32), dict(hf=172), dict(hf=165, haL=-32, haR=32)], 5.0, [0, .25, .5, .75], {'kb': 5, 'ha': 0, 'ap': 14, 'u': (.12, .0, 1), 'el': (1, -.1, 0), 'eb': 5, 'tw': 90}, prop='bar', flow=True, camera=(.8, .30, .8), wrong=[KNB, LOWB, TEMPO], **LEGF)
PRX = {'lean': 90, 'nod': 0, 'hf': -90, 'kb': 3, 'ap': 60, 'ha': 3, 'u': (1, .06, .02), 'el': (0, .3, -1), 'eb': 6, 'tw': 170}
def scorp(s): return {f'hf{s}': -118, f'kb{s}': 84, f'ha{s}': -26, 'pturn': 46 if s == 'L' else -46, 'twist': -40 if s == 'L' else 40, 'look': 0}
ex('Scorpion Reach', 'ob hf.8 lb.6 g.6 ch.4', alt(dict(), scorp('L')), 6.0, ALT, PRX, root='rest', on=('pelvis', 'chest', 'thigh'), leg='fk', lf='w', rig='palm', above=.003, gear=lambda g: g.box([0, .006, -.15], [1.5, .012, 1.9], BLUE, .005), camera=(.55, .5, -.8), wrong=[MK('roll', 'Shoulders lift off the floor', 'shoulders', 'home', each(lambda k, x: k.update(twist=.45 * num(k['twist'])))), half('Hips barely open', 'hips', .45, 'home'), TEMPO])
# --- standing
def rail_side(g): p = g.grip('R', 0); g.tube([p[0], p[1], p[2] - .55], [p[0], p[1], p[2] + .55], .02, STEEL); [(g.beam([p[0], 0, p[2] + d], [p[0], p[1], p[2] + d], .045), g.box([p[0], .015, p[2] + d], [.34, .03, .06])) for d in (-.5, .5)]
def foot_band(g):
    rail_side(g); a = lambda s: (lambda i: g.sole('L', i, -.055, .06) + V(s * .050, 0, 0)); b = lambda s: (lambda i: g.sole('R', i, -.055, .06) + V(s * .050, 0, 0))
    for s in (-1, 1): g.stretch(a(s), b(s), .03)
    for q in (a, b): g.stretch(q(-1), q(1), .035)
ex('Band Knee Drive', 'hf co.6 q.4 g.3', [dict(hfL=6, kbL=18, apL=-4), dict(hfL=92, kbL=92, apL=-6)], 3.0, REP, {**STANDR, 'hR': (.38, .98, .04), 'thR': (0, .1, 1), 'elR': (.6, -.3, -1), 'uL': (.24, -1, .03), 'ebL': 16}, arm='fk', armR='ik', hand='w', soft=True, rig='grip', gear=foot_band, camera=(-.9, .18, .8), wrong=[MK('lean', 'Leaning back to help', 'torso', 'side', add(1, 0, lean=-14)), half('Knee stops too low', 'knees', .5), TEMPO], **FK1)
def passed(n=8):
    """Both hands go from the front to the back at the same time, one with the bell and one without."""
    out = []
    for j in range(n): a = 2 * np.pi * j / n; c, s_ = np.cos(a), abs(np.sin(a)); h = (max(.040, .350 * s_), .93, .265 * c); out.append(dict(h=h, th=(-abs(c) - 1e-3, 0, s_), el=(.8, .1, -.6 - .4 * c)))
    return out
def bell_round(g):
    def f(i):
        t = i / (g.n - 1); k = 'L' if t < .5 else 'R'; x = g.across(k, i) * V(1, 0, 1); x = unit(x) * (1 if k == 'L' else -1); m = float(np.clip(1 - min(t, abs(t - .5), 1 - t) / .07, 0, 1)); m = m * m * (3 - 2 * m); p = g.grip(k, i) * (1 - m) + g.mid(i) * m
        return np.stack([x, Y, np.cross(x, Y)], 1), p
    g.carry('kettlebell-down', f)
ex('Kettlebell Around-the-Body Pass', 'co ob.7 fa.8 fd.4', passed(), 2.8, None, {'fw': .085, 'fo': 10, 'drop': .008}, flow=True, root='high', arm='ik', hand='w', soft=True, rig='grip', gear=bell_round, camera=(.7, .2, 1), wrong=[MK('sway', 'Hips move with the weight', 'hips', 'front', each(lambda k, x: k.update(hip=num(k['hip']) + V(0, 0, -.28 * num(k['hL'])[2])))), slouch(22), TEMPO])
# the end of a bar goes from one shoulder over the head to the other one
def bar_end(g):
    q = lambda i: (lambda t: (g.grip('L', i) if t < .20 or t > .80 else g.grip('R', i) if .30 < t < .70 else g.mid(i)))(i / (g.n - 1)); P = V(0, .06, 1.85); w = lambda i: float(np.clip((min(i / (g.n - 1), 1 - i / (g.n - 1)) - .19) / .12, 0, 1)); h = lambda i: g.grip('L', i) * (1 - w(i)) + g.grip('R', i) * w(i)
    mined(g, h, P); g.box([0, .015, P[2]], [.5, .03, .5], DARK); g.tube([0, .02, P[2]], [0, .09, P[2]], .035, FRAME)
TOPL = dict(hL=(-.005, 1.655, .505), hR=(.045, 1.605, .525)); SIDEL = dict(hL=(.21, 1.30, .20), hR=(.02, 1.18, .40), twist=-24, pturn=-8, look=8)
ex('Landmine Side-to-Side Press', 'ob fd.9 co.7 tr.6 g.4', [SIDEL, TOPL, mirror(SIDEL), mirror(TOPL)], 4.0, [0, .25, .5, .75], {'fw': .12, 'fo': 14, 'kn': (.3, 0, 1), 'drop': .035, 'lean': 6, 'th': (0, .7, -.7), 'el': (.7, -1, -.2)}, flow=True, root='high', arm='ik', hand='w', soft=True, rig='grip', gear=bar_end, camera=(.6, .22, 1), wrong=[ONLYARMS, arch(-18, .3), TEMPO])
# --- on hands and feet, one leg passes under the body
KSTART = {**BEAR, 'fwL': .085, 'hfL': 91, 'kbL': 110, 'haL': 1, 'apL': -48, 'pturn': 0, 'flR': 1}
KICK = dict(hip=(.02, .43, .02), lean=56, pturn=86, twist=6, look=-10, hfL=86, kbL=5, haL=2, apL=24, fpR=4, foR=62, fwR=.05, fzR=-.42, knR=(1, .5, .1), flR=0)
KMID = dict(hip=(.01, .50, .01), lean=74, pturn=44, hfL=114, kbL=118, haL=-4, apL=2, fpR=34, foR=30, fwR=.065, knR=(.7, .1, .6), flR=.25)
ex('Kick-Through', 'co ob.9 fd.6 tr.5 g.5 hf.5', [KSTART, KMID, KICK, KICK, KMID], 3.4, [0, .22, .46, .58, .80], {**{k: v for k, v in BEAR.items() if k != 'el'}, 'elL': (.6, .1, -.8), 'hL': (.13, 0, .48), 'hwR': (.185, 0, .50), 'hR': (.05, -.10, .36), 'thR': (0, 1, 0), 'elR': (.6, -.6, -.4)}, flow=True, root='fix', legL='fk', legR='plant', arm='mix', armL='flat', palm=True, af='c', rig='palm-flat', above=.003, gear=matf(-.9, .95), camera=(.9, .24, .5), wrong=[MK('sink', 'Shoulder sinks', 'shoulders', 'home', add(1, .3, 'L', sh=(.0, .05, 0))), SAGP, TEMPO])
# --- sitting tall
ex('Staff Pose', 'co q.7 lb.6 hf.4', [dict(bend=18, nod=12, lean=-5, sh=(0, .004, .010)), dict(bend=-1, lean=1, nod=0)], 6.4, SLOW, {'hip': (0, .110, 0), 'hf': 91, 'kb': 3, 'ha': 1, 'ap': 0, 'h': (.215, 0, .02), 'el': (.4, .1, -1), 'hy': 6}, wrong=[slouch(26, 1.), KNB], **{**LS, 'gear': matf(-.6, 1.1)})
