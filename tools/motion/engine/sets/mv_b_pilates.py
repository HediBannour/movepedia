"""Pilates mat work. Written for Movepedia."""
from lib import *
from mistakes import M, TEMPO, add, each, half, num, put, slouch
from sets.m_core import matf
from sets.q_mobility import SLOW
from sets.mv_a_yoga import ARCH, FAR, INV, NECK, ROUND, SHRUG, SIDECAM, WIDE
from gear import BLUE
MAT = matf(-1.2, 1.1); BACK = dict(root='rest', on=('pelvis', 'chest'), leg='fk', lf='w', af='c', rig='palm', gear=MAT, camera=(1, .26, .5)); SEAT = {**BACK, 'on': ('pelvis', 'thigh')}
LOWB = lambda a=-18: M('arch', 'Lower back lifts off the floor', 'back', 'side', add(1, .5, bend=a, lean=4, nod=10))
KNEEB = M('knees', 'Knees bend', 'knees', 'side', add(1, .2, kb=36)); PULL = M('neck', 'Pulling on the neck', 'neck', 'side', add(1, .2, nod=30)); SWING = M('swing', 'Body swings to help', 'back', 'side', add(1, 0, lean=12))
LOW = dict(u=(.24, -1, .02), el=(1, 0, -.2), eb=6, tw=172); CURL = dict(lean=-86, bend=36, nod=10)
def p(name, m, keys, sec, times=REP, base={}, mode=BACK, wrong=(), **kw): ex(name, m, keys, sec, times, {'nod': 4, 'ha': 1, 'ap': 26, **base}, **{'above': .003, **mode, 'wrong': list(wrong), **kw})
p('Pilates Hundred', 'co hf.6 tr.3', [dict(u=(.20, -1, .30)), dict(u=(.20, -1, .52))], .8, [0, .5], {**CURL, **LOW, 'hf': 134, 'kb': 4}, wrong=[LOWB(), NECK(26, 'Chin is pulled to the chest')], flow=True)
LIE_ = dict(lean=-90, bend=0, nod=2, hf=91, kb=3)
p('Pilates Roll-Up', 'co hf.5 h.3', [dict(LIE_, u=(.10, 1, .22)), dict(LIE_, lean=-80, bend=42, nod=16, u=(.08, .35, 1)), dict(LIE_, lean=-28, bend=48, nod=16, u=(.08, .10, 1)), dict(LIE_, lean=30, bend=44, nod=14, hf=96, kb=11, u=(.06, 1.0, .62))], 6.4, [(0, 0), (.04, 0), (.17, 1), (.30, 2), (.44, 3), (.54, 3), (.68, 2), (.82, 1), (.96, 0), (1, 0)], {'el': (1, -.2, 0), 'eb': 6, 'tw': 90, 'ap': 4}, mode=SEAT, wrong=[SWING, M('flat', 'Back stays flat', 'back', 'side', each(lambda k, x: k.update(lean=float(k['lean']) + .5 * float(k['bend']), bend=.1 * float(k['bend'])))), TEMPO])
p('Pilates Neck Pull', 'co hf.5 h.4', [dict(LIE_), dict(LIE_, lean=-80, bend=42, nod=14), dict(LIE_, lean=-28, bend=48, nod=12), dict(LIE_, lean=22, bend=44, nod=10, hf=96, kb=11)], 6.4, [(0, 0), (.04, 0), (.17, 1), (.30, 2), (.44, 3), (.54, 3), (.68, 2), (.82, 1), (.96, 0), (1, 0)], {**HEAD, 'ap': 4, 'ha': 7}, mode=SEAT, wrong=[PULL, SWING, TEMPO])
CIR = lambda hf, ha, s='L': {'hf' + s: hf, 'ha' + s: ha}
p('Pilates Single-Leg Circles', 'hf co.8 ad.6 ab.5', [CIR(196, 0), CIR(176, -14), CIR(140, 0), CIR(170, 24)], 3.0, None, {**LIE_, **LOW, 'kb': 4, 'u': (.24, -.07, 1)}, flow=True, af='w', wrong=[M('open', 'Hips roll open', 'hips', 'home', add(1, 0, pturn=14)), KNEEB])
# where the hips are (z) is where the back rolls without sliding
def tuck(a, z, ha=5): return dict(lean=a, hip=(0, 0, z), hf=125 - a, kb=132, bend=46, nod=20, ha=ha)
HUG = dict(u=(.20, -.62, 1), el=(1, -.1, .1), eb=48, tw=110)
p('Pilates Rolling Like a Ball', 'co lb.4 hf.4', [tuck(-24, .10), tuck(-82, .032), tuck(-126, -.046), tuck(-82, .032)], 2.8, None, HUG, flow=True, wrong=[M('neck', 'Head is thrown back', 'neck', 'side', add(1, .5, nod=-44)), M('flat', 'Back stays straight', 'back', 'side', add(1, 1, bend=-34, lean=12))])
p('Pilates Seal', 'co ad.4 hf.4', [tuck(-28, .10, 26), tuck(-82, .042, 26), tuck(-126, -.043, 26), tuck(-82, .042, 26)], 3.0, None, {**HUG, 'u': (-.02, -.62, 1), 'eb': 40, 'hr': 16}, flow=True, wrong=[M('neck', 'Head is thrown back', 'neck', 'side', add(1, .5, nod=-44)), M('flat', 'Back stays straight', 'back', 'side', add(1, 1, bend=-34, lean=12))])
KNEEH = dict(u=(.10, -.70, 1), el=(1, -.3, 0), eb=52, tw=110)
p('Pilates Single-Leg Stretch', 'co hf.6 ob.4', [dict(hfL=196, kbL=116, hfR=126, kbR=4), dict(hfR=196, kbR=116, hfL=126, kbL=4)], 2.6, [(0, 0), (.08, 0), (.44, 1), (.58, 1), (.94, 0), (1, 0)], {**CURL, **KNEEH}, wrong=[LOWB(), NECK(26, 'Chin is pulled to the chest'), TEMPO])
p('Pilates Double-Leg Stretch', 'co hf.7 fd.3', [dict(hf=196, kb=116, **KNEEH), dict(hf=132, kb=4, u=(.12, 1, .50), el=(1, -.2, .2), eb=6, tw=90)], 3.8, REP, CURL, wrong=[LOWB(), NECK(26, 'Chin is pulled to the chest'), M('half', 'Legs drop', 'hips', 'side', add(1, 0, hf=-26))])
p('Pilates Scissors', 'co hf.7 h.5', [dict(hfL=196, hfR=122), dict(hfR=196, hfL=122)], 2.2, [(0, 0), (.08, 0), (.44, 1), (.58, 1), (.94, 0), (1, 0)], {**CURL, 'kb': 4, 'u': (.10, .10, 1), 'el': (1, -.2, 0), 'eb': 18, 'tw': 90}, wrong=[KNEEB, LOWB(), NECK(26, 'Chin is pulled to the chest')])
p('Pilates Lower and Lift', 'co hf.8', [dict(hf=182), dict(hf=128)], 3.6, REP, {**CURL, **HEAD, 'kb': 4}, wrong=[LOWB(), KNEEB, PULL])
p('Pilates Corkscrew', 'ob co.9 hf.7', [dict(hf=186, ha=0, haL=1), dict(hf=160, haL=20, haR=-18, pturn=-9), dict(hf=132, haL=1, haR=1), dict(hf=160, haL=-18, haR=20, pturn=9)], 4.0, None, {**LIE_, **LOW, 'kb': 4}, flow=True, wrong=[LOWB(), KNEEB, TEMPO])
# rolling the legs over the head
P_ = {'pin': (0, .070, -.45), 'ha': 1, 'ap': 22, 'u': (.24, -1, -.12), 'el': (1, 0, -.2), 'eb': 6, 'tw': 176}
p('Pilates Roll-Over', 'co lb.6 h.4', [dict(lean=-90, bend=0, hf=178, kb=4, nod=2, pin=(0, .046, -.45)), dict(lean=-150, bend=48, hf=256, kb=4, nod=40, pin=(0, .056, -.45)), dict(lean=-168, bend=42, hf=284, kb=4, nod=54)], 5.2, [(0, 0), (.06, 0), (.28, 1), (.46, 2), (.54, 2), (.72, 1), (.94, 0), (1, 0)], {**P_, 'u': (.24, -.09, 1)}, mode={**INV, 'af': 'w'}, wrong=[KNEEB, TEMPO])
p('Pilates Jackknife', 'co g.6 lb.6', [dict(lean=-90, bend=0, hf=178, kb=4, nod=2, pin=(0, .046, -.45)), dict(lean=-150, bend=48, hf=256, kb=4, nod=40, pin=(0, .056, -.45)), dict(lean=-172, bend=40, hf=196, kb=4, nod=56)], 5.4, [(0, 0), (.06, 0), (.28, 1), (.46, 2), (.56, 2), (.74, 1), (.94, 0), (1, 0)], {**P_, 'u': (.24, -.09, 1)}, mode={**INV, 'af': 'w'}, wrong=[KNEEB, M('half', 'Hips stop too low', 'hips', 'side', add(1, .2, lean=20, bend=8))])
# --- sitting
SITL = dict(hf=96, kb=10, ha=16, ap=-2, lean=0)
p('Pilates Spine Stretch Forward', 'h lb.8 co.5', [dict(u=(.10, -.10, 1)), dict(lean=8, bend=50, nod=24, u=(.10, -.18, 1))], 4.8, SLOW, {**SITL, 'el': (1, -.3, 0), 'eb': 6, 'tw': 170}, mode=SEAT, af='w', wrong=[M('hips', 'Hips bend', 'hips', 'side', add(1, 0, lean=26, bend=-30)), KNEEB])
SAW = dict(twist=50, lean=22, bend=42, nod=12, uL=(-.62, -.42, .75), uR=(.55, .10, -1), look=8)
p('Pilates Saw', 'ob h.6 lb.6', [dict(), SAW, dict(), mirror(SAW)], 6.4, [(0, 0), (.04, 0), (.20, 1), (.30, 1), (.46, 0), (.54, 2), (.70, 3), (.80, 3), (.96, 0), (1, 0)], {**SITL, 'ha': 20, **WIDE}, mode=SEAT, af='w', wrong=[M('hips', 'Hips lift to help', 'hips', 'front', add(1, 0, pside=9)), FAR()])
p('Pilates Spine Twist', 'ob co.6 lb.5', [dict(twist=40, look=12), dict(twist=-40, look=-12)], 4.4, REP, {**SITL, 'ha': 2, **WIDE}, mode=SEAT, af='c', camera=(.6, .3, 1), wrong=[M('arms', 'Only the arms move', 'torso', 'home', each(lambda k, x: k.update(twist=.2 * num(k['twist'])))), slouch(28, 1.)])
p('Pilates Open-Leg Rocker', 'co hf.6 h.5', [dict(lean=-36, hf=138, hip=(0, 0, .08)), dict(lean=-84, hf=188, hip=(0, 0, .010)), dict(lean=-122, hf=228, hip=(0, 0, -.076)), dict(lean=-84, hf=188, hip=(0, 0, .010))], 3.0, None, {'bend': 32, 'nod': 16, 'ha': 20, 'kb': 6, 'ap': 24, 'u': (.32, .10, 1), 'el': (1, -.2, 0), 'eb': 5, 'tw': 90}, flow=True, wrong=[M('neck', 'Head is thrown back', 'neck', 'side', add(1, .5, nod=-30)), KNEEB])
TEAS = dict(lean=-44, bend=4, hf=134, kb=4, u=(.08, -.05, 1))
p('Pilates Teaser', 'co hf.9 q.5', [dict(LIE_, u=(.10, 1, .24)), dict(lean=-78, bend=34, hf=116, kb=4, nod=14, u=(.08, .5, 1)), TEAS], 5.4, [(0, 0), (.06, 0), (.22, 1), (.42, 2), (.60, 2), (.78, 1), (.95, 0), (1, 0)], {'ha': -1.5, 'el': (1, -.2, 0), 'eb': 6, 'tw': 90, 'nod': 8}, mode=SEAT, wrong=[SWING, KNEEB, ROUND(30)])
p('Pilates Hip Twist', 'ob co.9 hf.8', [dict(hf=140, haL=0, haR=0), dict(hf=128, haL=22, haR=-20, pturn=-8), dict(hf=112, haL=0, haR=0), dict(hf=128, haL=-20, haR=22, pturn=8)], 4.2, None, {'lean': -40, 'bend': -2, 'kb': 4, 'nod': 6, 'h': (.24, 0, -.74), 'el': (.3, 0, -1), 'hy': 140}, mode=SEAT, flow=True, arm='flat', rig='palm-flat', wrong=[ROUND(30), KNEEB])
# --- on the stomach
PR = dict(root='rest', on=('pelvis',), leg='fk', gear=matf(-1.2, .85), camera=SIDECAM, rig='palm'); PB = dict(hf=-2, kb=3, ap=62, ha=3)
p('Pilates Single-Leg Kick', 'h g.5 lb.4', [dict(kbL=6, kbR=108), dict(kbR=6, kbL=108)], 2.4, [(0, 0), (.08, 0), (.44, 1), (.58, 1), (.94, 0), (1, 0)], {**PB, 'lean': 84, 'bend': -21, 'nod': -6, 'ap': 40, 'u': (.12, -1, .12), 'el': (.05, 0, -1), 'eb': 92, 'tw': 180}, mode=PR, af='w', wrong=[SHRUG, ARCH(-14), TEMPO])
p('Pilates Double-Leg Kick', 'h lb.8 g.7 ub.6', [dict(kb=96, uL=(.10, -.81, -.37), uR=(.11, -.77, -.47), ebL=80, ebR=92, el=(1, -.1, .2)), dict(kb=4, hf=-13, bend=-28, nod=-6, u=(.02, -1, -.55), eb=8, el=(1, 0, -.2))], 3.4, REP, {**PB, 'lean': 89, 'bend': -4, 'tw': 120, 'ap': 50}, mode=PR, af='c', wrong=[NECK(-30, 'Head is thrown back'), ARCH(-12), TEMPO])
UPD = lambda s: {f'u{s}': (.14, 1, -.22), f'hf{"R" if s == "L" else "L"}': -14}; DND = lambda s: {f'u{s}': (.14, 1, -.02), f'hf{"R" if s == "L" else "L"}': -4}
p('Pilates Swimming', 'lb g.9 h.6 ub.6', [{**UPD('L'), **DND('R')}, {**UPD('R'), **DND('L')}], .9, [0, .5], {**PB, 'lean': 87, 'bend': -18, 'nod': -4, 'el': (1, 0, .2), 'eb': 6, 'tw': 176}, mode=PR, af='c', flow=True, wrong=[NECK(-30, 'Head is thrown back'), M('knees', 'Knees bend', 'knees', 'side', add(1, 1, kb=34))])
p('Pilates Heel Beats', 'g h.6 ad.6 lb.5', [dict(ha=1), dict(ha=11)], .8, [0, .5], {**PB, 'hf': -13, 'ar': 22, 'lean': 89, 'bend': -4, 'nod': -9, 'u': (1, .62, 0), 'el': (.6, -1, 0), 'eb': 122, 'tw': 172, 'wr': -6}, mode=PR, af='c', flow=True, above=.035, wrong=[ARCH(-14), M('knees', 'Knees bend', 'knees', 'side', add(1, 1, kb=34))])
# --- on the side: head to -x, face to the camera
SI = {**SIDELIE, 'hf': 12, 'kb': 3, 'haL': 5, 'haR': -11, 'ap': 22, 'floor': .012}; SID = dict(root='rest', af='c', own=ONSIDE, on=('pelvis', 'chest', 'thighL'), leg='fk', rig='palm', camera=(.35, .35, 1), gear=lambda g: g.box([.10, .006, .10], [2.0, .012, 1.0], BLUE, .005))
ROLLB = M('roll', 'Hips roll back', 'hips', 'home', add(1, .2, pturn=-20))
p('Pilates Side Kick', 'g hf.8 ab.6 ob.5', [dict(hfR=-14), dict(hfR=62)], 2.6, [0, .5], {**SI, 'haR': 7}, mode=SID, flow=True, wrong=[ROLLB, KNEEB])
p('Side-Lying Leg Raise', 'ab g.6 ob.3', [dict(haR=-11), dict(haR=42)], 2.8, REP, SI, mode=SID, wrong=[ROLLB, half('Leg stops halfway', 'hips', .45, 'front'), TEMPO])
p('Pilates Side-Lying Leg Circles', 'ab g.8 hf.4', [dict(hfR=12, haR=20), dict(hfR=25, haR=10), dict(hfR=12, haR=2), dict(hfR=-2, haR=10)], 1.6, None, SI, mode=SID, flow=True, wrong=[ROLLB, KNEEB])
p('Side-Lying Double Leg Lift', 'ob ad.6 ab.5', [dict(), dict(haL=-15, haR=8, side=-7)], 2.8, REP, {**SI, 'hR': (-.36, 0, .32), 'hyR': 30, 'elR': (.2, .8, -.5)}, mode={**SID, 'armR': 'flat', 'rig': 'palm-flat'}, wrong=[ROLLB, KNEEB, TEMPO])
