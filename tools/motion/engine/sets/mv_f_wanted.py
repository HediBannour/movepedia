"""Common movements that were still missing. Written for Movepedia, with the equipment of the other sets."""
from lib import *
import lib
import numpy as np
import mistakes
from mistakes import M, TEMPO, add, each, half, num, put, slouch
from sets.a_squat import UP_, SIDES_, FEET, smith
from sets.b_lunge import lunge, split, fwd, curtsy, BB, BACK, M as LM, ONE_
from sets.e_glutes import loop, STANDR, FK1
from sets.f_bench import db_press, fly, on_floor, FM, FLY
from sets.g_push import plank, pushup, plyo, PU, low_bar, bench_x
from sets.h_press import SPLIT, two
from sets.i_raise import SW, landmine, bench_seat
from sets.j_arms import curl, c, BI, U, wrist, over
from sets.i_raise import cross
from sets.k_rows import OV, hang_under
from sets.l_pulls import rack, pullup, PM, H, LOW, UPP
from sets.m_core import floor, FEET as CROOKED, LEGF, SP, TILT, hang, ep, eplank, matf, sidep, L_, UPARM
from sets.mv_a_yoga import ARCH, NECK, ROUND, SHRUG, SIDECAM, CAVE, DROPH
from sets.n_power import seq, jump, SD, LO_, MID_, JB, OL, CB, FLOOR_, KNEE, POWER, EXT, TALL, SN, SK, SE, SHI, TURN, soh, SM_, DOWNS, ST_, BU, BK
from sets.r_cardio import run
from gear import FRAME, STEEL, PAD, DARK, RUBBER, WOOD, BAND, STRAP, BLUE
def like(name): return mistakes.of(next(e for e in lib.ALL if e['name'] == name))
def W(*names, **kw): lib.ALL[-1]['wrong'] = [m for n in names for m in (like(n) if isinstance(n, str) else [n])]
SWAY = M('swing', 'Body swings to help', 'back', 'side', add(1, 0, lean=-12, bend=-4), add(0, 1, lean=6)); LOWB = M('arch', 'Lower back lifts off the floor', 'back', 'side', add(1, .5, bend=-18, lean=4, nod=10)); CHINN = NECK(26, 'Chin is pulled to the chest')
SAGP = M('sag', 'Hips drop', 'hips', 'side', add(1, 1, bend=-18, lean=7)); TWISTP = M('rotate', 'Hips rotate', 'hips', 'home', add(1, 0, pturn=14)); MATP = matf(-1.7, .45)
# --- rollouts: the knees or the toes stay, the hands roll away
def wheel(g):
    g.move(0, .185, .185, RUBBER, lambda i: g.mid(i) - X * .022, lambda i: g.mid(i) + X * .022); g.rod(lambda i: g.grip('L', i) - X * .05, lambda i: g.grip('R', i) + X * .05, .013, DARK); g.mat(-.65, .45)
KR = dict(root='pin', at='knees', leg='fk', lf='w', arm='bar', barf='w', rig='grip', soft=True, camera=SIDECAM)
def rollout(name, y, gw, gear, prop=None, lean=60, far=1.385): ex(name, 'co la.7 fd.5 tr.4', [dict(lean=lean, bend=12, hf=-6, kb=84, bar=(y, .40)), dict(lean=86, bend=2, hf=-54, kb=36, bar=(y, far), nod=-6)], 3.8, (.05, .46, .54, .94), {'pin': (0, .056, 0), 'ha': 2, 'ap': 72, 'gw': gw, 'th': OV, 'el': (.5, -1, -.2), 'nod': -4}, prop=prop, gear=gear, wrong=[M('arch', 'Lower back arches', 'back', 'side', add(1, .2, bend=-24, lean=6)), M('hips', 'Hips stay behind', 'hips', 'side', add(1, 0, hf=34, kb=34, lean=6)), TEMPO], **KR)
rollout('Ab Wheel Rollout on the Knees', .0925, .085, wheel); rollout('Barbell Rollout', .225, .135, matf(-.65, .12), 'bar', 40, 1.425)
ex('Standing Ab Wheel Rollout', 'co la.8 fd.6 tr.5', [dict(hip=(0, .92, -.07), lean=122, bend=16, bar=(.0925, .42), fp=2, nod=10), dict(hip=(0, .69, .66), lean=102, bend=8, bar=(.0925, 1.33), fp=44, nod=2), dict(hip=(0, .36, .90), lean=86, bend=2, bar=(.0925, 1.93), fp=66, nod=-6)], 4.6, [(0, 0), (.05, 0), (.25, 1), (.46, 2), (.54, 2), (.75, 1), (.94, 0), (1, 0)], {'gw': .085, 'th': OV, 'el': (.5, -1, -.2), 'fw': .06, 'fo': 2, 'kn': (.05, 0, 1)}, root='fix', arm='bar', barf='w', rig='grip', gear=lambda g: (wheel(g), 0), camera=SIDECAM, wrong=[M('arch', 'Lower back arches', 'back', 'side', add(1, .2, bend=-22, lean=6)), M('sag', 'Hips drop', 'hips', 'side', add(1, 0, hip=(0, -.09, 0))), TEMPO])
# --- planks that move
a, back, L = plank(0); HP = {'h': (.19, 0, 0), 'el': (.6, .1, -.8), 'pin': (0, 0, -back - L), 'kb': 3, 'ha': 2.5, 'nod': -10, 'lean': 90 - a, 'ap': a - 24}; HPM = dict(root='pin', at='tips', leg='fk', arm='flat', gear=MATP, camera=(1, .22, .4)); P0 = HP['pin']
def standing(f, w, M, pose):
    """The tip of the foot that stays down, when the other one leaves the floor: that of the leg which goes on from the trunk. The lower tip would be the wrong one, when a knee comes forward under the body."""
    q = [f.point('tip' + k, w, M, pose) for k in 'LR']; down = pose['pelvis'] @ V(0, -1, 0); bent = [np.degrees(np.arccos(np.clip(unit(w['knee' + k] - w['hip' + k]) @ down, -1, 1))) for k in 'LR']
    e = np.exp(-(np.array(bent) - min(bent)) / 1.5); m = sum(v * a for v, a in zip(q, e)) / e.sum(); return V((q[0][0] + q[1][0]) / 2, m[1], m[2])
HP1 = {**HPM, 'at': standing}
def lifted(p, y): return (p[0], y, p[2])
ex('Plank Jack', 'co ab.5 ad.5 fd.5 ca.3', [dict(ha=2), dict(ha=9, pin=lifted(P0, .045)), dict(ha=17), dict(ha=9, pin=lifted(P0, .045))], 1.1, None, HP, flow=True, wrong=[SAGP, M('pike', 'Hips stick up', 'hips', 'side', add(1, 1, lean=14, hf=26))], **{**HPM, 'fast': 90})
UPH = lambda k: {f'fl{k}': 0, f'h{k}': (-.05, -.06, .34), f'th{k}': (-.2, 1, .1), f'el{k}': (.6, -.8, .25)}; TAPS = lambda k: {f'fl{k}': 0, f'el{k}': (.2, -.5, .9)}      # the elbow looks to the floor, the palm lies on the other shoulder
ex('Plank Shoulder Taps', 'co ob.7 fd.6 tr.4', [dict(), {**UPH('L'), 'twist': -2}, dict(**TAPS('L'), twist=-4, pturn=-2), {**UPH('L'), 'twist': -2}, dict(), {**UPH('R'), 'twist': 2}, dict(**TAPS('R'), twist=4, pturn=2), {**UPH('R'), 'twist': 2}], 4.0, [0, .10, .24, .38, .50, .60, .74, .88], {**HP, 'ha': 9, 'h': (-.355, .02, .085), 'hw': (.17, 0, 0), 'fl': 1, 'th': (-.2, 1, .1), 'hy': 0}, flow=True, root='pin', at='tips', leg='fk', arm='mix', palm=True, af='c', rig='palm-flat', gear=MATP, camera=(.8, .24, .6), wrong=[TWISTP, M('sag', 'Hips drop', 'hips', 'side', add(1, 1, bend=-12, lean=5)), TEMPO])
FR_ = ep(0)
eplank('Plank with Leg Raise', 'co g.7 fd.4 h.4', [ep(0), dict(hfL=-15), dict(hfR=-15)], 4.4, ALT, base={**FR_, 'hf': 0}, wrong=[M('arch', 'Lower back arches', 'back', 'side', add(1, 0, bend=-16, pside=0, lean=6)), TWISTP])
ex('Plank with Opposite Arm and Leg', 'co g.7 fd.7 lb.5', [dict(), dict(hL=(.17, .54, .51), hfR=-14), dict(hR=(.17, .54, .51), hfL=-14)], 5.2, ALT, {**HP, 'ha': 6, 'hf': 0}, wrong=[TWISTP, SAGP, TEMPO], **HP1)
ex('Plank with Knee to Elbow', 'co ob.8 hf.7 fd.5', [dict(), dict(hfL=100, kbL=135, haL=72, apL=0, bend=8, side=-10, pside=6), dict(hfR=100, kbR=135, haR=72, apR=0, bend=8, side=10, pside=-6)], 4.0, ALT, {**HP, 'hf': 0}, wrong=[M('sag', 'Hips drop', 'hips', 'side', add(.35, 1, bend=-18, lean=7)), M('pike', 'Hips stick up', 'hips', 'side', add(1, 0, lean=16, hf=20))], **HP1)
eplank('Long-Lever Plank', 'co la.5 g.6 fd.5 q.4', [ep(33), ep(34)], wrong=[M('arch', 'Lower back arches', 'back', 'side', add(1, 1, bend=-20, lean=5)), M('pike', 'Hips stick up', 'hips', 'side', add(1, 1, lean=14, hf=26))])
AL = np.degrees(np.arcsin((.278 - .205) / L_)); AM = (a + AL) / 2; hi = lambda k: {'hw' + k: (.17, 0, .02), 'el' + k: (.6, .1, -.8)}; lo = lambda k: {'hw' + k: (.17, 0, .27), 'el' + k: (.15, -1, -.35)}; mv = lambda k: {'hw' + k: (.17, .07, .15), 'el' + k: (.5, -.4, -.8)}
def at_(s, **m): return dict(lean=90 - s, ap=s - 24, **m)
ex('Plank from Elbows to Hands', 'co tr.8 fd.7 ch.5', [at_(AL, **lo('L'), **lo('R')), at_(AL + 1, **mv('L'), **lo('R'), pside=-2), at_(AM, **hi('L'), **lo('R'), twist=6), at_(AM + 3, **hi('L'), **mv('R'), pside=2), at_(a, **hi('L'), **hi('R')), at_(AM + 3, **mv('L'), **hi('R'), pside=-2), at_(AM, **lo('L'), **hi('R'), twist=-6), at_(AL + 1, **lo('L'), **mv('R'), pside=2)], 4.8, None, {**{k: v for k, v in HP.items() if k not in ('lean', 'ap', 'h', 'el')}, 'pin': (0, 0, -L_ - .10), 'fl': 1, 'th': (0, .2, 1), 'ha': 7, 'h': (0, -.4, .1)}, flow=True, root='pin', at='tips', leg='fk', arm='mix', palm=True, rig='palm-flat', gear=MATP, camera=(1, .22, .4), fast=90, wrong=[M('rotate', 'Hips rotate', 'hips', 'home', add(1, 1, pturn=13)), SAGP])
D = 1.052
FOLDW = dict(hip=(0, .925, -.13), lean=122, bend=22, nod=20, fl=1, fp=4); ho = lambda l, r: dict(hwL=(.18, 0, l), hwR=(.18, 0, r), fl=1)
WO = [(0, dict(hip=(0, .950, -.015), lean=2, h=(.06, -.56, .12))), (.14, {**FOLDW, **ho(.42, .42)}), (.22, dict(hip=(0, .93, .07), lean=136, bend=14, nod=4, fp=16, **ho(.60, .42))), (.30, dict(hip=(0, .91, .34), lean=132, bend=14, fp=34, **ho(.66, .84))), (.38, dict(hip=(0, .78, .64), lean=116, fp=50, **ho(1.18, 1.0))), (.46, dict(hip=(0, .405, .857), lean=78, fp=62, nod=-10, **ho(1.352, 1.352))), (.54, dict(hip=(0, .405, .857), lean=78, fp=62, nod=-10, **ho(1.352, 1.352)))]
WO = WO + [(1 - t, k) for t, k in WO[4:0:-1]]
seq('Walkout from Standing', 'co h.7 fd.6 tr.4', WO, 7.0, {**BU, 'fz': 0}, **{**BK, 'fast': 90}, wrong=[M('sag', 'Hips drop', 'hips', 'side', each(lambda k, x: k.update(hip=(0, .345, .857), bend=-10) if num(k['hip'])[1] < .5 else None)), TEMPO], gear=matf(-.35, 1.65))
# --- on the back
BUGT = dict(u=(.0, -.02, 1), el=(1, -.1, 0), eb=8, hf=180, kb=90)
floor('Dead Bug Heel Taps', 'co hf.5', alt(BUGT, {**BUGT, 'hfL': 133, 'kbL': 90}), 4.4, ALT, {'ha': 2, 'ap': 2, 'tw': 92}, wrong=[LOWB, CHINN, TEMPO], **LEGF)
floor('Lying Heel Touches', 'ob co.7', [dict(side=15, bend=26), dict(side=-15, bend=26)], 2.0, [0, .5], {**CROOKED, 'fz': -.07, 'lean': -86, 'nod': 12, 'u': (.22, -1, .24), 'el': (1, 0, -.2), 'eb': 6, 'tw': 90}, flow=True, above=.003, wrong=[CHINN, M('flat', 'Shoulders rest on the floor', 'shoulders', 'side', add(1, 1, bend=-26))])
floor('Oblique Crunch', 'ob co.8', alt(dict(bend=0), dict(bend=34, twist=-26, lean=-86, nod=8)), 4.6, ALT, {**CROOKED, **HEAD}, wrong=[M('neck', 'Pulling on the neck', 'neck', 'side', add(1, .2, nod=30)), M('arms', 'Only the elbows turn', 'torso', 'home', put(1, 0, twist=0)), TEMPO], camera=(.9, .3, .7))
LOWH = dict(u=(.20, -1, .06), el=(1, 0, -.2), eb=6, tw=172)
floor('Lying Windshield Wipers', 'ob co.9 hf.5', [dict(pturn=48, twist=-44), dict(pturn=-48, twist=44)], 4.2, REP, {'hf': 88, 'kb': 5, 'ha': 1, 'ap': 20, 'u': (1, -.05, -.02), 'el': (0, -1, -.2), 'eb': 5, 'tw': 10}, leg='fk', on=('chest', 'pelvis'), above=.003, camera=(.75, .5, .8), wrong=[M('shoulders', 'Shoulder lifts off the floor', 'shoulders', 'home', each(lambda k, x: k.update(twist=.45 * num(k['twist'])))), M('knees', 'Knees bend', 'knees', 'side', add(1, 1, kb=40)), TEMPO])
floor('Lying Flutter Kicks', 'co hf.9 q.4', [dict(hfL=116, hfR=103), dict(hfR=116, hfL=103)], .75, [0, .5], {'kb': 4, 'ha': 1, 'ap': 30, 'lean': -88, 'bend': 10, 'nod': 8, **LOWH}, flow=True, above=.003, wrong=[LOWB, M('knees', 'Knees bend', 'knees', 'side', add(1, 1, kb=40))], **LEGF)
floor('Lying Scissor Kicks', 'co hf.8 ad.6 ab.4', [dict(haL=22, haR=22), dict(haL=-9, haR=-7, hfL=117, hfR=107), dict(haL=22, haR=22), dict(haL=-7, haR=-9, hfL=107, hfR=117)], 1.9, None, {'hf': 112, 'kb': 4, 'ap': 30, 'lean': -88, 'bend': 10, 'nod': 8, **LOWH}, flow=True, above=.003, camera=(.7, .4, .8), wrong=[LOWB, M('knees', 'Knees bend', 'knees', 'side', add(1, 1, kb=40))], **LEGF)
floor('Lying Leg Circles', 'co hf.9 ad.4 ab.4', [dict(hf=142, haL=-1.5, haR=-1.5), dict(hf=127, haL=12, haR=-15), dict(hf=112, haL=-1.5, haR=-1.5), dict(hf=127, haL=-15, haR=12)], 2.6, None, {'kb': 4, 'ap': 30, 'lean': -88, 'bend': 8, 'nod': 6, **LOWH}, flow=True, above=.003, camera=(.8, .36, .8), wrong=[LOWB, TEMPO], **LEGF)
floor('Crunch with Legs Up', 'co ob.3 hf.3', [dict(bend=0, u=(.02, -.10, 1)), dict(bend=40, lean=-86, nod=12, u=(.02, -.02, 1), sh=(0, 0, .02))], 2.8, REP, {'hf': 177, 'kb': 7, 'ha': 1, 'ap': 12, 'el': (1, -.1, 0), 'eb': 5, 'tw': 90}, wrong=[CHINN, M('swing', 'Legs swing to help', 'hips', 'side', add(1, 0, hf=-22), add(0, 1, hf=8)), TEMPO], **LEGF)
floor('Frog Crunch', 'co ad.4 ob.3', [dict(bend=0), dict(bend=40, lean=-86, nod=12)], 2.8, REP, {'ft': (.078, .02, .36), 'kn': (1, .30, .10), 'ap': 18, **HEAD}, leg='follow', camera=(.85, .32, .7), gear=matf(-1.10, .62), wrong=[M('neck', 'Pulling on the neck', 'neck', 'side', add(1, .2, nod=30)), half('Shoulders stay low', 'shoulders', .45, 'side'), TEMPO])
floor('Hip Lift with Legs Up', 'co hf.3', [dict(hf=179, kb=6), dict(hf=186, kb=6, lean=-138, bend=24, nod=28)], 2.6, REP, {'ha': 2, 'ap': 14, **LOWH, 'u': (.22, -.07, 1), 'pin': (0, .046, -.95)}, root='pin', at='back', af='w', axes=(0, 1, 1), wrong=[M('swing', 'Legs swing to help', 'hips', 'side', add(1, 0, hf=34)), TEMPO], **LEGF)
def edge_bench(g): bench_x(.44, -.02, 1.15)(g)
ex('Seated Knee Tucks on a Bench', 'co hf.9', [dict(lean=-40, bend=6, hf=98, kb=16), dict(lean=-16, bend=24, hf=136, kb=126, nod=4)], 2.8, REP, {'hip': (0, .545, .0), 'ha': 1, 'ap': 20, 'nod': 8, 'h': (.24, .465, -.13), 'th': (0, 0, 1), 'el': (.6, .1, -1)}, root='fix', leg='fk', lf='w', arm='ik', hand='w', soft=True, rig='grip', gear=edge_bench, camera=(1, .2, .5), wrong=[ROUND(26), half('Knees stop halfway', 'hips', .5, 'side'), TEMPO])
hang('Hanging Oblique Knee Raise', 'ob co.9 hf.8 fa.3', dict(hf=108, kb=108, bend=12, pturn=-34, twist=26), wrong=[M('swing', 'Body swings to help', 'back', 'side', add(1, 0, lean=-14)), half('Knees stop halfway', 'hips', .5, 'side'), TEMPO]); e = lib.ALL[-1]; k0, k1 = e['spec']['keys']; e['spec'].update(keys=alt(k0, k1), times=ALT); e['seconds'] = 5.6
# --- side, standing, turning
sidep('Side Plank with Rotation', 'ob co.9 sd.4 ub.4', [dict(uR=(.0, 1, .02), twist=2, look=8), dict(uR=(-.15, -.50, -.55), twist=-46, look=-14, bend=6)], 4.4, REP, dict(elR=(1, .1, -.2), ebR=8, twR=90), wrong=[M('sag', 'Hips drop', 'hips', 'front', add(1, 1, side=16, pside=-9)), TEMPO], camera=(.35, .24, 1))
sidep('Side Plank Knee to Elbow', 'ob co.9 hf.6 ab.5', [dict(uR=(-.95, .35, .05), ebR=12, hfR=0, kbR=4, haR=-7), dict(uR=(.45, -.5, .6), ebR=112, hfR=116, kbR=116, haR=-2, bend=36)], 3.2, REP, dict(elR=(.2, .9, -.2), twR=90), wrong=[M('sag', 'Hips drop', 'hips', 'front', add(1, 1, side=16, pside=-9)), M('roll', 'Chest rolls forward', 'torso', 'home', add(1, .4, twist=-24)), TEMPO])
ex('Standing Knee to Elbow', 'ob co.9 hf.8 g.3', alt(dict(hfL=0, kbL=5, apL=0), dict(hfL=118, kbL=118, haL=-4, apL=16, twist=-34, bend=46, lean=12, nod=4)), 3.4, ALT, {'fw': .06, 'fo': 6, 'drop': .008, **HEAD}, root='bal', legL='fk', lf='w', wrong=[M('neck', 'Pulling on the neck', 'neck', 'side', add(1, .2, nod=30)), TEMPO], camera=(.7, .18, 1))
e = lib.ALL[-1]
# both legs take their turn: free legs are written as angles on both sides, the standing one stays under the hips
e['spec']['modes'].pop('legL'); e['spec']['modes'].update(leg='fk', root='pin', at='feet'); 
def knee_up(k, o): return {f'hf{k}': 104, f'kb{k}': 112, f'ha{k}': -4, f'ap{k}': 16, f'hf{o}': 3, f'kb{o}': 6}
e['spec'].update(keys=[dict(), {**knee_up('L', 'R'), 'twist': -30, 'bend': 26, 'lean': 4, 'nod': 6, 'pin': (0, 0, 0)}, {**knee_up('R', 'L'), 'twist': 30, 'bend': 26, 'lean': 4, 'nod': 6}], base={'hf': 2, 'kb': 5, 'ha': 2, 'ap': 0, 'hip': (0, 0, 0), **HEAD}); e['spec']['modes'].update(root='rest', on=('foot',)); e['spec']['modes'].pop('at')
for k, up, o in ((e['spec']['keys'][1], 'L', 'R'), (e['spec']['keys'][2], 'R', 'L')): k.update({f'hf{up}': 116, f'ha{up}': -12, f'el{o}': (.1, -.85, .9), 'twist': -40 if up == 'L' else 40, 'bend': 46, 'lean': 2, 'nod': 14, 'hd': (.14, .145, 0)})      # the opposite elbow comes down to the knee
from sets.m_core import in_line as grab, STACK
arc = lambda *at: grab(at, (0, .06, 1.9), False)      # both fists on the end of the bar, one behind the other
ex('Landmine Rotation', 'ob co.8 fd.6 g.4', [dict(**arc(0, 1.52, .46)), dict(**arc(.46, .98, .10), twist=30, pturn=12, pside=-4), dict(**arc(-.46, .98, .10), twist=-30, pturn=-12, pside=4)], 4.6, ALT, {'fw': .13, 'fo': 12, 'kn': (.3, 0, 1), 'drop': .03, 'lean': 4, 'el': (.6, -1, -.1)}, arm='ik', hand='w', exact=True, soft=True, shaft=('L', STACK), root='high', rig='grip', gear=landmine('L', 1.9), camera=(.55, .22, 1), wrong=[ROUND(24), M('arms', 'Only the arms move', 'torso', 'home', each(lambda k, x: k.update(twist=.15 * num(k['twist']), pturn=0))), TEMPO])
from sets.m_core import twist_
twist_('Plate Twist', 'plate-front'); lib.ALL[-1]['spec']['base'].update(h=(-.130, -.08, .39)); W('Dumbbell Russian Twist')      # the plate is wide: above the thighs
# --- on the stomach
PSU = dict(u=(.70, -.85, -.26), el=(.8, .4, .5), eb=55); PSW = [dict(u=(.10, 1, -.06)), dict(u=(1, .25, -.10)), dict(u=(.65, -1, -.22)), PSU, dict(u=(.72, -.70, -.16), el=(.65, .65, .28), eb=100), PSU, dict(u=(.65, -1, -.22)), dict(u=(1, .25, -.10))]
ex('Prone Swimmers', 'ub rd.8 lb.7 la.5 sd.4', PSW, 5.0, [0, .16, .30, .40, .5, .60, .70, .84], {'lean': 88, 'bend': -12, 'nod': 2, 'hf': -2, 'kb': 3, 'ha': 3, 'ap': 62, 'el': (.2, .3, -1), 'eb': 8, 'tw': 170}, flow=True, root='rest', on=('pelvis',), leg='fk', af='c', above=.045, rig='palm', gear=matf(-1.15, .85), camera=(.9, .4, .5), wrong=[NECK(-30, 'Head is thrown back'), ARCH(-14), TEMPO])
# --- lunges
lunge('Bodyweight Curtsy Lunge', 'g q.85 ab.7 ad.5', {}, curtsy(), CHEST); W('Kettlebell Alternating Curtsy Lunge')
OHB = dict(bar=(.61, -.03), gw=.20, th=(-1, 0, 0), el=(1, -.3, .3), sh=(0, .03, 0))
lunge('Overhead Lunge', 'q g.9 h.45 sd.7 co.6 tr.4', {}, fwd(lean=4), OHB, prop='bar-light', arm='bar', barf='sh', rig='overhead'); lib.ALL[-1]['wrong'] = [CAVE('R', .55), TILT_ := M('lean', 'Torso tips over the front leg', 'torso', 'side', add(1, 0, lean=20)), ARCH(-20)]
lunge('Front Rack Lunge', 'q g.9 h.4 co.5 ub.4', {}, fwd(lean=3), front_bar(), prop='bar', arm='bar', barf='front'); W('Forward Lunge')
split('Lunge Pulses', LM, CHEST, sec=1.5, top=.135, deep=.212, times=[0, .5], flow=True); lib.ALL[-1]['wrong'] = [CAVE('R', .5), TILT_]
JL = lambda s: {'drop': .19, 'lean': 10, f'fz{s}': .30, f'fz{"L" if s == "R" else "R"}': -.34, f'fp{"L" if s == "R" else "R"}': 48, f'kn{"L" if s == "R" else "R"}': (.05, -.3, 1), 'hip': (0, 0, 0)}
AJ = dict(drop=-.085, fy=.12, fp=30, lean=4, fz=0, u=(.20, -.8, .6), eb=60); ARMJ = lambda s: {f'u{s}': (.2, -1, -.45), f'u{"L" if s == "R" else "R"}': (.16, -.75, .75), 'eb': 84}
jump('Jumping Lunges', [(0, {**JL('R'), **ARMJ('R')}), (.25, AJ), (.5, {**JL('L'), **ARMJ('L')}), (.75, AJ)], 1.7, 'q g.9 ca.6 h.5', dict(fw=.058, fo=5)); W('Forward Lunge')
# --- squats
ex('Skater Squat', 'q g.95 h.4 ab.4', [dict(drop=.006, lean=4, hf=-4, kb=42, ap=-10, **LOOSE), dict(drop=.250, lean=46, hf=-26, kb=96, ap=24, **FRONT)], 4.4, LOWER, ONE_, legL='fk', lf='w', root='balx', camera=(1, .2, .6), wrong=[CAVE('R', .5), DROPH, ROUND(26)])
from sets.a_squat import touch_box
ex('Pistol Squat to a Box', 'q g.9 ad.4 hf.4', [dict(drop=.006, lean=4, hf=22, kb=14, **LOOSE), dict(drop=.205, lean=40, hf=78, kb=8, ap=-8, **FRONT)], 4.4, LOWER, ONE_, legL='fk', lf='w', root='balx', gear=touch_box, wrong=[CAVE('R', .5), M('drop', 'Dropping onto the box', 'hips', 'side', add(1, 0, lean=-16, bend=16)), ROUND(26)])
ex('Kneeling Squat', 'g q.8 ad.4', [dict(hf=-2, kb=88, lean=2, **LOOSE), dict(hf=52, kb=142, lean=32, **FRONT)], 3.4, REP, {'pin': (0, .056, 0), 'ha': 8, 'ap': 72}, root='pin', at='knees', leg='fk', lf='w', gear=matf(-.75, .55), camera=(1, .2, .6), wrong=[ROUND(28), M('half', 'Hips do not open fully', 'hips', 'side', add(0, 1, hf=18, kb=18, lean=12)), TEMPO])
seq('Barbell Overhead Squat', 'q g.8 sd.7 co.6 ub.6 ad.4', [(0, soh()), (.06, soh()), (.44, soh(.262, 22, -.12)), (.54, soh(.262, 22, -.12)), (.90, soh())], 4.6, SN, **{**{k: v for k, v in OL.items() if k != 'fast'}, 'shy': False, 'prop': 'bar-light'}); lib.ALL[-1]['wrong'] = [CAVE(a=.5), M('fall', 'Torso falls forward', 'torso', 'side', add(1, 0, lean=14)), M('heels', 'Heels come off the floor', 'feet', 'side', add(1, 0, fp=18))]
jump('Barbell Jump Squat', [(0, dict(drop=.17, lean=30)), (.24, dict(drop=-.016, lean=7, fp=28)), (.40, dict(drop=-.16 / 1.82 - .060, fy=.16, fp=34, lean=3)), (.55, dict(drop=.05, lean=12, fp=12))], 1.8, 'q g.9 ca.7 h.4', {**BACK}, prop='bar', arm='bar', barf='back'); W('Jump Squats')
HKN = dict(fzL=-.47, fpL=74, foL=0, fwL=.062, knL=(.05, -.6, 1)); TK = dict(hip=(0, .459, -.02), fzR=-.47, fpR=74, foR=0, fwR=.062, knR=(.05, -.6, 1), lean=2); HF = dict(hip=(0, .459, -.02), fzR=.40, fpR=0, foR=3, fwR=.075, knR=(.12, .3, 1), lean=4); MIDF = {**HF, 'hip': (-.075, .459, -.02), 'fzR': .02, 'fyR': .14, 'fpR': 20, 'knR': (.45, .3, 1), 'lean': 10}
RISE = {**HF, 'hip': (.06, .73, .22), 'lean': 22, 'fpL': 56, 'fzL': -.30}; ONUP = {**HF, 'hip': (0, .945, .39), 'lean': 2, 'fzL': .40, 'fpL': 0, 'knL': (.1, .2, 1)}; STP = {**HF, 'hip': (.105, .90, .34), 'lean': 8, 'fzL': .10, 'fyL': .16, 'fpL': 24, 'knL': (.1, .5, 1)}
ups = [TK, MIDF, HF, RISE, STP, ONUP]
ex('Kneeling to Standing', 'q g.9 co.4 h.4', ups + [ONUP] + ups[-2:0:-1], 6.4, [0, .08, .16, .26, .35, .44, .54, .63, .72, .82, .91], {**HKN, 'fo': 3, **BY_} if (BY_ := dict(u=(.18, -1, .06), el=(.3, 0, -1), eb=16, tw=86)) else {}, flow=True, root='fix', rig='palm', gear=matf(-.85, .75), camera=(1, .18, .6), fast=90, wrong=[M('knees', 'Knee caves in', 'knees', 'front', add(1, .2, 'R', kn=(-.55, 0, 0))), M('back', 'Back rounds', 'back', 'side', add(1, .3, bend=28))])
# --- jumps
def side_at(x, y=0., w=.075): return dict(fwL=w - x / 1.82, fwR=w + x / 1.82, fy=y, hip=(x, 0, 0))
BXS = .34
def off(hip, l, yl, r=.4765, yr=BXS, **m): return {**side_at(hip), 'fwL': -l / 1.82, 'fyL': yl, 'fwR': r / 1.82, 'fyR': yr, 'lean': 4, 'u': (.3, -1, .1), **m}      # down from the box sideways: each foot goes past the edge before it goes down
def sbox(g): g.box([.34 * g.S, BXS * g.S / 2, 0], [.62, BXS * g.S, .60], WOOD, .015)
ex('Lateral Box Jump', 'q g.9 ab.6 ca.7', [{**side_at(-.34), **SD}, {**side_at(-.36), **LO_, 'drop': .13}, {**side_at(-.28), **MID_}, {**side_at(.02, .50), 'drop': -.36 / 1.82, 'lean': 14, 'u': (.3, -.2, 1), 'eb': 40, 'fp': 14}, {**side_at(.34, BXS), 'drop': .11 - BXS / 1.82, 'lean': 28, 'u': (.2, -.5, 1), 'eb': 30}, {**side_at(.34, BXS), **SD, 'drop': .006 - BXS / 1.82}, {**side_at(.34, BXS), **SD, 'drop': .006 - BXS / 1.82}, off(.20, .02, BXS + .06, drop=.016 - BXS / 1.82), off(.04, -.20, .20, drop=-.10), off(-.16, -.4765, 0, drop=.012), off(-.26, -.4765, 0, .16, BXS + .06, drop=.012), off(-.32, -.4765, 0, -.06, .20, drop=.008)], 4.2, [0, .12, .185, .26, .35, .46, .56, .64, .70, .765, .84, .915], JB, flow=True, root='high', rig='palm', gear=sbox, camera=(.45, .2, 1), fast=140, lift=0); W('Box Jump')
ex('Squat Jumps in and out', 'q g.9 ad.7 ab.5 ca.7', [dict(fw=.05, drop=.12, lean=24, u=(.1, -.7, .75), eb=80), dict(fw=.10, drop=-.075, fy=.10, fp=28, lean=6, u=(.22, -1, .2), eb=40), dict(fw=.165, fo=26, kn=(.6, 0, 1), drop=.20, lean=30, u=(.1, -.7, .75), eb=80), dict(fw=.10, drop=-.075, fy=.10, fp=28, lean=6, u=(.22, -1, .2), eb=40)], 1.9, None, dict(fo=10, kn=(.25, 0, 1), el=(.8, -.6, -.3), tw=90), flow=True, root='bal', rig='palm', fast=120, camera=(.6, .18, 1)); W('Jump Squats')
# --- calves, hips, hamstrings
ex('Barbell Standing Calf Raise', 'ca', [dict(fp=0, drop=.004), dict(fp=34, drop=-.050)], 2.8, REP, {'fw': .065, 'fo': 6, 'kn': (.05, 0, 1), 'lean': 1, **BACK}, root='bal', camera=(1, .16, .6), wrong=[half('Not high enough', 'feet', .45, 'side'), M('knees', 'Knees bend', 'knees', 'side', add(1, .4, drop=.035)), TEMPO], **BB)
def xs(l, r): return dict(fwL=-l / 1.82, fwR=r / 1.82, hip=((l + r) / 2, 0, 0))
wl = [xs(-.42, -.18), xs(-.42, .10), xs(-.16, .10), xs(-.16, .38), xs(.12, .38), xs(-.16, .38), xs(-.16, .10), xs(-.42, .10)]
ex('Lateral Band Walk', 'ab g.8 q.5', wl, 5.2, [(j / 8, j) for j in range(8)] + [(1, 0)], {'fo': 4, 'kn': (.35, 0, 1), 'drop': .105, 'lean': 28, **CHEST}, root='high', rig='palm', lift=.05, gear=lambda g: loop(g, 'shin', .10, .085, .04), camera=(.35, .18, 1), wrong=[M('knees', 'Knees cave in', 'knees', 'front', add(1, 1, kn=(-.6, 0, 0))), M('lean', 'Torso sways from side to side', 'torso', 'front', each(lambda k, x: k.update(side=-40 * num(k['hip'][0]) if 'hip' in k else 0)))])
def ankle_front(g): A = V(-.06, .16, .82); g.beam([A[0], 0, A[2] + .04], [A[0], .9, A[2] + .04], .06); g.box([A[0], .02, A[2] + .06], [.4, .04, .4]); g.tube([-.24, 1.03 * g.S, .50 * g.S], [.24, 1.03 * g.S, .50 * g.S], .016); [g.beam([s * .24, 0, .50 * g.S], [s * .24, 1.03 * g.S, .50 * g.S], .04) for s in (-1, 1)]; p = g.cuff('L'); g.stretch(A, p, .02)
ex('Standing Band Kickback', 'g h.6', [dict(hfL=14, kbL=34, apL=-18, lean=12), dict(hfL=-34, kbL=14, lean=24, bend=-5)], 3.0, None, {**STANDR, 'h': (.17, 1.03, .50), 'th': (-1, 0, 0), 'el': (.7, -1, 0)}, arm='ik', hand='w', soft=True, rig='grip', gear=ankle_front, camera=(1, .2, .4), **FK1); W('Cable Kickback')
ex('Standing Leg Curl', 'h ca.3 g.3', [dict(hfL=6, kbL=24, apL=-18), dict(hfL=-4, kbL=104, apL=-4)], 2.8, REP, {**STANDR, **HIPS, 'lean': 4}, camera=(-1, .16, .5), wrong=[M('swing', 'Knee swings forward', 'knees', 'side', add(1, 0, 'L', hf=34)), ARCH(-16), TEMPO], **FK1)
# --- push-ups and presses
a1, b1, L1 = plank(0, 0, .505); a2, _, _ = plank(0, 0, .275, share=.3)
BEHIND = dict(uL=(.10, -1, -.16), elL=(.3, 0, -1), ebL=12, twL=80)
ex('One-Arm Push-Up', 'ch tr.9 co.8 fd.7 ob.6', [dict(lean=90 - a1, ap=a1 - 24, twist=-2), dict(lean=90 - a2, ap=a2 - 24, twist=-7, pturn=-2)], 3.8, (.05, .46, .52, .93), {'hR': (.06, 0, -.05), 'elR': (.55, .1, -.9), 'hyR': 6, 'pin': (0, 0, -b1 - L1), 'kb': 3, 'ha': 14, 'nod': -10, **BEHIND}, root='pin', at='tips', leg='fk', arm='flat', armL='fk', af='c', rig='palm-flat', camera=(.9, .25, .5), wrong=[M('rotate', 'Body twists open', 'torso', 'home', add(.75, 0, twist=-20, pturn=-7)), M('sag', 'Hips drop', 'hips', 'side', add(.6, 1, lean=-14, hf=-26, nod=-5)), half('Not low enough', 'elbows', .5)])
plyo('Clapping Push-Up', 'ch tr.9 fd.8 co.5', jump=.17, sec=2.6); e = lib.ALL[-1]; e['spec']['keys'][3]['h'] = (.035, .24, .05); e['spec']['keys'][3]['hy'] = 0; e['spec']['modes']['fast'] = 200; W('Plyometric Push-Up Test')
aT, bT, LT = plank(0); aD, _, _ = plank(0, 0, .20, share=.3); top_ = dict(lean=90 - aT, ap=aT - 24, fl=1); low_ = dict(lean=90 - aD, ap=aD - 24, fl=1)
def open_(s): o = 1 if s == 'R' else -1; return {**top_, 'fl' + ('L' if s == 'R' else 'R'): .999, f'fl{s}': 0, f'h{s}': (.10, .60, .02), f'th{s}': (0, 0, 1), f'el{s}': (.3, -.4, -1), 'twist': 60 * o, 'pturn': 28 * o, 'look': 14 * o, 'lean': top_['lean'] - 16, 'ap': top_['ap'] + 16, 'pin': (-.18 * o, 0, -bT - LT)}      # the body moves over the hand that stays
ex('Push-Up with Rotation', PU + ' ob.7', [top_, low_, top_, open_('R'), top_, low_, top_, open_('L')], 7.6, [0, .12, .24, .38, .52, .64, .76, .88], {'hw': (.20, 0, 0), 'th': (0, .2, 1), 'el': (.75, .1, -.75), 'pin': (0, 0, -bT - LT), 'kb': 3, 'ha': 6, 'nod': -10}, flow=True, root='pin', at=standing, leg='fk', arm='mix', palm=True, rig='palm-flat', fast=90, camera=(.85, .28, .6), wrong=[M('sag', 'Hips drop', 'hips', 'side', add(.8, 1, bend=-12, lean=5)), M('half', 'Not open enough', 'torso', 'home', each(lambda k, x: k.update(twist=.35 * num(k['twist']), pturn=.35 * num(k['pturn']), lean=top_['lean'] - 5.6, ap=top_['ap'] + 5.6, pin=(.35 * num(k['pin'][0]), 0, -bT - LT)) if num(k.get('twist', 0)) else None))])
db_press('Dumbbell Squeeze Press', 'ch tr.8 fd.6', th=(0, 1, 0), low=(-.115, -.16, .23), top=(-.115, -.04, .62), el=(.8, -1, -.2)); W('Neutral-Grip Dumbbell Bench Press')
ex('Plate Squeeze Press', 'ch fd.7 tr.4', [dict(h=(-.150, -.12, .24)), dict(h=(-.150, -.05, .53))], 3.2, REP, {**SW, 'el': (.9, -.8, 0)}, prop='plate-side', arm='ik', af='c', round=.026, fingers=(0, .35, 1), rig='palm-flat', camera=(.85, .2, .9), wrong=[SHRUG, ARCH(-18), TEMPO])
fly('Floor Fly', keys=[FLY[0], dict(u=(1, -.14, -.30), el=(0, -.25, -1), eb=30, tw=4)], gear=FM); e = lib.ALL[-1]; e['spec']['base'].update(on_floor()); lib.ALL[-1]['wrong'] = like('Dumbbell Chest Fly')[:1] + [TEMPO]
# --- pulling
yB = 2.30
ex('Archer Pull-Up', PM, [dict(hip=(0, 1.270, 0), lean=-2), dict(hip=(.235, 1.575, -.12), lean=-13, nod=-10, side=5), dict(hip=(-.235, 1.575, -.12), lean=-13, nod=-10, side=-5)], 6.0, ALT, {'h': (.44, yB, 0), 'th': OV, 'el': (.9, -.8, -.1), 'hf': -4, 'kb': 34, 'ha': 2, 'ap': 30}, root='fix', leg='fk', arm='ik', hand='w', soft=True, rig='grip', gear=lambda g: rack(g, w=.92), camera=(.08, .10, 1), wrong=[M('swing', 'Legs swing to help', 'back', 'side', add(1, 0, hf=34, kb=20)), SHRUG, half('Chin stays below the bar', 'elbows', .6)])
def feet_up(g): rack(g); q = (g.sole('L', 0) + g.sole('R', 0)) / 2; h = q[1] - .004; bench_x(h / g.S, q[2] - .02, 1.0)(g)
ex('Bench-Assisted Pull-Up', PM + ' q.3', [{**LOW, 'bar': (.70, .06), 'lean': -4, 'hf': 0}, {**UPP, 'lean': -14}], 3.6, (.05, .44, .50, .93), {'pin': (0, 1.80, 0), 'gw': .165, 'th': OV, 'el': (1, -.7, -.1), 'fw': .06, 'fo': 6, 'fy': .52, 'fz': .40, 'fp': -8, 'kn': (.15, 1, .4)}, arm='bar', barf='sh', root='pin', at='hands', rig='grip', gear=feet_up, camera=(.9, .12, .9)); W('Foot Assisted Pull-Up')
from sets.l_pulls import PM
A_, BA, LA_ = plank(.027, 0, .572); ZR = -BA - LA_
ex('Dumbbell Renegade Row', 'ub la.9 co.9 tr.4 bi.5 rd.5', [dict(h=(.15, .079, 0)), dict(hL=(.20, .42, -.31), hR=(.15, .079, 0), twist=-7, pin=(.035, 0, ZR)), dict(hR=(.20, .42, -.31), hL=(.15, .079, 0), twist=7, pin=(-.035, 0, ZR))], 5.0, ALT, {'lean': 90 - A_, 'ap': A_ - 24, 'pin': (0, 0, ZR), 'th': (0, 0, 1), 'el': (.3, .4, -1), 'kb': 3, 'ha': 9, 'nod': -10}, root='pin', at='tips', leg='fk', arm='ik', hand='w', prop='dumbbell', held='LR', camera=(.9, .25, .7)); W('Kettlebell Renegade Rows')
HU, ZU, A0 = hang_under(0, 31, .17)
ex('Smith Machine Inverted Row', 'ub la.8 rd.7 bi.6 co.4', [dict(lean=-90 + A0, nod=4), dict(lean=-59, nod=10)], 3.2, REP, {'bar': (HU, 0), 'gw': .18, 'th': OV, 'el': (.6, -.1, -1), 'pin': (0, .075, ZU), 'hf': 0, 'kb': 3, 'ha': 2.5, 'ap': -8, 'bend': -2}, prop='bar-empty', arm='bar', barf='w', af='c', root='pin', at='feet', leg='fk', rig='grip', gear=smith, camera=(1, .22, .5)); W(*[(*m[:3], 'front', m[4]) for m in like('Inverted Row')])      # seen from the side, the plates hide the chest
# --- arms
GC = [dict(h=(-.130, -.525, .16)), dict(h=(-.130, -.36, .42)), dict(h=(-.130, -.06, .30)), dict(h=(-.130, -.36, .42))]
ex('Waiter Curl', BI, GC, 3.4, [0, .26, .5, .76], {**SW, 'th': (.1, 1, .15), 'el': (.35, -1, -.5)}, prop='goblet-dumbbell', arm='ik', flow=True, camera=(.85, .2, .9)); W('Kettlebell Goblet Curl')
ex('Landmine Curl', BI, [dict(h=(-.143, -.49, .13), th=(0, .45, -.89)), dict(h=(-.143, -.36, .21), th=(0, .52, -.85)), dict(h=(-.143, -.13, .33), th=(0, .62, -.78)), dict(h=(-.143, -.36, .21), th=(0, .52, -.85))], 3.4, [0, .26, .5, .76], {**SW, 'el': (.4, -1, -.5)}, arm='ik', flow=True, rig='grip', gear=landmine(z=2.05), camera=(1, .22, .8)); W('Kettlebell Goblet Curl')
ex('Overhead Cable Curl', BI, [dict(u=(1, .12, .10), el=(0, -1, -.1), eb=14, tw=6), dict(u=(1, .16, .12), el=(.2, -1, -.1), eb=122, tw=4)], 3.2, REP, {**SW}, root='high', rig='grip', gear=two(1.62, 1.35, 0), camera=(.35, .16, 1), wrong=[M('drop', 'Elbows drop', 'elbows', 'front', add(1, 1, u=(0, -.45, 0))), SHRUG, TEMPO])
ex('Lying Dumbbell Curl', BI, c((.16, -.62, -.42), (.14, -1, -.06), tw=(40, 4)), 3.4, REP, {**lying(0)}, prop='dumbbell', held='LR', gear=lambda g: g.bench(False), **LIE()); W('Dumbbell Incline Curl')
curl('EZ-Bar Curl', prop='ez', keys=c(*U, (0, 0, -1), (0, 0, -1), tw=(14, 14))); W('Barbell Curl')
TB = -1.60
ex('Bodyweight Triceps Extension', 'tr co.6 fd.4', [dict(lean=53, ap=13), dict(lean=66, ap=0)], 3.4, REP, {'h': (.13, .80, 0), 'th': (-1, 0, 0), 'el': (.12, -1, .35), 'pin': (0, 0, TB), 'hf': 0, 'kb': 3, 'ha': 3, 'nod': -2}, root='pin', at='tips', leg='fk', arm='ik', hand='w', soft=True, rig='grip', gear=low_bar(.80), camera=(1, .2, .45), wrong=[SAGP, M('flare', 'Elbows flare out', 'elbows', 'front', put(1, 1, el=(1, -.3, .1))), TEMPO])
over('Standing Barbell Overhead Triceps Extension', None, tw=172, base={'lean': 5}, prop='bar-light'); W('Barbell Skullcrusher', ARCH(-18)); lib.ALL[-1]['wrong'] = [M('flare', 'Elbows flare out', 'elbows', 'front', add(1, 1, u=(.42, 0, 0))), ARCH(-18), TEMPO]
ex('Floor Dips', 'tr fd.5 ch.3', [dict(hip=(0, .360, .0), lean=-61), dict(hip=(0, .195, .0), lean=-64)], 3.0, REP, {'h': (.20, 0, -.42), 'hy': 0, 'el': (.15, .1, -1), 'fw': .07, 'fo': 5, 'fz': .44, 'kn': (.10, 1, .2), 'nod': 22, 'bend': 6}, root='fix', arm='flat', rig='palm-flat', gear=matf(-.85, .85), camera=(1, .22, .5), wrong=[SHRUG, M('hips', 'Only the hips move', 'hips', 'side', put(1, 0, hip=(0, .150, .06), lean=-46)), TEMPO])
# --- cables
ex('Cable Y Raise', 'sd tp.8 rd.6', [dict(uL=(-.35, -1, .85), uR=(-.35, -1, .55), el=(1, -.2, -.5), ebL=36, ebR=5, tw=40), dict(u=(.62, 1, .38), el=(1, -.6, -.4), eb=8, tw=60, sh=(0, .03, 0))], 3.4, REP, {**SW, 'lean': 4}, rig='grip', gear=cross(.28), camera=(.5, .2, 1), wrong=[SHRUG, SWAY, half('Arms stop too low', 'shoulders', .55)])
ER = dict(uR=HIPS['u'], elR=HIPS['el'], ebR=121, twR=40)
ex('Cable External Rotation at 90 Degrees', 'rd ub.6 sd.4', [dict(elL=(0, .10, -1)), dict(elL=(0, -1, .06))], 3.2, REP, {**SPLIT, **ER, 'uL': (1, 0, .22), 'ebL': 90, 'twL': 8}, root='high', rig='grip', gear=lambda g: (lambda p: g.cable(p, g.d_handle('L', p)))(g.tower(1.0, 1.10, x=-.46, back=1)), camera=(-.8, .2, .8), wrong=[M('drop', 'Elbow drops', 'elbows', 'front', add(1, 1, 'L', u=(0, -.5, 0))), ARCH(-18), TEMPO])
wrist('Cable Reverse Wrist Curl', 'fa', 176, None, None, keys=[dict(wr=42), dict(wr=-40)], gear=lambda g: (bench_seat(g), (lambda p: (g.bar(), g.cable(p, lambda i: g.mid(i))))(g.tower(1.05, .20, back=1)))); W('Dumbbell Wrist Extension')
# --- weightlifting
seq('Barbell Clean Pull', 'g h.8 q.8 tp.9 lb.7 ub.5 ca.4', [(0, FLOOR_), (.20, KNEE), (.34, POWER), (.42, EXT), (.50, {**EXT, 'bar': (-.55, .12)}), (.62, TALL), (.80, KNEE)], 3.8, CB, **OL, quick=[(.34, .5)]); lib.ALL[-1]['wrong'] = [m for m in like('Snatch Pull') if 'stiff' not in m[1]]
def blocks(g): y = min(b[1] for b in g.bars) - .225; [g.box([s * .60, y / 2, g.bars[0][2]], [.26, y, .56], WOOD, .012) for s in (-1, 1)]
seq('Snatch from Blocks', SM_, [(0, SK), (.10, SK), (.19, SP), (.245, SE), (.295, SHI), (.35, {**TURN, 'drop': .14, 'lean': 10}), (.42, soh(.27, 20, -.12)), (.49, soh(.275, 20, -.12)), (.64, soh()), (.75, soh()), (.86, DOWNS), (.93, ST_)], 5.4, SN, **OL, quick=[(.19, .42)], gear=blocks); W('Hang Snatch')
# --- for the heart
run('Butt Kicks', .66, 'h ca.9 q.6 g.4', L=.06, B=.10, duty=.40, lift=.46, kick=.62, heel=62, toe=16, lean=5, arms=26, bounce=.014, low=.014, base=dict(kn=(.06, -.35, 1))); W(M('lean', 'Chest falls forward', 'torso', 'side', add(1, 1, lean=20, nod=-6)), *like('Long Run')[1:])
UPR, DNR = dict(u=(1, .30, .10), eb=10, tw=60), dict(u=(.16, -1, .10), eb=20, tw=80)
ex('Side Steps with Arm Reach', 'ab.8 q.6 sd.7 ca.4', [{**xs(-.20, .02), **DNR}, {**xs(-.20, .42), **UPR}, {**xs(.20, .42), **DNR}, {**xs(-.24, .42), **UPR}], 2.8, [0, .25, .5, .75], {'fo': 6, 'kn': (.25, 0, 1), 'drop': .02, 'lean': 4, 'el': (0, -.2, -1)}, flow=True, root='high', rig='palm', lift=.05, camera=(.3, .16, 1), fast=80, wrong=[M('knees', 'Knees cave in', 'knees', 'front', add(1, 1, kn=(-.6, 0, 0), drop=.03)), SHRUG])
def recumbent():
    BBR = V(0, .43, .605); C0 = .092
    def f(p):
        ft = lambda q: dict(fz=float(BBR[2] - .05 + C0 * np.sin(2 * np.pi * q)), fy=float(BBR[1] - .10 + C0 * np.cos(2 * np.pi * q)), fp=-52 - 10 * float(np.sin(2 * np.pi * q)))
        return {**{k + 'L': v for k, v in ft(p).items()}, **{k + 'R': v for k, v in ft(p + .5).items()}}
    def g_(g):
        S = g.S; ped = lambda i, k: g.sole(k, i, .020, .06); bb = np.mean([ped(i, k) for i in range(g.n) for k in 'LR'], 0) * V(0, 1, 1); hp = g.at('hips'); seat = hp + V(0, -.125, .06); up = unit((g.at('shoulderL') + g.at('shoulderR')) / 2 - hp); n = unit(V(0, -up[2], up[1])); back = hp + up * .30 + n * (np.sort((g.skin(('chest',)) - hp) @ n)[4] - .030)
        g.box([0, .03, -.55 * S], [.52, .06, .08]); g.box([0, .03, bb[2] + .16], [.52, .06, .08]); g.beam([0, .06, -.55 * S], [0, .06, bb[2] + .16], .08); g.beam([0, .06, seat[2] - .04], seat - V(0, .06, .04), .07)
        g.slab(seat, UP_, (.42, .36, .08)); g.slab(back, n, (.40, .52, .08)); g.beam(seat - V(0, .06, .12), back - n * .06, .05)
        g.box([0, (bb[1] + .10) / 2 + .03, bb[2] + .10], [.16, bb[1] + .06, .46], FRAME, .05); g.beam([0, bb[1], bb[2] + .24], [0, 1.02 * S, bb[2] + .16], .05); g.box([0, 1.06 * S, bb[2] + .13], [.34, .22, .05], DARK, .02); g.box([0, 1.06 * S, bb[2] + .103], [.24, .13, .008], 0x6FA8C9, .004)
        for s, k in ((-1, 'L'), (1, 'R')):
            h = g.grip(k, 0); g.tube(h - V(0, .03, .07), h + V(0, .03, .07), .015, RUBBER); g.beam([s * .20, seat[1] - .03, h[2]], h - V(0, .03, .07) + V(0, 0, .02), .028)
            pd = lambda i, k=k, s=s: ped(i, k) * V(0, 1, 1) + V(s * .11, 0, 0); g.move(1, .030, .018, STEEL, lambda i, s=s: bb + V(s * .11, 0, 0), pd); g.rod(pd, lambda i, k=k: ped(i, k), .009, STEEL); g.move(1, .10, .020, DARK, lambda i, k=k: g.sole(k, i, .020, .01), lambda i, k=k: g.sole(k, i, .020, .105))
    ex('Recumbent Bike', 'q g.8 h.7 ca.6', [f(j / 16) for j in range(16)], .95, None, dict(fw=.068, fo=3, kn=(.08, 1, .2), hip=(0, .50, -.26), lean=-24, bend=3, nod=10, h=(.27, .52, -.20), th=(0, .4, 1), el=(.5, -.2, -1)), flow=True, root='fix', fast=95, arm='ik', hand='w', soft=True, rig='grip', gear=g_, camera=(1, .16, .5))
recumbent(); W('Steady State Ride')
