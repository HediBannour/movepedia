"""Breaks at the desk: on a chair, at a desk and next to a wall. Written for Movepedia."""
from lib import *
from flow import ONTO_FRONT, laid, onto
import numpy as np
from mistakes import M, TEMPO, add, each, half, num, put, slouch
from sets.a_squat import UP_
from sets.i_raise import SEATB
from sets.q_mobility import SLOW, TH
from sets.mv_a_yoga import ARCH, CAVE, FAR, NECK, ROUND, SHRUG
from gear import FRAME, STEEL, DARK, WOOD
SEATC = 0x4F6B82
def chair(g, back=True, z=0.):
    """A plain chair whose seat carries the body. Its back stands just behind the hips."""
    y = np.sort(g.skin(('pelvis', 'thigh'))[:, 1])[40] + .008; c = V(0, round(y / .012) * .012, round((g.at('hips')[2] + .08 + z) / .03) * .03); g.slab(c, UP_, (.44, .40, .045), SEATC); y, w, b, f = c[1], .195, c[2] - .18, c[2] + .17
    for s in (-1, 1):
        g.beam([s * w, 0, f], [s * w, y - .05, f], .032); g.beam([s * w, 0, b - .04], [s * w, y - .05, b], .032); g.beam([s * w, y - .06, b], [s * w, y - .06, f], .028)
        if back: g.beam([s * w, y - .05, b], [s * w, y + .42, b - .09], .030)
    if back: g.box([0, y + .33, b - .085], [.42, .20, .028], SEATC, .012)
    return c
CH = dict(root='fix', above=.003, rig='palm', gear=chair, camera=(.9, .2, .8)); FR = (.35, .16, 1)
def sit(name, m, keys, sec=4.8, times=SLOW, base={}, wrong=(), **kw): ex(name, m, keys, sec, times, {**SEATB, 'lean': 1, **TH, **base}, **{**CH, 'wrong': list(wrong), **kw})
HIPSUP = M('hips', 'Hips lift to help', 'hips', 'front', add(1, 0, pside=-9)); FORWARD = M('lean', 'Bending forward as well', 'torso', 'side', add(1, 0, lean=14, bend=12)); LEANB = M('lean', 'Torso leans back', 'torso', 'side', add(1, .2, lean=-16))
# --- the back
sit('Seated Cat-Cow', 'lb co.6 ub.6', [dict(lean=10, bend=-20, nod=-10), dict(lean=-8, bend=34, nod=20)], 5.0, [0, .5], flow=True, wrong=[half('Too small a movement', 'back', .4, 'side')])
sit('Seated Spinal Twist on a Chair', 'ob ub.6 lb.5', [dict(twist=0, hwL=(.15, .62, -.05), hwR=(.15, .62, -.05), thR=(-1, .1, .2), elR=(.6, -.3, -.6)), dict(twist=52, pturn=5, look=28, hwL=(-.17, .68, -.06), hwR=(-.02, .82, -.52), thR=(-.3, 0, -1), elR=(.7, -.7, -.5))], 6.0, base=dict(flL=1, flR=1, thL=(-1, .1, .2), elL=(.6, -.3, -.6)), arm='mix', hand='w', camera=(.5, .2, 1), wrong=[slouch(26, 1.), M('arms', 'Only the head turns', 'neck', 'home', each(lambda k, x: k.update(twist=.15 * num(k['twist']), look=min(58, 1.9 * num(k.get('look', 0))), hwR=(.15, .62, -.05) if num(k['twist']) > 0 else k['hwR'], thR=(-1, .1, .2))))])
sit('Seated Side Bend on a Chair', 'ob la.7', [dict(side=0, uR=(.12, 1, .02)), dict(side=24, pside=3, tilt=6, uR=(-.10, 1, .02))], 5.6, base=dict(elR=(1, .1, .2), ebR=14, twR=90, hL=(.235, .475, -.24), thL=(0, 0, 1), elL=(1, 0, -.6)), armL='ik', hand='w', camera=FR, wrong=[FORWARD, HIPSUP])
sit('Seated Forward Fold on a Chair', 'lb h.6 g.5', [dict(lean=8, bend=6, u=(.16, -.92, .38), eb=26), dict(lean=66, bend=26, nod=18, u=(.10, -1, .06), eb=14, tw=90)], 6.4, base=dict(fw=.13, el=(1, 0, -.5)), wrong=[NECK(-34, 'Head pushes forward'), TEMPO], camera=(1, .2, .5))
sit('Seated Upper Back Stretch', 'ub rd.6 tp.5', [dict(bend=0, h=(-.150, -.06, .583)), dict(bend=30, nod=22, lean=-3, h=(-.150, -.04, .588), sh=(.02, .006, .035))], 5.4, base=dict(el=(1, -.35, 0), th=(0, 1, 0)), arm='ik', round=.012, wrong=[SHRUG, M('lean', 'Hips bend', 'hips', 'side', add(1, 0, lean=26, bend=-20))], camera=(1, .2, .5))
def turned_up(k, sw, p):
    """Clasped hands above the head: the palms look at the ceiling and the fingers meet in the middle."""
    s = -1 if k == 'L' else 1; t = float(p['rise']); return laid(p, k, V(s * .050, 1.36 + .300 * t, -.14 - .15 * t) * p['S'], onto((0, -1, 0), (-s, 0, .1)))
sit('Seated Overhead Reach', 'la ub.5 fd.5 co.3', [dict(rise=0), dict(rise=1, sh=(0, .02, 0))], 5.0, base=dict(el=(1, -.1, .25)), arm='on', hold=turned_up, wrong=[ARCH(-18), SHRUG], camera=(.7, .18, 1))
# --- shoulders and chest
CACT = dict(u=(1, -.05, .06), el=(.05, -1, -.1), eb=92, tw=170)
sit('Seated Cactus Arms', 'ub rd.7 ch.4', [dict(u=(.30, -.10, 1), sh=(.01, 0, .02)), dict(u=(1, -.03, -.12), sh=(0, -.01, -.035), bend=-6)], 4.0, REP, {**CACT, 'el': (.1, -1, 0), 'tw': 178}, camera=(.6, .18, 1), wrong=[SHRUG, ARCH(-18), M('drop', 'Arms go too low', 'shoulders', 'home', add(1, .6, u=(0, -.55, 0)))])
EAG = dict(uL=(-.50, -.10, .86), uR=(-.50, .10, .86), elL=(0, -1, 0), elR=(0, -1, 0), ebL=99, ebR=85, twL=80, twR=100)      # one elbow stacked on the other, the forearms up, the hands together before the face
sit('Seated Eagle Arms', 'ub rd.7 tp.4', [dict(**EAG), dict(**{**EAG, 'uL': (-.50, .08, .86), 'uR': (-.50, .28, .86)}, bend=6)], 5.0, camera=(.6, .16, 1), exact=True, wrong=[SHRUG, slouch(28, 1.)])
sit('Seated Cross-Body Shoulder Stretch', 'rd ub.6', [dict(uL=(-.40, -.14, .90)), dict(uL=(-.74, -.12, .66), twist=3, shL=(0, 0, .03))], 5.6, base=dict(elL=(0, -.3, 1), ebL=14, twL=140, hwR=(-.02, .96, -.10), flR=1, thR=(0, 1, 0), elR=(.5, -1, 0)), armR='mix', hand='w', camera=(.4, .16, 1), wrong=[SHRUG, M('rotate', 'Torso turns with the arm', 'torso', 'home', add(1, 0, twist=24))])
# --- the neck
sit('Seated Neck Rotation', 'ne', [dict(look=-58), dict(look=58)], 6.0, REP, camera=(.3, .12, 1), wrong=[M('tilt', 'Head tilts as it turns', 'neck', 'front', add(1, 1, tilt=16)), M('rotate', 'Torso turns with the head', 'torso', 'home', each(lambda k, x: k.update(twist=.5 * num(k['look']), look=.6 * num(k['look']))))])
sit('Seated Assisted Neck Stretch', 'tp ne.8', [dict(tilt=-4, uR=(.95, .30, .20), ebR=138), dict(tilt=-32, nod=6, uR=(.62, .85, .22), ebR=118)], 6.0, base=dict(elR=(1, .2, 0), twR=130, uL=(.26, -1, .02), elL=(.3, 0, -1), ebL=12, twL=86), camera=(.3, .12, 1), wrong=[M('shrug', 'Shoulders creep up to the ears', 'shoulders', 'front', add(1, 1, 'L', sh=(.004, .05, .004))), M('lean', 'Whole torso leans', 'torso', 'front', add(1, 0, side=18))])
# --- hips and legs
FIG = dict(legR='fk', legL='plant', lf='w')
sit('Seated Figure-Four Stretch', 'g ab.6 h.3', [dict(lean=4), dict(lean=38, bend=6)], 6.0, base=dict(hfR=93, haR=34, hrR=74, kbR=100, apR=4, u=(.20, -.85, .55), el=(.9, -.1, -.6), eb=52, tw=170), camera=(.7, .25, 1), wrong=[ROUND(34), NECK(30)], **FIG)
sit('Seated Hamstring Stretch on a Chair', 'h ca.6 lb.4', [dict(lean=4, u=(.16, -1, .25), eb=20), dict(lean=40, bend=5, nod=-4, u=(.16, -.86, .55), eb=20)], 6.0, base=dict(hfR=71, kbR=4, apR=-10, haR=2, hip=(0, .53, -.22)), wrong=[ROUND(36), M('knees', 'Knee bends', 'knees', 'side', add(1, 1, 'R', kb=36))], camera=(1, .18, .45), legR='fk', lf='w')
MAR = dict(hfR=118, kbR=108)
sit('Seated Marching', 'hf co.6 q.3', [dict(hfL=88, kbL=88, hfR=88, kbR=88), dict(hfL=118, kbL=112, hfR=88, kbR=88), dict(hfL=88, kbL=88, hfR=118, kbR=112)], 3.4, ALT, dict(ha=5, ap=2, **{'hip': (0, .53, -.20)}), leg='fk', lf='w', wrong=[LEANB, slouch(26, 1.), TEMPO])
sit('Seated Leg Extension on a Chair', 'q hf.4', [dict(hfR=88, kbR=88, apR=4), dict(hfR=90, kbR=4, apR=-8)], 3.4, REP, dict(haR=4, hip=(0, .53, -.22)), legR='fk', lf='w', wrong=[LEANB, half('Knee does not straighten fully', 'knees', .6, 'side'), TEMPO])
sit('Seated Knee Openers', 'ab g.6', [dict(kn=(.02, .4, 1)), dict(kn=(.95, .4, 1), fo=22)], 3.4, REP, dict(fw=.10), camera=FR, wrong=[M('feet', 'Feet roll onto their edges', 'feet', 'front', add(1, 0, fo=-14)), half('Not far enough', 'hips', .45, 'front'), TEMPO])
sit('Seated Heel Raises', 'ca', [dict(fp=0), dict(fp=34)], 2.8, REP, dict(fw=.07, fo=4), wrong=[half('Not high enough', 'feet', .45, 'side'), TEMPO], camera=(1, .14, .6))
sit('Seated Toe Raises', 'ti', [dict(fp=0), dict(fp=-24)], 2.8, REP, dict(fw=.07, fo=4, fz=.18), wrong=[half('Not high enough', 'feet', .45, 'side'), TEMPO], camera=(1, .14, .6))
def still_chair(g): y = .455 * g.S; c = V(0, y, -.40 * g.S); w, b, f = .195, c[2] - .20, c[2] + .19; g.box([0, y - .0225, c[2]], [.44, .045, .44], SEATC, .012); [(g.beam([s * w, 0, f], [s * w, y - .05, f], .032), g.beam([s * w, 0, b - .04], [s * w, y - .05, b], .032), g.beam([s * w, y - .05, b], [s * w, y + .42, b - .09], .030)) for s in (-1, 1)]; g.box([0, y + .33, b - .085], [.42, .20, .028], SEATC, .012)
FOLD = dict(uL=(0, -.55, 1), uR=(-.04, -.40, .99), el=(1, -.4, 0), ebL=121, ebR=98, tw=100)      # one forearm in front of the other
ex('Sit to Stand', 'q g.9 h.4 ad.3', [dict(hip=(0, .530, -.335), lean=4), dict(hip=(0, .56, -.25), lean=40, nod=-14), dict(hip=(0, .945, -.01), lean=2)], 4.0, [(0, 0), (.04, 0), (.17, 1), (.42, 2), (.54, 2), (.80, 1), (.94, 0), (1, 0)], {'fw': .085, 'fo': 9, 'kn': (.22, 0, 1), **FOLD}, root='fix', rig='palm', af='c', gear=still_chair, camera=(1, .18, .6), wrong=[CAVE(a=.5), M('heels', 'Heels come off the floor', 'feet', 'side', add(1, 0, fp=16)), M('drop', 'Dropping onto the seat', 'hips', 'side', lambda K, w: K.append(type(K[0])({**K[1], 'hip': V(0, .70, -.20), 'lean': 16, 'bend': 14, 'nod': 6})), dict(times=[(0, 0), (.04, 0), (.17, 1), (.42, 2), (.66, 2), (.735, 3), (.785, 0), (1, 0)]))])
# --- at a desk, next to a wall, standing
def desk(y=.74, z=.62): return lambda g: (g.box([0, y - .015, z + .33], [1.30, .03, .66], 0xC9A67B, .008), [g.beam([s * .58, 0, z + e], [s * .58, y - .03, z + e], .04) for s in (-1, 1) for e in (.06, .60)], [g.beam([s * .58, y - .06, z + .06], [s * .58, y - .06, z + .60], .035) for s in (-1, 1)])
def ondesk(y, z, x=.20, hy=0): return dict(fl=1, hw=(x, y / 1.0, z), th=(-1, .2, 0), el=(.8, -.2, -.6), hy=hy)
MIX = dict(arm='mix', palm=True, rig='palm-flat')
ex('Desk Push-Up', 'ch tr.7 fd.6 co.4', [dict(hip=(0, .845, .19), lean=37), dict(hip=(0, .775, .265), lean=52)], 3.2, REP, {'fw': .06, 'fo': 0, 'fp': 32, 'fz': -.40, 'nod': -8, **ondesk(.74, .82, .24)}, root='fix', gear=desk(), camera=(1, .18, .5), wrong=[M('sag', 'Hips drop', 'hips', 'side', add(1, .6, lean=-9, bend=0, hip=(0, -.06, .04))), M('flare', 'Elbows flare out', 'elbows', 'home', add(1, .2, el=(.8, .5, .6))), half('Not low enough', 'elbows', .45)], real=('hw',), **MIX)
ex('Standing Shoulder Stretch at a Desk', 'la ch.6 h.5', [dict(hip=(0, .93, -.06), lean=50, nod=-4), dict(hip=(0, .895, -.26), lean=86, bend=-10, nod=6)], 6.0, SLOW, {'fw': .08, 'fo': 4, 'fz': -.21, 'kn': (.1, 0, 1), **ondesk(.74, .72, .20)}, root='fix', gear=desk(), camera=(1, .18, .5), wrong=[ROUND(32), M('neck', 'Head drops below the arms', 'neck', 'side', add(1, 0, nod=34))], real=('hw',), **MIX)
ex('Supported Heel Raise', 'ca', [dict(fp=0, hip=(0, .950, .03)), dict(fp=34, hip=(0, 1.020, .07))], 3.0, REP, {'fw': .06, 'fo': 4, 'kn': (.1, 0, 1), 'lean': 6, 'fz': .06, **ondesk(1.0, .42, .22)}, root='fix', gear=desk(1.0, .33), camera=(1, .16, .55), wrong=[half('Not high enough', 'feet', .45, 'side'), M('lean', 'Leaning on the hands', 'torso', 'side', add(1, .3, lean=16, hip=(0, -.01, -.04))), TEMPO], real=('hw',), **MIX)
WALL = lambda z, h=2.1: lambda g: g.box([0, h / 2, z + .03], [1.6, h, .06], 0xDDE2E6, .01)
ex('Standing Calf Stretch at a Wall', 'ca', [dict(hip=(0, .885, .06), lean=10), dict(hip=(0, .845, .17), lean=16)], 6.0, SLOW, {'fw': .055, 'foR': 2, 'foL': 0, 'fzR': .26, 'fzL': -.46, 'knR': (.1, 0, 1), 'knL': (.05, 0, 1), 'fl': 1, 'hw': (.17, 1.32, .62), 'el': (.5, -1, -.4)}, root='fix', arm='mix', palm=True, onto=ONTO_FRONT, rig='palm-flat', gear=lambda g: WALL(.62 * g.S)(g), camera=(1, .16, .45), wrong=[M('heels', 'Heel comes off the floor', 'feet', 'side', add(1, 0, 'L', fp=22)), M('foot', 'Back foot turns out', 'feet', 'home', add(1, 1, 'L', fo=38)), ARCH(-18)])
ex('Standing Back Extension', 'lb co.5 hf.4', [dict(), dict(lean=-9, bend=-20, nod=-6, hip=(0, 0, .02))], 4.6, SLOW, {'fw': .08, 'fo': 8, **HIPS}, root='bal', rig='palm', camera=(1, .16, .5), wrong=[NECK(-28, 'Head is thrown back'), M('knees', 'Knees bend', 'knees', 'side', add(1, 0, drop=.045))])
ex('Standing Quad Stretch', 'q hf.6', [dict(hfL=4, kbL=126, hL=(-.05, -.545, -.24)), dict(hfL=-14, kbL=134, hL=(-.04, -.50, -.33))], 6.0, SLOW, {'fwR': .022, 'foR': 4, 'knR': (.06, 0, 1), 'haL': 0, 'apL': 26, 'thL': (-1, 0, .2), 'elL': (.5, .2, -1), 'uR': (.55, -1, .25), 'elR': (.4, 0, -1), 'ebR': 20, 'twR': 90, 'drop': .004}, root='bal', legL='fk', lf='w', stand='R', arm='fk', armL='ik', soft=True, rig='palm', camera=(-1, .16, .5), wrong=[ARCH(-22), M('open', 'Knee drifts out to the side', 'knees', 'front', add(1, 0, 'L', ha=24)), TEMPO])
ex('Standing Arm Swings', 'ch rd.8 ub.5', [dict(uL=(-.42, -.17, 1), uR=(-.42, .04, 1), sh=(.01, 0, .02)), dict(u=(1, -.06, -.16), sh=(0, 0, -.025))], 1.8, [0, .5], {'fw': .085, 'fo': 9, 'el': (.5, -1, 0), 'eb': 10, 'tw': 150}, root='bal', flow=True, rig='palm', camera=(.55, .16, 1), wrong=[SHRUG, ARCH(-18)])
def swayed(a): return dict(hip=(.055 * np.sin(a), 0, .050 * np.cos(a)), side=7 * np.sin(a), pside=-6 * np.sin(a), lean=-6 * np.cos(a), bend=6 * np.cos(a))
ex('Standing Hip Circles', 'ob lb.6 g.5 co.5', [swayed(2 * np.pi * j / 8) for j in range(8)], 3.6, None, {'fw': .09, 'fo': 10, 'kn': (.2, 0, 1), 'drop': .012, **HIPS}, root='high', flow=True, rig='palm', camera=(.6, .18, 1), wrong=[M('shoulders', 'Shoulders swing instead of the hips', 'torso', 'home', each(lambda k, x: k.update(hip=(0, 0, 0), side=3.0 * num(k['side']), bend=2.5 * num(k['bend']))))])
