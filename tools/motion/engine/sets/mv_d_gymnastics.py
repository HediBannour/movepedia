"""Gymnastics: shapes on the floor, on the hands, on a bar. Written for Movepedia."""
from lib import *
from route import soft
import numpy as np
from mistakes import M, TEMPO, add, each, half, num, put, slouch
from sets.m_core import matf
from sets.q_mobility import SLOW
from sets.mv_a_yoga import INV, NECK, ROUND, SHRUG, SIDECAM
from sets.n_power import seq
from gear import BLUE, STEEL, FRAME
LEGF = dict(leg='fk', lf='w'); FL = dict(root='rest', on=('pelvis', 'chest', 'thigh'), af='c', rig='palm', above=.003, camera=(1, .22, .5), gear=matf(-1.35, 1.25), **LEGF)
KB = M('knees', 'Knees bend', 'knees', 'side', add(1, .6, kb=40)); LOWB = M('arch', 'Lower back lifts off the floor', 'back', 'side', add(1, 1, bend=-20, lean=5, nod=8)); SAGS = M('sag', 'Hips drop', 'hips', 'side', add(1, 1, bend=-20, lean=10))
OVR = dict(u=(.10, 1, .12), el=(1, 0, .2), eb=5, tw=90)
def f(name, m, keys, sec=4.6, times=SLOW, base={}, mode=FL, wrong=(), **kw): ex(name, m, keys, sec, times, {'ha': 1, 'ap': 30, **base}, **{**mode, 'wrong': list(wrong), **kw})
# --- hollow and arch
HOL = dict(lean=-87, bend=24, nod=8, hf=109, kb=3); ARC = dict(lean=88, bend=-24, nod=-4, hf=-104, kb=3)
f('Tuck Hollow Hold', 'co hf.6', [dict(lean=-88, bend=20, hf=196, kb=112, u=(.18, -.9, .55), eb=8), dict(lean=-87, bend=26, hf=186, kb=112, u=(.18, -.9, .55), eb=8)], 4.0, base={'el': (1, 0, .2), 'tw': 120, 'nod': 8, 'ap': 20}, wrong=[LOWB, NECK(26, 'Chin is pulled to the chest')])
rk = lambda a: {**HOL, 'lean': HOL['lean'] + a, 'hf': HOL['hf'] - a, 'hip': (0, 0, .0011 * a)}
f('Hollow Rocks', 'co hf.7', [rk(9), rk(-11)], 1.5, [0, .5], {**OVR}, flow=True, wrong=[M('hips', 'Body folds at the hips', 'hips', 'side', add(1, 1, hf=26)), LOWB])
f('Arch Hold', 'lb g.9 h.7 ub.7', [dict(lean=90, bend=-2, hf=-90, u=(.12, 1, -.02)), dict(**ARC, u=(.12, 1, -.10))], 5.0, base={'ha': -1.5, 'kb': 3, 'el': (1, 0, .2), 'eb': 5, 'tw': 90, 'ap': 50}, on=('pelvis', 'chest'), wrong=[KB, NECK(-30, 'Head is thrown back')])
ak = lambda a: {**ARC, 'lean': ARC['lean'] + a, 'hf': ARC['hf'] + -a, 'hip': (0, 0, -.0011 * a)}
f('Arch Rocks', 'lb g.9 h.7 ub.7', [ak(10), ak(-10)], 1.5, [0, .5], {'u': (.12, 1, -.06), 'el': (1, 0, .2), 'eb': 5, 'tw': 90, 'ap': 50, 'bend': -26}, flow=True, wrong=[KB, NECK(-30, 'Head is thrown back')])
# --- support on the hands, sitting
LS = dict(above=.003, arm='flat', rig='palm-flat', root='fix', camera=SIDECAM, gear=matf(-.9, 1.1), **LEGF); LSB = dict(h=(.21, 0, .06), el=(.5, 0, -1), sh=(0, -.035, 0), hy=12)
def rounded(lean, bend): return lambda S: dict(lean=lean + 250 * (1 - S), bend=bend + 330 * (1 - S))      # shorter arms reach the floor beside the hips when the back is rounder
f('Tuck Sit Hold', 'co tr.7 hf.7 la.5', [dict(hip=(0, .110, 0), hf=138, kb=116, ap=0), dict(hip=(0, .185, -.01), hf=148, kb=104)], 4.6, base={**LSB, 'lean': 4, 'bend': 12, 'nod': -4}, mode=LS, own=rounded(4, 12), wrong=[SHRUG, half('Hips stop too low', 'hips', .45, 'side')])
f('L-Sit on the Floor', 'co hf.9 tr.8 q.5', [dict(hip=(0, .110, 0), hf=93, kb=4), dict(hip=(0, .185, -.02), hf=93, kb=2)], 4.6, base={**LSB, 'lean': 4, 'bend': 10, 'nod': -4}, mode=LS, own=rounded(4, 10), wrong=[KB, SHRUG, M('drop', 'Legs drop', 'hips', 'side', add(1, 0, hf=-10))])
f('Seated Leg Lifts', 'hf co.7 q.5', [dict(hf=92), dict(hf=108)], 2.2, REP, {'hip': (0, .110, 0), 'lean': 14, 'bend': 14, 'nod': -6, 'kb': 3, 'h': (.17, 0, .44), 'el': (.5, .2, -1)}, mode=LS, wrong=[KB, M('swing', 'Torso swings back', 'torso', 'side', add(1, 0, lean=-18)), TEMPO])
# --- flexibility
f('Pancake Stretch', 'ad h.8 lb.4', [dict(lean=4, u=(.12, -.35, 1), eb=20), dict(lean=62, bend=18, nod=-10, u=(.12, -.1, 1), eb=6)], 6.4, base={'hip': (0, .110, 0), 'hf': 91, 'ha': 52, 'hr': 4, 'kb': 3, 'ap': 4, 'el': (1, -.3, 0), 'tw': 170}, root='fix', af='w', camera=(.7, .25, 1), wrong=[ROUND(34), M('knees', 'Knees roll forwards', 'knees', 'front', add(1, .4, hr=-34))])
f('Front Split', 'h hf.9 ad.5', [dict(hip=(0, .34, 0), hfR=62, kbR=4, hfL=-52, kbL=26, lean=52, bend=-6, h=(.22, 0, .36)), dict(hip=(0, .13, 0), hfR=88, kbR=3, hfL=-83, kbL=6, h=(.24, 0, .08))], 7.0, base={'apR': 10, 'apL': 52, 'lean': 12, 'bend': -14, 'el': (.8, 0, -.6), 'hy': 10}, mode=LS, wrong=[M('open', 'Hips roll open', 'hips', 'home', add(1, .2, pturn=26)), ROUND(26)])
f('Side Split', 'ad h.6 g.3', [dict(hip=(0, .42, -.05), haR=60, haL=60, lean=74, h=(.18, 0, .50)), dict(hip=(0, .17, -.06), haR=80, haL=80, lean=46, h=(.18, 0, .40))], 7.0, base={'hf': 6, 'kb': 3, 'ap': 10, 'hr': 6, 'lean': 40, 'bend': -8, 'nod': -10, 'h': (.18, 0, .40), 'el': (.5, .2, -1)}, mode={**LS, 'camera': (.45, .2, 1), 'gear': matf(-1.05, 1.05, side=.05)}, wrong=[M('knees', 'Knees roll forwards', 'knees', 'front', add(1, .4, hr=-34)), ROUND(26)])
# --- the bridge: hands and feet stay down
WHEEL = dict(root='fix', arm='mix', palm=True, rig='palm-flat', camera=SIDECAM, gear=matf(-1.1, .95))
f('Bridge', 'lb g.8 fd.7 ub.6 q.4', [dict(hip=(0, .115, 0), lean=-90, bend=0, nod=6), dict(hip=(0, .765, .02), lean=-100, bend=-42, nod=-22)], 5.4, base={'fw': .085, 'fo': 6, 'fz': .42, 'kn': (.1, 1, .2), 'fl': 1, 'hw': (.17, 0, -.80), 'hy': 180, 'th': (0, .2, 1), 'el': (.3, 1, .3)}, mode=WHEEL, wrong=[M('knees', 'Knees point outwards', 'knees', 'high', add(1, .3, kn=(1.1, 0, 0))), half('Hips stop too low', 'hips', .55, 'side')])
# --- upside down. The hands are the ground: the body hangs over them
def wall(z): return lambda g: (g.box([0, 1.15, z], [1.5, 2.3, .06], 0xDDE2E6, .01), g.mat(min(z, 0) - .0, max(z, 0) + .9) if z < 0 else g.mat(-.9, z))
HSB = dict(hip=(0, 1.132, 0), lean=180, hf=-180, kb=2, ha=1, ap=46, nod=-16, h=(.18, 0, 0), el=(1, 0, -.1), sh=(0, .03, 0))
BANANA = M('arch', 'Lower back arches', 'back', 'side', add(1, 1, bend=-24, hf=-14)); BENT = M('bent', 'Elbows bend', 'elbows', 'home', add(1, .6, hip=(0, -.10, 0)))
SHI = M('sink', 'Shoulders sink', 'shoulders', 'home', add(1, 1, sh=(0, -.05, 0), hip=(0, -.05, 0)))
HSM = {**LS, 'gear': matf(-.95, .75), 'camera': (1, .10, .45)}
sway = lambda a: dict(lean=180 + a, hf=-180 - a, hip=(0, 1.132, .012 * a))
f('Handstand', 'fd co.8 tr.7 tp.7 fa.6', [sway(-1.4), sway(1.4)], 3.4, [0, .5], {**HSB, 'ha': -1.5}, HSM, [BANANA, SHI, BENT], flow=True)
UPK = [dict(hip=(0, .80, -.50), lean=122, hfR=-22, kbR=14, hfL=-74, kbL=10, apR=-10, nod=-6), dict(hip=(0, .98, -.20), lean=146, hfR=-32, kbR=8, hfL=-150, kbL=3), dict(hip=(0, 1.10, -.02), lean=172, hfR=-104, kbR=3, hfL=-196, kbL=3), dict()]
f('Handstand Kick-Up', 'fd co.8 g.6 h.5 tr.6', UPK, 5.0, [(0, 0), (.06, 0), (.20, 1), (.36, 2), (.46, 3), (.56, 3), (.68, 2), (.84, 1), (.95, 0), (1, 0)], HSB, HSM, [BENT, half('Hips stop too low', 'hips', .7, 'side')])
f('Handstand with Heels on the Wall', 'fd co.7 tr.7 tp.6', [dict(lean=184, hf=-185, hip=(0, 1.128, .045)), dict(lean=183, hf=-184, hip=(0, 1.138, .038))], 4.0, [0, .5], HSB, {**HSM, 'gear': wall(.23), 'camera': (1, .10, -.35)}, [SHI, BENT], flow=True)
CTW = dict(HSB, lean=175, hf=-176, ap=30, hip=(0, 1.132, -.05)); WLC = {**HSM, 'gear': wall(-.29)}
f('Chest-to-Wall Handstand', 'fd co.8 tr.7 tp.7', [dict(), dict(lean=176, hf=-177, hip=(0, 1.138, -.042))], 4.0, [0, .5], CTW, WLC, [SHI, M('sag', 'Hips move away from the wall', 'hips', 'side', add(1, 1, hip=(0, -.03, .10), lean=-6, hf=-10))], flow=True)
f('Handstand Shoulder Shrugs', 'tp fd.7 tr.5 co.6', [dict(sh=(0, -.045, 0), hip=(0, 1.058, -.05)), dict(sh=(0, .045, 0), hip=(0, 1.145, -.05))], 2.8, REP, CTW, WLC, [BENT, TEMPO])
f('Wall Handstand Push-Up', 'fd tr.9 tp.6 co.6', [dict(hip=(0, 1.105, .05)), dict(hip=(0, .872, .075), nod=-4)], 3.6, REP, {**HSB, 'lean': 184, 'hf': -185, 'h': (.24, 0, -.03), 'el': (1, .2, -.8), 'nod': -10, 'sh': (0, .01, 0)}, {**HSM, 'gear': wall(.27), 'camera': (1, .12, -.45)}, [M('flare', 'Elbows flare out', 'elbows', 'home', add(1, .2, el=(.6, 0, .9))), half('Not low enough', 'elbows', .45), TEMPO])
def walls(n=12, zw=-1.30, up=1.60):
    """Hands walk towards the wall while the feet climb it; the body stays one line. n keys up, the same way back. The sole is flat on the wall as long as the ankle allows, then the toes carry."""
    LB, out = 1.34, []; ankle = lambda a: float(-min(a, 20) + 16 * soft(np.clip((a - 45) / 35, 0, 1)))
    def away(a): q = np.radians(a + ankle(a)); return max(z * np.sin(q) + y * np.cos(q) for z, y in ((.245, .062), (.225, .080), (.163, .106), (-.070, .112))) + .004      # from the wall to the ankle
    def at(t): y = .27 + up * t; dy = y - .565; dz = np.sqrt(LB * LB - dy * dy); a = np.degrees(np.arctan2(dy, dz)); s = V(0, .565, zw + away(a) + dz); d = V(0, dy, -dz) / LB; return a, s + d * .50, s[2]
    hz = lambda k: at(np.clip(k, 0, n) / n)[2]
    for k in range(n + 1):
        a, hip, _ = at(k / n); m = k % 4; q = k // 4
        L = hz(4 * q - 1 if m <= 0 else 4 * q + 3) if m != 1 else (hz(4 * q - 1) + hz(4 * q + 3)) / 2; R = hz(4 * q + 1) if m != 3 else (hz(4 * q + 1) + hz(4 * q + 5)) / 2
        out.append(dict(hip=tuple(hip), lean=90 + a, hf=-90 - a, ap=ankle(a), hL=(.18, .06 if m == 1 else 0, L), hR=(.18, .06 if m == 3 else 0, R)))
    return out + out[-2:0:-1]
f('Wall Walk', 'fd co.9 tr.7 tp.5 ch.4', walls(), 12.0, None, {'kb': 2, 'ha': 2, 'nod': -12, 'el': (1, 0, -.2)}, {**HSM, 'gear': lambda g: (g.box([0, 1.15, -1.30 * g.S - .03], [1.5, 2.3, .06], 0xDDE2E6, .01), g.mat(-1.30 * g.S, .75)), 'camera': (1, .14, .6)}, [SAGS, M('bent', 'Elbows bend', 'elbows', 'home', add(1, 1, hip=(0, -.08, 0)))], flow=True, fast=90)
# --- strength on the hands
PLB = dict(hip=(0, .43, -.18), lean=77, h=(.19, 0, .30), hy=-70, el=(.5, .2, -1), fw=.05, fo=0, fp=62, fz=-1.06, kn=(.05, -.3, 1), nod=-12)
f('Planche Lean', 'fd co.8 ch.6 tr.6 bi.4', [dict(hip=(0, .44, -.13), fp=46), dict(hip=(0, .42, .003), lean=70, fp=98, bend=6)], 4.4, base={**PLB, 'fz': -.98}, mode={**LS, 'leg': 'plant', 'gear': matf(-1.25, .75)}, wrong=[SAGS, M('bent', 'Elbows bend', 'elbows', 'home', add(1, .2, hip=(0, -.09, 0)))])
f('Straddle L-Sit', 'co hf.9 tr.8 ad.5', [dict(hip=(0, .110, 0), hf=93, kb=4), dict(hip=(0, .195, -.02), hf=97, kb=2)], 4.6, base={**LSB, 'h': (.085, 0, .16), 'lean': 14, 'bend': 14, 'nod': -10, 'ha': 47, 'hr': 6}, mode={**LS, 'camera': (.7, .25, 1)}, own=rounded(14, 14), wrong=[KB, SHRUG, M('drop', 'Legs drop', 'hips', 'side', add(1, 0, hf=-10))])
def crab():
    out = []
    for t, (zl, zr, yl, yr) in enumerate(((.10, -.10, 0, 0), (0, 0, 0, .05), (-.10, .10, 0, 0), (0, 0, .05, 0))): out.append(dict(hL=(.21, yl, -.54 + zl), hR=(.21, yr, -.54 + zr), fzR=.48 + zl, fzL=.48 + zr, fyR=yl, fyL=yr, pside=(zl - zr) * 10, twist=(zl - zr) * 16))
    return out
f('Crab Walk', 'tr g.8 fd.6 h.6 co.5', crab(), 1.8, None, {'hip': (0, .33, .02), 'lean': -60, 'bend': 8, 'nod': 20, 'fw': .085, 'fo': 6, 'kn': (.12, 1, .2), 'el': (.4, 0, -1), 'hy': 176}, {**LS, 'leg': 'plant', 'camera': (1, .24, .6)}, [M('sag', 'Hips drop', 'hips', 'side', add(1, 1, hip=(0, -.12, 0))), SHRUG], flow=True, lift=0)
# --- rolls: the lowest skin lies on the floor all the way round
ROLLM = dict(root='rest', on=('pelvis', 'chest', 'head', 'foot'), leg='fk', lf='w', af='c', rig='palm', above=.003, fast=120, camera=SIDECAM, gear=matf(-1.45, .75))
SQT = dict(hip=(0, 0, -.20), lean=30, bend=20, nod=0, hf=112, kb=134, ap=-22, u=(.06, -.35, 1), eb=18); SEATD = dict(hip=(0, 0, -.44), lean=-14, bend=44, nod=20, hf=132, kb=126, ap=-4, u=(.10, -.45, 1), eb=30)
BACKR = dict(hip=(0, 0, -.66), lean=-92, bend=44, nod=34, hf=206, kb=110, ap=16, u=(.24, -.9, .40), eb=10); CAN = dict(hip=(0, 0, -.88), lean=-160, bend=36, nod=52, hf=184, kb=5, ap=34, u=(.24, -1, -.12), eb=6); STD = dict(hip=(0, 0, 0), lean=2, hf=1, kb=4, ap=0, u=(.10, 1, .04), eb=6)
f('Candlestick Roll', 'co q.8 g.6 hf.5', [STD, SQT, SEATD, BACKR, CAN, CAN, BACKR, SEATD, SQT], 6.0, [0, .16, .24, .33, .44, .52, .62, .71, .80], {'ha': 5, 'el': (1, 0, .1), 'tw': 90}, ROLLM, [M('knees', 'Knees cave in', 'knees', 'front', add(1, 1, ha=-9)), M('half', 'Hips stop too low', 'hips', 'side', put(.5, 0, lean=-92))], flow=True)
TK = dict(kb=132, bend=46, nod=44, ap=6)
FR = [dict(STD, hip=(0, 0, -.92), u=(.10, .3, 1)), dict(SQT, hip=(0, 0, -1.02), hf=110, u=(.10, .55, 1)), dict(TK, hip=(0, 0, -.62), lean=112, hf=20, kb=62, u=(.20, 1, .55), eb=52, ap=10), dict(TK, hip=(0, 0, -.44), lean=160, hf=-30, kb=80, u=(.20, .9, .75), eb=70), dict(TK, hip=(0, 0, -.10), lean=226, hf=-128, kb=120, u=(.10, -.1, 1), eb=50), dict(TK, hip=(0, 0, .22), lean=290, hf=-196, kb=132, u=(.08, -.5, 1), eb=40), dict(TK, hip=(0, 0, .46), lean=346, bend=44, nod=20, hf=-228, kb=128, ap=-4, u=(.10, -.45, 1), eb=30), dict(SQT, hip=(0, 0, .70), lean=390, hf=-248), dict(STD, hip=(0, 0, .92), lean=362, hf=-359)]
f('Forward and Backward Roll', 'co q.7 g.5 tr.5 fd.4', FR + FR[-1:] + FR[-2:0:-1], 8.0, None, {'ha': 4, 'el': (1, 0, .1), 'tw': 90}, {**ROLLM, 'gear': matf(-1.35, 1.35), 'camera': (1, .2, .3)}, [M('flat', 'Back stays straight', 'back', 'side', add(1, 1, bend=-30, nod=-24)), M('knees', 'Knees open during the roll', 'knees', 'side', add(1, .2, kb=-44))], flow=True)
# --- on the bar
from sets.l_pulls import rack, OV, H
BARB = {'pin': (0, H, 0), 'gw': .165, 'th': OV, 'el': (1, -.7, -.1), 'ha': 1, 'ap': 34}; BARM = dict(arm='bar', barf='sh', root='pin', at='hands', leg='fk', rig='grip', gear=rack, camera=(1, .10, .8))
ex('Hollow to Arch Swing', 'la co.9 fa.6 g.5 lb.5', [dict(bar=(.70, .24), lean=-19, bend=22, hf=26, kb=3, nod=6), dict(bar=(.71, -.17), lean=13, bend=-24, hf=-22, kb=14, nod=-4)], 1.9, [0, .5], BARB, flow=True, wrong=[M('knees', 'Knees bend', 'knees', 'side', add(1, 1, kb=48)), M('swing', 'Swinging from the hips', 'hips', 'side', add(1, 1, hf=34))], **{**BARM, 'fast': 80})
ex('Tuck Front Lever', 'la co.9 ub.7 tr.4 fa.6', [dict(bar=(.745, .05), lean=-6, hf=10, kb=20), dict(bar=(.58, .25), lean=-88, bend=8, nod=10, hf=108, kb=132, sh=(0, -.02, 0))], 5.0, SLOW, BARB, wrong=[M('bent', 'Elbows bend', 'elbows', 'home', add(1, 0, bar=(-.16, -.10))), half('Hips stop too low', 'hips', .6, 'side')], **BARM)
