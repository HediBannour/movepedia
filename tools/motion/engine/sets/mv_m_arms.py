"""More curls, triceps extensions and forearm work, by the names that people look for. Written for Movepedia."""
from lib import *
from extra import *
import numpy as np
from mistakes import M as MK, TEMPO, add, each, half, shrug, swing, arch, wrists, drift
from sets.a_squat import smith, SIDES_
from sets.f_bench import on_floor, FM, skull
from sets.h_press import seat_back, REST
from sets.i_raise import SW, one_arm, R1, prone_incline
from sets.j_arms import BI, HM, c, curl, alternate, straight, ROPEP, INCL, pre, preacher, PRE, PU_, PE, over, push, wrist
from sets.k_rows import KN, KNEEL
from sets.mv_a_yoga import ARCH
from gear import STEEL, RUBBER
SW_ = swing(); DRIFT = drift(); HALF = half('Arms do not straighten', 'elbows', .6)
def one(k, s='L'): return {n + s: v for n, v in k.items()}
def cable_one(x=-.2, z=.70, y=.18, back=1): return lambda g: g.cable(g.tower(z, y, x=x, back=back), g.d_handle('L', g.pulley))
# --- curls with dumbbells and kettlebells
DC = 'Dumbbell Curl'; DK = [dict(u=(.16, -1, .0), el=(.06, 0, -1), eb=10, tw=70), dict(u=(.13, -1, .14), el=(-.16, 0, -1), eb=132, tw=4)]
vary(DC, 'Alternating Dumbbell Curl', keys=alternate(*DK), times=ALT, seconds=5.2)
vary('Seated Dumbbell Curl', 'Seated Alternating Dumbbell Curl', keys=alternate(*DK), times=ALT, seconds=5.2)
vary('Seated Dumbbell Curl', 'Seated Dumbbell Hammer Curl', HM, all=dict(tw=88))
vary(DC, 'Reverse Dumbbell Curl', 'fa bi.7', keys=c((.12, -1, .02), (.10, -1, .12), (.05, 0, -1), (-.04, 0, -1), tw=(174, 174), eb=(9, 120)))
vary('Barbell Drag Curl', 'Dumbbell Drag Curl', prop='dumbbell', held='LR', keys=c((.12, -1, .0), (.16, -1, -.80), (0, 0, -1), (0, .2, -1), (12, 118), (8, 4)))
vary('Dumbbell Hammer Curl', 'Kettlebell Hammer Curl', prop='kettlebell', held='LR')
vary('Spider Curl', 'Prone Incline Dumbbell Curl', prop='dumbbell', held='LR', keys=c((.11, -1, .06), (.11, -1, .16), (.05, 0, -1), (-.05, 0, -1), tw=(34, 4), eb=(8, 126)), base=dict(lean=50, hip=(0, .70, -.32), fz=-.96, fp=56, nod=-8), gear=prone_incline(at=-.01, long=.76))      # a long bench under the chest, legs straight behind
STC = dict(lean=62, bend=8, drop=.055, fw=.14, fo=18, kn=(.35, 0, 1), nod=8, uR=(.10, -1, -.34), elR=(1, 0, -.4), ebR=14, twR=100)
vary('Dumbbell Concentration Curl', 'Standing Concentration Curl', base={**STC, 'hip': (0, 0, 0)}, keys=[one(dict(u=(.0, -1, .06), el=(.30, 0, -1), eb=8, tw=24)), one(dict(u=(.0, -1, .12), el=(.44, 0, -1), eb=126, tw=6))], root='bal', gear=None, camera=(-.7, .2, 1))
a, b = [dict(eb=14, tw=2), dict(eb=122, tw=2)]
curl('Zottman Preacher Curl', 'bi fa.9', [a, b, {**b, 'tw': 170, 'eb': 118}, {**a, 'tw': 170}], {**PRE, 'u': PU_, 'el': PE}, 'dumbbell', 'LR', sec=5.4, times=[(0, 0), (.03, 0), (.32, 1), (.35, 1), (.48, 2), (.51, 2), (.84, 3), (.87, 3), (.98, 0), (1, 0)], root='fix', gear=preacher, camera=(1, .26, .6), wrong=[MK('lift', 'Upper arms leave the pad', 'elbows', 'side', add(1, 0, u=(0, .22, .10))), HALF, wrists(-34)])
CP = [DK[0], dict(u=(.12, -1, .16), el=(.0, -.2, -1), eb=136, tw=30), dict(u=(.45, -.45, .75), el=(.1, -1, .1), eb=118, tw=165), dict(u=(.10, 1, .04), el=(.45, 0, 1), eb=10, tw=170)]
# curl, turn the palms forward in front of the shoulders, press, and the same way back
ex('Dumbbell Curl to Press', 'bi fd.9 sd.6 tr.7 fa.5 co.4', [*CP, dict(CP[3]), dict(CP[2]), dict(CP[1])], 4.6, [0, .20, .34, .48, .54, .68, .80], {**SW}, flow=True, prop='dumbbell', held='LR', camera=(.7, .2, 1), wrong=[SW_, arch(), MK('half', 'Arms do not straighten', 'elbows', 'front', each(lambda k, x: k.update(u=(.28, .62, .55), eb=68) if k['u'][1] > .5 else None))])
# --- curls with a bar, a plate, a band
BC = 'Barbell Curl'; L, T = c((.03, -1, .02), (.03, -1, .13), (0, 0, -1), (0, 0, -1), tw=(2, 2)); MID = dict(u=(.03, -1, .06), el=(0, 0, -1), eb=74, tw=2)
vary(BC, 'Barbell Curl 21s', keys=[L, MID, T], seconds=12.0, times=[(0, 0), (.08, 1), (.16, 0), (.24, 1), (.32, 0), (.44, 2), (.52, 1), (.60, 2), (.68, 1), (.76, 2), (.89, 0), (1, 0)])
vary(BC, 'Strict Curl', base=dict(lean=0), gear=lambda g: wall_behind(g), camera=(1, .2, .75))
vary('Reverse Grip Barbell Curl', 'Reverse EZ-Bar Curl', prop='ez', all=dict(tw=160))
pre('Barbell Preacher Curl', prop='bar-light')
PC = [dict(h=(0, -.55, .225), th=(0, .2, 1)), dict(h=(0, -.34, .44), th=(0, 1, .1)), dict(h=(0, -.03, .335), th=(0, .5, -1)), dict(h=(0, -.34, .44), th=(0, 1, .1))]
def tray(g):
    """A plate that both hands press from the left and the right: it turns with the forearms, and hangs straight down in front of the thighs."""
    def at(i): x = unit(g.grip('R', i) - g.grip('L', i)); y = sum(g.grip(k, i) - g.at('elbow' + k, i) for k in 'LR'); y = unit(y - x * (y @ x)); y = unit(y - Y * max(0, -y[1]) * 1.5); return np.stack([x, -y, np.cross(x, -y)], 1), g.mid(i)
    g.carry('plate-front', at)
ex('Plate Curl', 'bi fa.8 fd.3', PC, 3.4, [0, .26, .5, .76], {**SW, 'el': (.30, -1, -.5)}, arm='ik', flow=True, rig='palm', gear=tray, camera=(.85, .2, .9), wrong=[SW_, half('Plate stops too low', 'elbows', .55), TEMPO])
vary('Band Curl', 'Band Hammer Curl', HM, all=dict(tw=88))
# --- curls with a cable or a machine
curl('Single-Arm Cable Curl', keys=[R1(k) for k in c(tw=(10, 4))], base=one_arm, prop=None, gear=cable_one(), camera=(-1, .24, .6), wrong=[SW_, DRIFT, HALF])
def preacher_cable(g): straight(g, g.tower(g.at('elbowL')[2] + .85, .18, back=1))
pre('Cable Preacher Curl', prop=None, gear=preacher_cable)
FLATL = dict(hip=(0, .155, -.50), lean=-90, bend=0, nod=8, hf=91, kb=3, ha=4, ap=16)
curl('Lying Cable Curl', keys=c((.03, -1, .10), (.03, -1, .16), (0, 0, -1), (0, 0, -1), tw=(2, 2), eb=(12, 124)), base=FLATL, prop=None, root='fix', leg='fk', lf='w', af='c', gear=lambda g: (g.mat(-1.35, .45), straight(g, g.tower(1.05, .18, back=1))), camera=(1, .34, .3), wrong=[MK('lift', 'Elbows leave the floor', 'elbows', 'side', add(1, 0, u=(0, .1, .6))), HALF, TEMPO])
def two_low(g):
    for s, k in SIDES_: p = g.tower(g.at('hips')[2] - 1.05, .18, x=s * .34); g.cable(p, g.d_handle(k, p))
curl('Incline Cable Curl', keys=c((.16, -1, -.10), (.14, -1, .06), tw=(24, 4)), base=INCL, prop=None, root='fix', gear=lambda g: (g.bench(False), two_low(g)), camera=(1, .26, .6), wrong=[DRIFT, HALF, TEMPO])
vary('Barbell Skullcrusher', 'Lying High-Cable Curl', BI, all=dict(tw=4), prop=None, rig='grip', gear=lambda g: (g.bench(False), straight(g, g.tower(g.grip('L', 0)[2] - .10, 1.98))), wrong=[MK('drift', 'Elbows drift towards the head', 'elbows', 'side', add(1, 0, u=(0, .45, 0))), HALF, TEMPO])
vary('Machine Preacher Curl', 'Machine Biceps Curl')      # s_machines.py seats it in the machine with a weight stack
# --- triceps overhead
ARCHW = [MK('flare', 'Elbows flare out', 'elbows', 'front', add(1, 1, u=(.42, 0, 0))), ARCH(-18), TEMPO]
SOT = 'Dumbbell Seated Overhead Tricep Extension'; STB = 'Standing Barbell Overhead Triceps Extension'
vary(SOT, 'Standing Dumbbell Overhead Triceps Extension', base={**SW, 'hip': (0, 0, 0), 'lean': 0}, root='bal', gear=None)
vary(SOT, 'Kettlebell Overhead Triceps Extension', base={**SW, 'hip': (0, 0, 0), 'lean': 0, 'th': (0, -1, -.3)}, root='bal', gear=None, prop='goblet-kettlebell')
ALL[-1]['spec']['keys'][2]['h'] = (-.135, .61, -.08)      # the bell hangs under the hands: behind the head, not in it
vary(STB, 'EZ-Bar Overhead Triceps Extension', all=dict(tw=158), prop='ez')
vary(STB, 'Seated EZ-Bar Overhead Triceps Extension', all=dict(tw=158), base={**SITTING, 'hip': (0, .55, -.25), 'lean': -6, 'nod': 4, 'fzL': .12, 'fzR': .12, 'fpL': 0, 'u': (.02, 1, .16)}, prop='ez', root='fix', gear=lambda g: seat_back(g, high=.50), camera=(1, .24, .5))
def heel_band(g):
    """A band from under the back foot, up behind the back to both hands."""
    z = g.at('ankleL')[2]; [(g.wrap(V(s * .02, .02, z - .02), lambda i, k=k: g.grip(k, i), V(0, 0, -1), .024), g.handle(k, .045)) for s, k in SIDES_]
over('Band Overhead Triceps Extension', heel_band, base=dict(lean=2, u=(-.04, 1, .10)), keys=[dict(eb=122), dict(eb=10)], camera=(-1, .22, .5), wrong=ARCHW)
KNE = {**KN, 'lean': 34, 'hf': 34, 'nod': 8}
over('Kneeling Cable Triceps Extension', lambda g: (g.mat(-.62, .25), ROPEP(g, g.tower(g.at('hips')[2] - 1.0, 1.45))), base={**KNE, 'u': (-.06, .9, .62)}, wrong=ARCHW, **{**KNEEL, 'root': 'pin'})
# --- triceps, pushing down
def high_band(z=.60, y=2.02):
    def g_(g):
        g.beam([0, 0, z], [0, y * g.S + .06, z], .07); g.box([0, .02, z], [.5, .04, .4]); p = V(0, y * g.S, z - .04)
        for k in 'LR': g.stretch(p, lambda i, k=k: g.grip(k, i), .024); g.handle(k, .045)
    return g_
push('Band Triceps Pushdown', 92, high_band()); ONEP = {**REST, 'fw': .085}
def one_high(g): p = g.tower(.56, 1.98, x=-.2, back=1); g.cable(p, g.d_handle('L', p))
push('Single-Arm Cable Pushdown', None, one_high, keys=[one(dict(u=(.04, -1, .10), eb=100, tw=172)), one(dict(u=(.04, -1, .10), eb=8, tw=172))], base={**ONEP, 'elL': (0, 0, -1), 'tw': 172})
push('Single-Arm Reverse-Grip Pushdown', None, one_high, keys=[one(dict(u=(.04, -1, .10), eb=100, tw=6)), one(dict(u=(.04, -1, .10), eb=8, tw=6))], base={**ONEP, 'elL': (0, 0, -1), 'tw': 6})
# --- triceps, lying
vary('Barbell Skullcrusher', 'Incline Skullcrusher', base={**lying(35), 'u': (0, .80, .75)}, all=dict(tw=158), prop='ez')
vary('Barbell Skullcrusher', 'Floor Skullcrusher', base={**on_floor(), 'u': (0, .42, 1)}, all=dict(tw=158), prop='ez', gear=FM)
skull('Decline Skullcrusher', 158, 'ez', -18)
ROLL = [dict(u=(.04, .04, 1), eb=8), dict(u=(.04, .10, 1), eb=108), dict(u=(.06, .62, .81), eb=90)]
vary('Dumbbell Skullcrusher', 'Rolling Dumbbell Triceps Extension', keys=ROLL, base={**on_floor(), 'el': (.10, -1, .1), 'tw': 90}, gear=FM, seconds=4.2, times=[(0, 0), (.06, 0), (.36, 1), (.52, 2), (.58, 2), (.70, 1), (.94, 0), (1, 0)], wrong=[MK('flare', 'Elbows flare out', 'elbows', 'high', add(1, 1, u=(.40, 0, 0))), TEMPO])
CBX = [one(dict(u=(.02, .05, 1), el=(.9, -.6, 0), eb=8, tw=96)), one(dict(u=(-.02, .04, 1), el=(1, -.12, 0), eb=112, tw=96))]
vary('Dumbbell Skullcrusher', 'Cross-Body Dumbbell Triceps Extension', keys=CBX, base={'uR': (.25, -1, .20), 'elR': (1, 0, -.3), 'ebR': 88, 'twR': 150}, held='L', wrong=[MK('drift', 'Elbow drifts down', 'elbows', 'side', add(1, 0, 'L', u=(0, -.45, 0))), HALF, TEMPO])
def low_behind(g): g.bench(False); straight(g, g.tower(g.at('shoulderL')[2] - .95, .55))
vary('Barbell Skullcrusher', 'Lying Cable Triceps Extension', prop=None, rig='grip', gear=low_behind)
vary('Barbell Close Grip Bench Press', 'Close-Grip EZ-Bar Bench Press', prop='ez')
vary('JM Press', 'Smith Machine JM Press', keys=[dict(bar=(.02, .62), el=(.3, -1, .2)), dict(bar=(.02, .17), el=(.35, -1, .5))], gear=lambda g: (g.bench(False), smith(g)), zbar=True)
vary('Dumbbell Tricep Kickback', 'Single-Arm Dumbbell Kickback', keys=[one(dict(eb=92)), one(dict(eb=6))], base={'fzR': .27, 'fzL': -.33, 'fpL': 30, 'drop': .10, 'lean': 62, 'uR': (.05, -.75, .72), 'elR': (.6, 0, -.6), 'ebR': 26, 'twR': 100}, held='L', root='high', camera=(-1, .24, .5))
# --- wrists, forearms and grip
wrist('Reverse Barbell Wrist Curl', 'fa', 176, 'bar-empty', None, keys=[dict(wr=42), dict(wr=-40)])
BB_ = dict(u=(.10, -1, -.26), el=(.7, 0, -1), eb=8, tw=176)
ex('Behind-the-Back Wrist Curl', 'fa', [dict(wr=-22), dict(wr=48)], 2.6, REP, {**SW, **BB_}, prop='bar-light', camera=(-1, .24, -.5), rig='grip', wrong=[MK('bend', 'Elbows bend to help', 'elbows', 'side', add(1, 0, eb=26)), half('Wrists barely move', 'wrists', .4), TEMPO])
def hammer(g):
    """A light dumbbell held by one end."""
    k = 'L'; a = lambda i: g.across(k, i) * -1; p = lambda i, d: g.grip(k, i) + a(i) * d; g.rod(lambda i: p(i, -.07), lambda i: p(i, .20), .016, STEEL); g.move(0, .115, .115, RUBBER, lambda i: p(i, .13), lambda i: p(i, .23))
ex('Wrist Ulnar and Radial Deviation', 'fa', [dict(thL=(0, -.42, 1)), dict(thL=(0, .62, 1))], 3.0, REP, {**SW, 'hL': (.10, -.585, .05), 'elL': (.3, 0, -1), 'uR': REST['uR'], 'elR': REST['elR'], 'ebR': 16, 'twR': 80}, armL='ik', gear=hammer, rig='grip', camera=(-1, .2, .35), id='wrist-ulnar-radial-deviation', wrong=[MK('bend', 'Elbow bends to help', 'elbows', 'side', add(1, 0, 'L', h=(0, .10, .10))), TEMPO])
HOLDB = [dict(u=(.05, -1, .10), eb=5, sh=(0, 0, 0)), dict(u=(.05, -1, .10), eb=5, sh=(0, -.006, 0))]
ex('Barbell Hold', 'fa tp.7 ub.5 co.4 g.3', HOLDB, 4.0, HOLD, {**SW, 'el': (.5, 0, -1), 'tw': 176}, prop='bar', camera=(.9, .2, 1), wrong=[MK('round', 'Shoulders roll forward', 'shoulders', 'side', add(1, 1, sh=(0, -.02, .05), bend=12)), MK('bent', 'Elbows bend', 'elbows', 'front', add(1, 1, eb=26))])
vary('Bottoms-Up Kettlebell Press', 'Bottoms-Up Kettlebell Hold', 'fa sd.5 fd.5 co.4', times=HOLD, seconds=4.0, keys=[ALL[[e['name'] for e in ALL].index('Bottoms-Up Kettlebell Press')]['spec']['keys'][0]] * 2, wrong=[MK('wrist', 'Wrist bends back', 'wrists', 'side', add(1, 1, 'L', th=(0, .55, 0))), shrug()])
