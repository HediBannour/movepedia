"""More shoulder presses, raises, shrugs and rotations, by the names that people look for. Written for Movepedia."""
from lib import *
from extra import *
import numpy as np
from mistakes import M as MK, TEMPO, add, arch, each, half, num, shrug as SHR, swing
from sets.a_squat import UP_, smith
from sets.h_press import STAND, SITP, PB, OHP, NECK, DBO, NEO, KBO, REST, IN, NEU, SP, bar_ohp, db_ohp, push, onearm, both, low_two, seat_back, under as under_feet
from sets.i_raise import SW, SEATB, bench_seat, LA, LB, FA, FB, UA, UB, UM, PRONEI, PIK, RM, RO, R1, raise_, shrug, cross, SB, SBK
from sets.k_rows import KN, KNEEL
from sets.m_core import matf
from sets.n_power import seq
from sets.q_mobility import HK, HKM
OP, DP, AP = faults('Barbell Overhead Press'), faults('Standing Dumbbell Overhead Press'), 'Arnold Press'
SEAT = dict(base=SITP, root='fix', gear=PB); LAT, FRO, REARF, UPR, SHF = (faults(n) for n in ('Dumbbell Lateral Raise', 'Dumbbell Front Raise', 'Dumbbell Rear Delt Fly', 'Barbell Upright Row', 'Barbell Shrug'))
FLOORSIT = dict(base=dict(hip=(0, .105, 0), lean=0, hf=90, kb=5, ha=14, ap=-8), root='fix', leg='fk', lf='w', gear=lambda g: g.mat(-.4, 1.25))
# --- barbell
DIP = dict(drop=.075, lean=4)
push('Barbell Push Press', [OHP[0], {**OHP[0], **DIP}, OHP[1]], 'bar', arm='bar', barf='front2', base=dict(gw=.152), wrong=[arch(), OP[1], OP[2]])
push('Behind-the-Neck Push Press', [NECK[0], {**NECK[0], **DIP, 'lean': 2}, NECK[1]], 'bar', arm='bar', barf='back2', base=dict(gw=.215), wrong=[arch(), OP[1], TEMPO])
bar_ohp('Seated Behind-the-Neck Press', keys=NECK, barf='back2', wrong=OP[:2], base={**SITP, 'lean': 3, 'gw': .215}, root='fix', gear=lambda g: seat_back(g, high=.32))      # a low back rest: the bar comes down behind the neck
bar_ohp('Smith Machine Overhead Shoulder Press', gear=smith, keys=[dict(bar=(.03, .105), el=(.35, -1, .45)), dict(bar=(.66, .105), el=(1, -.4, .3), sh=(-.004, .03, 0))], prop='bar-heavy', root='high', wrong=OP[:2])
bar_ohp('Smith Machine Behind-the-Neck Press', gear=lambda g: (PB(g), smith(g)), keys=[dict(bar=(.03, .0), el=(.6, -1, -.1)), dict(bar=(.61, .0), el=(1, -.4, .1), sh=(-.004, .03, 0))], base={**SITP, 'lean': 3, 'gw': .215}, barf='back2', root='fix', prop='bar-heavy', wrong=OP[:2])
ex('Overhead Pin Press', SP + ' co.4', [dict(bar=(.26, .035), el=(.7, -1, .4)), OHP[1]], 3.6, (.10, .44, .52, .92), {**STAND, 'th': IN, 'gw': .152}, prop='bar', arm='bar', barf='front2', rig='overhead', gear=pins, load=.2, wrong=[arch(), TEMPO, OP[2]])
DEEP = dict(drop=.262, lean=22, hip=(0, 0, -.02)); SQF = dict(fw=.115, fo=24, kn=(.5, 0, 1))
bar_ohp('Sotts Press', 'fd sd.8 tr.8 ub.6 q.5 co.5', keys=[{**OHP[0], **DEEP}, {**OHP[1], **DEEP, 'lean': 15}], base={**SQF, 'gw': .165}, prop='bar-empty', sec=4.0, load=.35, wrong=[MK('heels', 'Heels come off the floor', 'feet', 'side', add(1, 1, fp=20)), MK('lean', 'Torso tips forward', 'torso', 'side', add(1, .6, lean=16)), OP[1]])
def log(g):
    """A strongman log: two grips inside a thick beam."""
    m = g.mid; h = abs(g.grip('L', 0)[0] - g.grip('R', 0)[0]) / 2; ax = lambda i: V(1, 0, 0)
    g.move(0, .27, .27, WOOD, lambda i: m(i) - ax(i) * (h - .07), lambda i: m(i) + ax(i) * (h - .07))
    for s, k in SIDES:
        a, b = h + .07, h + .34; g.move(0, .27, .27, WOOD, lambda i, s=s: m(i) + ax(i) * s * a, lambda i, s=s: m(i) + ax(i) * s * b); g.move(1, .05, .22, WOOD, lambda i, s=s: m(i) + ax(i) * s * (h - .07) + V(0, 0, .105), lambda i, s=s: m(i) + ax(i) * s * a + V(0, 0, .105)); g.handle(k, .10, STEEL)
        g.move(0, .05, .05, STEEL, lambda i, s=s: m(i) + ax(i) * s * b, lambda i, s=s: m(i) + ax(i) * s * (b + .20)); g.move(0, .40, .40, RUBBER, lambda i, s=s: m(i) + ax(i) * s * (b + .03), lambda i, s=s: m(i) + ax(i) * s * (b + .11))
LG = dict(bar=(.055, .165), el=(.45, -1, .55), lean=-7)
push('Log Press', [LG, {**LG, **DIP, 'lean': -4}, dict(bar=(.66, .0), el=(.8, -.4, .6), sh=(-.004, .03, 0))], None, arm='bar', barf='front2', base=dict(gw=.128, th=(0, .25, -1)), gear=log, wrong=[arch(), OP[1], TEMPO]); ALL[-1]['rig'] = 'overhead'
def viking(g):
    """Two arms that turn about a low axle in front, with the plates between the axle and the hands."""
    z = g.mid(0)[2] + 1.45; y = .95 * g.S
    for s, k in SIDES:
        x = abs(g.grip(k, 0)[0]) + .10; P = V(s * x, y, z); h = lambda i, k=k, s=s: V(s * x, *g.grip(k, i)[1:]); g.move(1, .05, .05, FRAME, lambda i, P=P: P, lambda i, h=h, P=P: h(i) + unit(h(i) - P) * .10); g.rod(h, lambda i, k=k: g.grip(k, i), .016, RUBBER); g.handle(k, .06); q = lambda i, h=h, P=P: h(i) * .62 + P * .38
        g.move(0, .40, .40, RUBBER, lambda i, q=q, s=s: q(i) + V(s * .04, 0, 0), lambda i, q=q, s=s: q(i) + V(s * .11, 0, 0)); g.beam([s * x, 0, z], [s * x, y + .06, z], .07); g.box([s * x, .03, z - .1], [.08, .06, .9])
    g.beam([-x, .10, z], [x, .10, z], .06); g.tube([-x, y, z], [x, y, z], .025, DARK)
ex('Viking Press', 'fd sd.8 tr.8 q.4 co.4', [dict(h=(.06, .05, .20), el=(.2, -1, .4)), dict(h=(.05, .60, .20), el=(.7, -.4, .8), sh=(-.004, .03, 0))], 3.2, REP, {**STAND, 'fz': -.03, 'th': NEU}, arm='ik', rig='overhead', load=.15, gear=viking, wrong=[arch(), OP[1], TEMPO])
# --- dumbbells
vary(AP, 'Seated Arnold Press', **SEAT); vary(AP, 'Kettlebell Arnold Press', prop='kettlebell-rack', held='LR')
db_ohp('Seated Alternating Dumbbell Press', keys=[both(DBO[0], DBO[0]), both(DBO[1], DBO[0]), both(DBO[0], DBO[1])], sec=5.4, wrong=DP[:2], **SEAT); ALL[-1]['spec']['times'] = ALT
SEE = [(0, 0), (.05, 0), (.45, 1), (.55, 1), (.95, 0), (1, 0)]
def seesaw(name, k, **kw): db_ohp(name, SP + ' ob.4 co.4', keys=[both(k[1], k[0]), both(k[0], k[1])], sec=3.6, wrong=[MK('side', 'Torso sways from side to side', 'torso', 'front', each(lambda q, x: q.update(side=-13 + 26 * x))), arch(), TEMPO], **kw); ALL[-1]['spec']['times'] = SEE
seesaw('Dumbbell Seesaw Press', DBO); seesaw('Kettlebell Seesaw Press', KBO, prop='kettlebell-rack')
db_ohp('Dumbbell Z Press', SP + ' co.6', keys=NEO, th=NEU, wrong=[MK('back', 'Back rounds', 'back', 'side', add(1, .8, lean=-12, bend=22)), OP[1]], **FLOORSIT); db_ohp('Kettlebell Z Press', SP + ' co.6', keys=KBO, prop='kettlebell-rack', wrong=[MK('back', 'Back rounds', 'back', 'side', add(1, .8, lean=-12, bend=22)), OP[1]], **FLOORSIT)
WPR = [dict(h=(.235, .03, .03), el=(.35, -1, .05)), dict(h=(.12, .60, .01), el=(1, -.5, .2), sh=(-.004, .02, 0))]
db_ohp('Dumbbell W Press', 'sd fd.9 tr.7 ub.4', keys=WPR, wrong=[arch(), OP[1], TEMPO])
def kneeling(name, keys, m=SP + ' co.5 g.3', **kw): db_ohp(name, m, keys=keys, wrong=[arch(), OP[1]], **{**KNEEL, 'gear': matf(-.75, .45), 'base': {**{k: v for k, v in STAND.items() if k != 'drop'}, **KN}, **kw})
kneeling('Tall-Kneeling Dumbbell Press', DBO); kneeling('Tall-Kneeling Kettlebell Press', KBO, prop='kettlebell-rack')
db_ohp('Half-Kneeling Dumbbell Press', SP + ' co.6 ob.5 g.3', keys=onearm(NEO), th=NEU, base={**HK, **REST}, held='L', arm='fk', armL='ik', root='fix', gear=HKM, camera=(-.7, .2, 1), wrong=[arch(), MK('side', 'Leaning to one side', 'torso', 'front', add(1, 0, side=-16)), OP[1]])
def dipped(k): a, b = onearm(k); return [a, {**a, **DIP}, b]
FAT = [dict(h=(.09, .16, .10), el=(.3, -1, .5)), dict(h=(.0, .66, .0), el=(.7, -.4, .8), sh=(-.004, .03, 0))]
push('Circus Dumbbell Press', dipped(FAT), 'circus-dumbbell', held='L', arm='fk', armL='ik', base={**REST, 'th': NEU}, wrong=[arch(), MK('side', 'Leaning to one side', 'torso', 'front', add(1, 0, side=-15)), TEMPO])
db_ohp('Javelin Press', SP + ' fa.5 co.5 ob.4', keys=onearm(NEO), th=NEU, base=REST, prop='bar-empty', held='L', arm='fk', armL='ik', wrong=[arch(), MK('side', 'Leaning to one side', 'torso', 'front', add(1, 0, side=-15)), MK('tilt', 'Bar tips forward', 'wrists', 'side', add(1, .4, 'L', th=(0, -.45, 0)))])
# --- kettlebells
KP = [dict(h=(.06, .03, .17), el=(.25, -1, .3), th=(-.7, .1, -.7)), dict(h=(.0, .63, .0), el=(1, -.4, .3), th=(-.9, 0, -.45), sh=(-.004, .03, 0))]
SIDEL = MK('side', 'Leaning to one side', 'torso', 'front', add(1, 0, side=-15))
push('Single-Arm Kettlebell Push Press', dipped(KP), 'kettlebell-rack', held='L', arm='fk', armL='ik', base=REST, wrong=[SIDEL, arch(), TEMPO])
BUP = [dict(h=(.07, .06, .16), el=(.2, -1, .25), th=(-.5, 0, -1)), dict(h=(.0, .63, .0), el=(1, -.4, .3), th=(-.6, 0, -1), sh=(-.004, .03, 0))]
db_ohp('Bottoms-Up Kettlebell Press', 'fd fa.9 sd.7 tr.7 rd.4 co.4', keys=onearm(BUP), prop='kettlebell-up', base=REST, held='L', arm='fk', armL='ik', sec=4.2, wrong=[MK('wrist', 'Wrist bends back', 'wrists', 'side', add(1, 1, 'L', th=(0, .55, 0))), SIDEL, OP[1]])
KR = {**KP[0]}; KL = {**KP[1]}; KDIP = dict(drop=.060, lean=2); KMID = dict(h=(.04, .34, .16), el=(.6, -1, .6), th=(-.8, 0, -.6)); KCAT = {**KL, 'drop': .070, 'lean': 4}; KTOP = {**KL, 'drop': .004, 'lean': 1}
seq('Kettlebell Jerk', 'fd q.9 tr.8 sd.7 g.6 ca.4 co.4', [(0, dict(KR, drop=.004)), (.12, dict(KR, drop=.004)), (.22, {**KR, **KDIP}), (.31, {**KMID, 'drop': -.018, 'fp': 20, 'lean': -1}), (.40, KCAT), (.47, KCAT), (.60, KTOP), (.70, KTOP), (.80, {**KMID, 'drop': .004}), (.89, {**KR, 'drop': .035})], 4.2, {**STAND, 'fw': .085}, quick=[(.22, .40)], prop='kettlebell-rack', held='LR', arm='ik', root='bal', rig='overhead', load=.25, camera=(.9, .22, 1), wrong=[MK('heels', 'Heels come off the floor in the dip', 'feet', 'side', each(lambda k, x: k.update(fpL=num(k['fpL']) + 27, fpR=num(k['fpR']) + 27) if .05 < num(k['drop']) < .065 else None)), arch(), OP[1]])
BT = dict(pside=-60, lean=24, twist=10, hip=(-.02, 0, 0), drop=.030, look=16, nod=-6, uR=(.05, -1, .10), ebR=14)
ex('Kettlebell Bent Press', 'ob fd.8 tr.8 h.5 g.5 co.7 rd.3', [dict(hL=(.10, .02, .12), elL=(.5, -1, -.25)), dict(BT, hL=(.02, .62, .0), elL=(1, -.1, .2)), dict(hL=(.0, .63, .0), elL=(1, -.4, .3))], 7.0, [(0, 0), (.04, 0), (.40, 1), (.46, 1), (.66, 2), (.76, 2), (.96, 0), (1, 0)], dict(fw=.17, foL=2, foR=36, knR=(.6, 0, 1), knL=(.1, 0, 1), uR=(.30, -1, .05), elR=(.4, 0, -1), ebR=12, twR=90, thL=(-.8, 0, -.6)), prop='kettlebell-rack', held='L', arm='fk', armL='ik', root='balx', rig='overhead', load=.1, camera=(.35, .20, 1), wrong=[MK('back', 'Back rounds', 'back', 'home', each(lambda k, x: k.update(bend=30) if num(k['pside']) < -30 else None)), MK('knees', 'Knees bend too much', 'knees', 'home', each(lambda k, x: k.update(drop=.11) if num(k['pside']) < -30 else None)), TEMPO])
# --- cables and bands
db_ohp('Seated Cable Shoulder Press', keys=DBO, prop=None, held=None, base=SITP, root='fix', gear=lambda g: (PB(g), low_two(x=1.0)(g)), wrong=DP[:2])
db_ohp('Band Single-Arm Overhead Press', SP + ' ob.4', keys=onearm(DBO), prop=None, held=None, base=REST, arm='fk', armL='ik', gear=lambda g: (g.wrap(g.underfoot('L'), lambda i: g.grip('L', i), V(-1, 0, .25)), g.handle('L')), wrong=[SIDEL, arch(), OP[1]])
# --- raises to the side
raise_('Kettlebell Lateral Raise', prop='kettlebell', a={**LA, 'eb': 16}, wrong=LAT)
CLA = dict(u=(-.10, -1, .20), el=(.6, 0, -1), eb=14, tw=100)
def crossed(y, front_=.12):
    def g_(g):
        for s, k in ((-1, 'R'), (1, 'L')): p = g.side_tower(s * 1.0, y, g.at('hips')[2] + front_); g.cable(p, g.d_handle(k, p))
    return g_
raise_('Cable Lateral Raise', a=CLA, prop=None, gear=crossed(.18), wrong=LAT, camera=(.45, .24, 1))
raise_('Behind-the-Back Cable Lateral Raise', a=dict(uL=(-.02, -1, -.24), elL=(.6, 0, -1), ebL=16, twL=96), b=R1(LB), base={**SW, 'uR': HIPS['u'], 'elR': HIPS['el'], 'ebR': 92, 'twR': 120}, prop=None, gear=lambda g: (lambda p: g.cable(p, g.d_handle('L', p)))(g.side_tower(.95, .18, g.at('hips')[2] - .45)), camera=(.55, .24, 1), wrong=LAT)
raise_('Bent-Arm Lateral Raise', a=dict(u=(.14, -1, .03), el=(.1, 0, -1), eb=88, tw=92), b=dict(u=(1, -.05, .12), el=(0, .05, -1), eb=88, tw=92), wrong=LAT)
raise_('Partial Lateral Raise', a=dict(u=(.17, -1, .05), el=(.2, 0, -1), eb=10, tw=88), b=dict(u=(.62, -1, .12), el=(.1, -.1, -1), eb=12, tw=90), sec=2.2, times=(.05, .44, .52, .94), wrong=[swing(), SHR(), TEMPO])
PALMUP = dict(u=(1, .0, .14), el=(.0, -.2, -1), eb=12, tw=30)
raise_('Lu Raise', 'sd fd.7 tp.7 ub.4', keys=[dict(LA, tw=60), PALMUP, dict(u=(.20, 1, .04), el=(1, -.2, .1), eb=10, tw=60), PALMUP], sec=4.6, times=[0, .27, .5, .73], flow=True, rig='overhead', wrong=[LAT[0], SHR(), LAT[2]])
raise_('Dumbbell Scaption Raise', 'sd fd.8 ub.4 tp.4', a=dict(u=(.14, -1, .10), el=(.2, 0, -1), eb=10, tw=78), b=dict(u=(.66, .04, .74), el=(.5, -.6, -.6), eb=10, tw=78), wrong=LAT)
IRONC = [dict(u=(.04, .0, 1), el=(1, -.3, 0), eb=9, tw=92), dict(u=(1, .0, .06), el=(0, -.3, -1), eb=11, tw=92)]
raise_('Dumbbell Iron Cross', 'sd fd.9 tp.5 co.4', keys=IRONC, sec=3.8, wrong=[MK('drop', 'Arms sink', 'shoulders', 'front', add(1, .6, u=(0, -.40, 0))), arch(), SHR()])
# --- raises to the front
def turns(a, b): return [{**both(a, a)}, both(b, a), both(a, b)]
raise_('Alternating Dumbbell Front Raise', 'fd sd.4 ch.3', keys=turns(FA, FB), sec=5.2, times=ALT, wrong=FRO); raise_('Seated Dumbbell Front Raise', 'fd sd.4 ch.3', a={**FA, 'u': (.22, -1, .10)}, b=FB, base=SEATB, root='fix', gear=bench_seat, wrong=FRO)
raise_('Single-Arm Cable Front Raise', 'fd sd.4 ch.3 co.3', a=R1({**FA, 'u': (.10, -1, -.06)}), b=R1(FB), base={**SW, 'uR': HIPS['u'], 'elR': HIPS['el'], 'ebR': 92, 'twR': 120}, prop=None, gear=lambda g: (lambda p: g.cable(p, g.d_handle('L', p)))(g.tower(-.62, .16, x=-.24)), wrong=FRO)
raise_('Band Front Raise', 'fd sd.4 ch.3', a=FA, b=FB, prop=None, gear=under_feet, wrong=FRO)
def turned_(a): c, s = np.cos(np.radians(a)), np.sin(np.radians(a)); return dict(hL=(-.185 * (1 - c), .02 + .185 * s, .56), thL=(-s, c, 0), hR=(-.185 * (1 - c), .02 - .185 * s, .56), thR=(s, c, 0))
BUS = [turned_(a) for a in (0, 40, 0, -40)]
def wheel(g):
    """A plate between both hands that turns with them."""
    def at(i): x = unit(g.grip('R', i) - g.grip('L', i)); z = unit(np.cross(x, Y)); return np.stack([x, np.cross(z, x), z], 1), g.mid(i)
    g.carry('plate-front', at)
ex('Bus Driver', 'fd sd.7 ub.4 fa.4 co.3', BUS, 3.6, None, {**SW, 'el': (1, -.5, -.3)}, arm='ik', rig='grip', gear=wheel, flow=True, camera=(.7, .22, 1), wrong=[MK('drop', 'Arms sink', 'shoulders', 'side', each(lambda k, x: k.update(hL=num(k['hL']) + V(0, -.20, -.02), hR=num(k['hR']) + V(0, -.20, -.02)))), arch(), TEMPO])
# --- back of the shoulder
APART = [dict(u=(.10, .02, 1), el=(1, -.4, 0), eb=7, tw=172), dict(u=(1, .02, .02), el=(.0, -.4, -1), eb=7, tw=172)]
def between(g): g.wrap(lambda i: g.grip('L', i), lambda i: g.grip('R', i), lambda i: g.M[i][1][:, :3] @ Z, .030); [g.handle(k, .045, BAND) for k in 'LR']
ex('Band Pull-Apart', 'rd ub.9 tp.5', APART, 2.8, REP, {**SW}, rig='grip', gear=between, camera=(.7, .24, 1), wrong=[SHR(), arch(), half('Hands stop too early', 'shoulders', .5)])
ex('Cable Reverse Fly', RM, [dict(uL=(-.42, .10, 1), uR=(-.42, -.10, 1), el=(1, -.4, 0), eb=12, tw=92), dict(u=(1, -.02, -.02), el=(0, -.6, -1), eb=16, tw=92)], 3.4, REP, {**SW, 'lean': 3}, rig='grip', gear=cross(1.42), camera=(.5, .26, 1), wrong=[SHR(), MK('lean', 'Torso leans back', 'torso', 'side', add(1, 0, lean=-14)), half('Hands stop too early', 'shoulders', .5)])
ex('Bent-Over Cable Rear Delt Fly', RM, [dict(uL=(-.34, .02, 1), uR=(-.34, -.14, 1), el=(1, -.2, 0), eb=14, tw=6), dict(u=(1, -.04, .05), el=(0, -.2, -1), eb=18, tw=6)], 3.4, REP, {**SW, 'lean': 74, 'drop': .055}, af='c', rig='grip', gear=lambda g: [(lambda p, k: g.cable(p, g.d_handle(k, p)))(g.side_tower(s * 1.05, .16, g.at('shoulderR')[2]), k) for s, k in ((-1, 'R'), (1, 'L'))], camera=(.75, .28, 1), wrong=REARF)
ARMSF = dict(u=(.04, .05, 1), el=(1, 0, -.1), eb=8, tw=60)
def incline(name, m, up_, **kw): ex(name, m, [ARMSF, up_], 3.2, REP, PRONEI, prop='dumbbell-small', held='LR', wrong=[SHR(), swing(8), half('Arms stop too low', 'shoulders', .5)], **PIK)
incline('Incline Dumbbell Y Raise', 'tp rd.8 sd.7 ub.7', dict(u=(.42, .92, .02), el=(1, .3, -.3), eb=8, tw=88)); incline('Incline Dumbbell T Raise', 'ub rd.9 tp.7', dict(u=(1, .04, -.02), el=(.0, -.3, -1), eb=8, tw=10))
# lying face down, small lifts
PR = {'lean': 90, 'hip': (0, .110, 0), 'nod': -4, 'hf': -90, 'kb': 3, 'ap': 60, 'ha': 3}; PRK = dict(root='rest', on=('pelvis', 'chest'), af='c', leg='fk', lf='w', rig='palm', above=.003, gear=matf(-1.35, 1.25), camera=(1, .35, .5))
def prone(name, m, a, b): ex(name, m, [dict(a, bend=0), dict(b, bend=-7)], 3.6, REP, PR, wrong=[MK('neck', 'Head is thrown back', 'neck', 'side', add(1, .6, nod=-30)), MK('arch', 'Lower back arches too much', 'back', 'side', add(1, 0, bend=-18)), SHR()], **PRK)
prone('Prone Y Raise', 'tp ub.8 rd.7 lb.4', dict(u=(.45, .92, .06), el=(1, .3, -.2), eb=5, tw=88), dict(u=(.45, .92, -.26), el=(1, .3, -.2), eb=5, tw=88)); prone('Prone T Raise', 'ub rd.9 tp.7 lb.4', dict(u=(1, .04, .06), el=(0, -.3, -1), eb=5, tw=8), dict(u=(1, .04, -.24), el=(0, -.3, -1), eb=5, tw=8))
prone('Prone I Raise', 'tp ub.7 rd.6 lb.5', dict(u=(.12, 1, .06), el=(1, .2, -.2), eb=5, tw=90), dict(u=(.12, 1, -.26), el=(1, .2, -.2), eb=5, tw=90)); prone('Prone W Raise', 'ub rd.9 tp.6 lb.4', dict(u=(1, -.62, .06), el=(.35, -1, .05), eb=96, tw=176), dict(u=(1, -.70, -.26), el=(.35, -1, .15), eb=100, tw=176))
# --- upright rows, shrugs
raise_('Band Upright Row', UM, UA, UB, prop=None, gear=under_feet, wrong=UPR); raise_('Smith Machine Upright Row', UM, dict(bar=(-.585, .245), el=(1, 0, -.15)), dict(bar=(-.27, .245), el=(1, .55, -.1)), base={**SW, 'gw': .15, 'th': (-1, 0, 0)}, prop='bar-heavy', held=None, arm='bar', barf='sh', gear=smith, root='high', wrong=[MK('high', 'Elbows go too high', 'elbows', 'home', add(1, 0, bar=(.12, 0), el=(0, .35, 0)))] + [m for m in UPR if m[0] != 'high'])
def shrug_frame(g):
    """Two handles on levers behind the body, with plates."""
    z = g.at('hips')[2] - .95; y = .82 * g.S
    for s, k in SIDES:
        x = abs(g.grip(k, 0)[0]) + .09; h = lambda i, k=k, s=s, x=x: V(s * x, *g.grip(k, i)[1:]); P = V(s * x, y, z); g.handle(k, .07); g.rod(h, lambda i, k=k: g.grip(k, i), .016); g.move(1, .05, .05, FRAME, lambda i, P=P: P, lambda i, h=h, P=P: h(i) + unit(h(i) - P) * .28); q = lambda i, h=h, P=P: h(i) + unit(h(i) - P) * .20
        g.move(0, .42, .42, RUBBER, lambda i, q=q, s=s: q(i) + V(s * .04, 0, 0), lambda i, q=q, s=s: q(i) + V(s * .12, 0, 0)); g.beam([s * x, 0, z], [s * x, y + .06, z], .07); g.box([s * x, .03, z + .5], [.08, .06, 1.6])
    g.beam([-x, y, z], [x, y, z], .06)
shrug('Machine Shrug', {**HANG, 'tw': 90}, gear=shrug_frame, wrong=SHF)
shrug('Single-Arm Dumbbell Shrug', {**{k + 'L': v for k, v in HANG.items()}, **REST}, 'tp ub.4 fa.3 ob.3', prop='dumbbell', held='L', wrong=[*SHF[:1], MK('side', 'Leaning to one side', 'torso', 'front', add(0, 1, side=12))]); ALL[-1]['spec'].update(keys=[dict(shL=(0, -.014, .004)), dict(shL=(-.006, .062, -.012))])
shrug('Cable Shrug', dict(gw=.155), gear=lambda g: (lambda p: (g.bar(), g.cable(p, lambda i: g.mid(i))))(g.tower(.52, .16, back=1)), arm='hang', wrong=SHF)
shrug('Snatch-Grip Shrug', dict(gw=.27), 'tp ub.6 fa.4 rd.3', prop='bar', arm='hang', wrong=SHF)
ex('Overhead Shrug', 'tp ub.6 sd.6 fd.5 tr.4 co.4', [dict(sh=(0, .012, 0), bar=(.590, -.02)), dict(sh=(-.012, .062, 0), bar=(.640, -.02))], 2.8, (.05, .40, .52, .92), {**SW, 'gw': .22, 'th': IN, 'el': (1, -.4, .3)}, prop='bar', arm='bar', barf='front2', rig='overhead', load=.2, wrong=[arch(), MK('bent', 'Elbows bend', 'elbows', 'home', each(lambda k, x: k.update(bar=num(k['bar']) - np.array([.09, 0])))), TEMPO])
# --- rotations
ROT = [dict(elL=(-.75, 0, -.75)), dict(elL=(.88, 0, -.6))]
ex('Cable Internal Rotation', 'ch fd.7 la.6', ROT, 3.0, REP, {**SW, **REST, 'uL': RO['u'], 'ebL': 90, 'twL': 92}, rig='grip', gear=lambda g: (lambda p: g.cable(p, g.d_handle('L', p)))(g.side_tower(-.95, 1.06, .22)), camera=(.5, .26, 1), wrong=[MK('elbow', 'Elbow leaves the side', 'elbows', 'front', add(1, 0, 'L', u=(.45, 0, 0))), MK('turn', 'Torso turns', 'torso', 'high', add(1, 0, twist=22)), TEMPO])
SLR = dict(uR=(-.02, -1, .06), ebR=90, twR=92, haL=4, haR=-13)
def side_mat(g): g.box([-.10, .006, g.at('hips')[2]], [1.9, .012, .62], BLUE, .005)
ex('Side-Lying External Rotation', 'rd ub.4 sd.3', [dict(elR=(.60, 0, -.9)), dict(elR=(-.70, 0, -.75))], 3.4, REP, {**SB, 'floor': .012, **SLR}, **{**SBK, 'gear': side_mat}, wrong=[MK('elbow', 'Elbow leaves the side', 'elbows', 'home', add(1, 0, 'R', u=(.45, 0, 0))), MK('roll', 'Body rolls back', 'torso', 'home', add(1, 0, pturn=-20)), TEMPO])
ex('Side-Lying Internal Rotation', 'ch fd.6 la.6', [dict(elL=(.03, .25, -.9)), dict(elL=(.75, .25, -.9))], 3.4, REP, {**SB, 'floor': .012, 'haL': 4, 'haR': -13, 'uL': (.0, -.62, .85), 'ebL': 90, 'twL': 92, 'uR': (-.05, -1, .28), 'elR': (.6, 0, -1), 'ebR': 30, 'twR': 80}, **{**SBK, 'held': 'L', 'above': .02, 'gear': side_mat}, wrong=[MK('roll', 'Body rolls forward', 'torso', 'home', add(1, 0, pturn=20)), TEMPO])
def foot_bench(g):
    if not g.piece: c = g.pad(('pelvis', 'thighR'), UP_, (.34, 1.05, .08), centre=g.at('hips') * V(0, 1, 1) + V(0, 0, .20)); g.feet(c, c[2] - .44, c[2] + .44)
ex('Dumbbell External Rotation on Knee', 'rd ub.4 sd.3', [dict(ebL=90, elL=(0, -1, -.2)), dict(ebL=90, elL=(.93, .37, 0))], 3.6, REP, dict(hip=(0, .53, -.30), lean=12, bend=8, uL=(.10, -.20, 1), twL=92, uR=(.24, -1, .10), elR=(.4, 0, -1), ebR=20, twR=90, ftL=(.10, .02, .42), knL=(.12, 1, .1), fwR=.13, foR=16, fzR=.16, knR=(.35, .4, 1), arL=0), prop='dumbbell-small', held='L', root='fix', legL='ik', rig='grip', gear=foot_bench, camera=(-.9, .24, .8), wrong=[MK('elbow', 'Elbow leaves the knee', 'elbows', 'home', add(1, 0, 'L', u=(0, .45, 0))), MK('back', 'Back rounds', 'back', 'side', add(1, .6, bend=24)), TEMPO])
# --- clubs and maces
MILL = [dict(hL=(-.02, -.16, .36), thL=(0, 1, .25), elL=(.8, -1, -.2)), dict(hL=(.22, -.30, .40), thL=(1, .1, .3), elL=(.6, -.8, -.4)), dict(hL=(.26, -.52, .20), thL=(.35, -1, .15), elL=(.6, -.2, -1)), dict(hL=(-.02, -.50, .26), thL=(-1, -.55, .1), elL=(.7, -.1, -1)), dict(hL=(-.22, -.14, .34), thL=(-1, .35, .1), elL=(.6, -.7, -.4)), dict(hL=(-.10, .30, .30), thL=(-.3, 1, .1), elL=(.8, -.6, .4)), dict(hL=(.06, .30, .04), thL=(.35, .3, -1), elL=(.6, .3, 1)), dict(hL=(.10, .16, -.10), thL=(.25, -1, -.30), elL=(1, .3, .5)), dict(hL=(.08, .10, .06), thL=(.1, -.45, -1), elL=(1, -.5, 0))]
CLB = dict(prop='club', held='L', arm='fk', armL='ik', rig='grip', flow=True, soft=True, camera=(-.35, .22, 1)); CBS = {**SW, **REST}
ex('Club Mill', 'fd rd.8 la.7 fa.6 co.5', MILL, 3.6, None, CBS, wrong=[MK('sway', 'Torso follows the club', 'torso', 'front', each(lambda k, x: k.update(side=14 * np.sign(num(k['hL'])[0])))), arch(), TEMPO], **CLB)
CAST = [dict(hL=(-.02, -.18, .34), thL=(0, 1, .1), elL=(.4, -1, -.2)), dict(hL=(-.20, .06, .26), thL=(-.35, 1, -.15), elL=(.7, -.8, .4)), dict(hL=(-.18, .38, .0), thL=(-.8, .1, -.8), elL=(.8, .3, .9)), dict(hL=(-.06, .30, -.10), thL=(-.15, -1, -.25), elL=(.5, .7, 1)), dict(hL=(.08, .14, -.06), thL=(.25, -.8, -.6), elL=(.6, .3, 1)), dict(hL=(.10, .06, .14), thL=(.1, .5, -.9), elL=(.5, -.8, .7))]
ex('Club Shield Cast', 'la tr.8 rd.7 ub.5 fa.6 co.4', CAST, 3.8, [0, .20, .36, .50, .64, .80], CBS, wrong=[arch(), MK('nod', 'Head drops forward', 'neck', 'side', add(1, 1, nod=26)), TEMPO], **CLB)
def both_on(pL, pR, el):
    """Two fists on one shaft, in metres from the middle of the shoulders. The thumbs look to the ball."""
    d = unit(V(*pR) - V(*pL)); return dict(hL=(-pL[0] - .185, *pL[1:]), hR=(pR[0] - .185, *pR[1:]), thL=(-d[0], d[1], d[2]), thR=tuple(d), el=el)
OVERH, BEHIND = (.7, -.2, .8), (.5, .5, 1)
SWINGM = [both_on((0, -.24, .30), (0, -.10, .30), (.5, -1, -.1)), both_on((.05, .05, .26), (.12, .16, .19), OVERH), both_on((.15, .25, .06), (.23, .24, -.06), BEHIND), both_on((0, .36, -.13), (0, .232, -.185), BEHIND), both_on((-.15, .25, .06), (-.23, .24, -.06), BEHIND), both_on((-.06, .05, .26), (-.13, .16, .19), OVERH)]
def mace(g): g.carry('mace', lambda i: ((lambda x: (lambda y: np.stack([x, y, np.cross(x, y)], 1))(unit(np.cross(Z if abs(x[2]) < .9 else Y, x))))(unit(g.grip('R', i) - g.grip('L', i))), g.grip('L', i)))
ex('Mace 360', 'la rd.8 tr.8 ub.6 co.6 fa.6', SWINGM, 3.8, [0, .20, .34, .50, .65, .80], {**SW, 'fw': .10}, arm='ik', exact=True, shaft=('R', .14), rig='grip', flow=True, soft=True, camera=(.6, .22, 1), gear=mace, wrong=[arch(), MK('nod', 'Head drops forward', 'neck', 'side', add(1, 1, nod=26)), TEMPO])
