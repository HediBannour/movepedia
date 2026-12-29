"""More squats: the stances, loads, rhythms and supports that people look for by name. Written for Movepedia."""
from lib import *
from extra import *
from mistakes import M as MK, TEMPO, add, each, half, heels, knees, num, slouch, tip, back as rounds
from sets.a_squat import FEET, UP, LOW, OH, RACK, SHOULDERS, bands, touch_box, wedge, smith, squat_band
from sets.b_lunge import ONE_, cos, WOODC
from sets.d_hinge import KB
from sets.i_raise import landmine, mined

SIT_LOW = dict(drop=.222, lean=31, hip=(0, 0, -.03)); STOP = dict(times=(.05, .46, .57, .92), seconds=4.5)
SHALLOW = half('Squat is too shallow', 'hips', .52, 'side')
# --- bar on the back
BS = 'Barbell Squat'
vary(BS, 'Low-Bar Back Squat', 'g q.95 ad.6 h.5 lb.5', base=back_bar(-.035, 0, .21), low=dict(drop=.228, lean=47))
vary(BS, 'Wide-Stance Barbell Squat', 'g ad.95 q.85 h.4 lb.4', base=dict(fw=.155, fo=30, kn=(.6, 0, 1)), low=dict(drop=.228, lean=35))
vary(BS, 'Narrow-Stance Barbell Squat', 'q g.75 ad.35 lb.4 h.3', base=dict(fw=.062, fo=9, kn=(.14, 0, 1)), low=dict(drop=.235, lean=41))
vary(BS, 'Tempo Barbell Squat', times=(.03, .56, .62, .92), seconds=6.4)
vary(BS, 'Barbell Quarter Squat', 'q g.6 lb.35 ca.3', low=dict(drop=.085, lean=16), seconds=3.2, wrong=[knees(.36), tip(16), heels(25)])
vary(BS, 'Barbell Speed Squat', seconds=2.5, times=(.06, .54, .57, .82), prop='bar', wrong=[knees(), tip(18), heels(24)])
vary(BS, 'One-and-a-Quarter Squat', keys=[UP, LOW, dict(drop=.150, lean=27)], times=[(0, 0), (.04, 0), (.36, 1), (.40, 1), (.53, 2), (.55, 2), (.67, 1), (.70, 1), (.96, 0), (1, 0)], seconds=5.8)
vary(BS, 'Barbell Squat with Chains', also=chains, prop='bar')
vary(BS, 'Reverse Band Squat', also=hung)
vary(BS, 'Heel-Elevated Barbell Squat', 'q g.65 ad.4 lb.3', base=dict(fp=12, fy=.008), low=dict(drop=.256, lean=26), also=wedge)
vary(BS, 'Pin Squat', 'q g.95 h.4 lb.45 co.35', keys=[LOW, UP], times=(.10, .46, .52, .92), seconds=4.4, also=pins, wrong=[tip(18), knees(), rounds(26, 0)])
vary('Barbell Box Squats', 'Box Squat with Bands', also=bands, prop='bar'); vary('Barbell Box Squats', 'Box Squat with Chains', also=chains, prop='bar')
def safety(g):
    on_body(-1)(g); b = shoulder_point(g, -1); g.rod(lambda i: b(i) - V(.19, 0, 0), lambda i: b(i) + V(.19, 0, 0), .040, PAD)
    for s, k in SIDES:      # the two arms of the bar go over the shoulders and down to the hands
        way = [shoulder_point(g, a, s * .115 * g.S, V(0, y, z) * g.S) for a, y, z in ((-1, 0, 0), (-1, .075, .054), (1, .082, -.082), (1, .049, -.027), (1, -.011, .043))]; last = way[-1]
        [g.rod(p, q, .018, PAD) for p, q in zip(way, way[1:])]; g.rod(last, lambda i, p=last, k=k: g.grip(k, i) + unit(g.grip(k, i) - p(i)) * .06, .018, PAD)
vary(BS, 'Safety Bar Squat', 'q g.9 ad.45 ub.45 lb.4', base=dict(h=(-.085, -.10, .21), th=(0, 1, -.5), el=(.35, -1, -.1)), low=dict(drop=.245, lean=32), arm='ik', rig='grip', prop=None, gear=safety)
# --- bar in front
FQ = 'Front Squat'; RAISED = V(0, .045, -.012)      # arms held out in front lift the shoulder muscle under the bar
vary(FQ, 'Pause Front Squat', times=(.04, .36, .66, .95), seconds=5.2)
vary(FQ, 'Front Box Squat', 'q g.85 ad.4 co.4 ub.35', low=dict(drop=.222, lean=26, hip=(0, 0, -.03)), also=touch_box, **STOP)
vary(FQ, 'Frankenstein Squat', base=dict(u=(.02, .10, 1), el=(.9, -.5, 0), eb=5, tw=170), low=dict(lean=20), arm='fk', prop=None, gear=on_body(1, off=RAISED))
vary(FQ, 'Cross-Arm Front Squat', base=dict(uL=(-.08, -.06, 1.03), uR=(-.10, .19, 1.03), el=(1, .15, 0), ebL=114, ebR=122, tw=170), arm='fk', af='c', prop=None, gear=on_body(1, off=RAISED))
BHUG, BAGH = hugged(.27, .15); vary('Zercher Squat', 'Sandbag Bear Hug Squat', 'q g.85 co.6 ub.5 bi.4', base=dict(el=(1, -.45, .1)), also=BAGH, **BHUG)
vary('Zercher Squat', 'Sandbag Zercher Squat', base=dict(uL=(.02, -1, .32), uR=(.05, -.99, .32), el=(.2, -1, .2), ebL=101, ebR=85, tw=12), prop=None, rig='palm', also=on_forearms())
# --- kettlebells
vary('Dumbbell Front Squat', 'Kettlebell Front Squat', 'q g.8 ad.4 co.5 ub.35', base=RACK, prop='kettlebell-rack')
vary('Dumbbell Front Squat', 'Offset Squat', 'q g.8 ob.6 co.6 ad.4', base={**{k + 'L': v for k, v in RACK.items()}, 'uR': (1, -.10, .25), 'elR': (0, -1, -.2), 'ebR': 8, 'twR': 170}, prop='kettlebell-rack', held='L', wrong=[MK('side', 'Leaning to one side', 'torso', 'front', add(1, 0, side=-14)), knees(), heels()])
vary('Dumbbell Sumo Squat', 'Kettlebell Sumo Squat', base={**KB, 'h': (-.135, -.60, .10)}, prop='goblet-kettlebell')
vary('Dumbbell Overhead Squat', 'One-Arm Kettlebell Overhead Squat', 'q g.8 sd.6 co.7 ob.5 ub.45', all=dict(uR=(.9, .05, .45), elR=(0, -1, -.2), ebR=10, twR=170), prop='kettlebell-rack', held='L')
# --- one weight in front of the chest
GS = 'Dumbbell Goblet Squat'
vary(GS, 'Goblet Box Squat', low=SIT_LOW, also=touch_box, **STOP)
vary(GS, 'Goblet Sumo Squat', 'ad g.95 q.9 co.35', base=dict(fw=.18, fo=32, kn=(.62, 0, 1)), low=dict(drop=.212, lean=18))
vary(GS, 'B-Stance Goblet Squat', 'q g.9 ad.4 co.35', base=dict(fzL=-.15, fpL=36, fw=.070, fo=8, kn=(.15, 0, 1), knL=(.12, -.1, 1)), low=dict(drop=.222, lean=28), stand='R')
vary(GS, 'Goblet Squat Hold', keys=[dict(), dict(bend=2)], base=dict(drop=.250, lean=24), times=HOLD, seconds=4.0, wrong=[heels(18), rounds(24, 1), knees(.36)])
BALLH = dict(h=(-.09, -.14, .24), th=(.2, 1, 0), el=(.8, -1, 0))
vary(GS, 'Medicine Ball Squat', base=BALLH, prop='medball')
PLATE = dict(th=(0, 1, 0), el=(.9, -.6, 0))
vary(GS, 'Plate Counterbalance Squat', 'q g.85 ad.5 fd.4 co.4', base=PLATE, top=dict(h=(-.02, -.16, .26)), low=dict(h=(-.02, -.02, .55), drop=.262, lean=26), prop='plate-front')
vary(GS, 'Goblet Squat to Curl', 'q bi.8 g.85 co.4', keys=[dict(drop=.004, lean=2, **GOBLET), dict(drop=.258, lean=25, **GOBLET), dict(drop=.258, lean=27, h=(-.130, -.445, .330), th=(.1, 1, .15), el=(.5, -1, -.2))], times=[(0, 0), (.04, 0), (.28, 1), (.32, 1), (.48, 2), (.52, 2), (.68, 1), (.72, 1), (.96, 0), (1, 0)], seconds=5.6)
# --- body weight
BW = 'Bodyweight Squat'
vary(BW, 'Sumo Squat', 'ad g.95 q.85 h.3', id='bodyweight-sumo-squat', base=dict(fw=.19, fo=33, kn=(.66, 0, 1)), low=dict(drop=.205, lean=24))
vary(BW, 'Heel-Elevated Bodyweight Squat', 'q g.65 ad.4', base=dict(fp=12, fy=.008), low=dict(drop=.262, lean=26), also=wedge)
vary(BW, 'Narrow-Stance Bodyweight Squat', 'q g.75 ad.35 ca.3', base=dict(fw=.050, fo=5, kn=(.08, 0, 1)), low=dict(drop=.230, lean=44))
vary(BW, 'Prisoner Squat', 'q g.85 ad.5 ub.4 h.3', base=dict(hd=HEAD['hd']), all=dict(el=HEAD['el']), low=dict(lean=36))
vary(BW, 'Squat Pulses', keys=[{**FRONT, 'drop': .245, 'lean': 40}, {**FRONT, 'drop': .178, 'lean': 32}], times=(.06, .46, .54, .94), seconds=1.8, wrong=[knees(), heels(25), rounds(24, 1)])
vary(BW, 'Squat Hold', keys=[dict(), dict(bend=2)], base={**FRONT, 'drop': .215, 'lean': 38}, times=HOLD, seconds=4.0, wrong=[knees(.36), heels(25), rounds(24, 1)])
vary(BW, 'Deep Squat Hold', 'hf ad.8 ca.5 g.4', keys=[dict(), dict(bend=2)], base=dict(drop=.272, lean=24, fw=.115, fo=22, kn=(.5, 0, 1), uL=(.09, -.74, .94), uR=(.11, -.76, .95), el=(1, -.2, -.3), ebL=107, ebR=89, tw=40), times=HOLD, seconds=4.0, af='c', wrong=[heels(22), rounds(30, 1), knees(.40)])
vary(BW, 'Squat with Mini Band', 'g ab.9 q.95 ad.3', also=lambda g: g.loop('thigh', .75, .05))
FLAT_ = dict(drop=.285, lean=70, flL=1, hwL=(.03, 0, .17)); RH0, RH1, RH2, RH3 = {**UP, 'h': (.08, -.62, .03), 'th': (0, 0, 1)}, dict(**FLAT_, twist=12, hR=(.02, -.40, .28)), dict(**FLAT_, twist=27, look=10, hR=(.54, .06, .20), thR=(-.2, .5, .8)), dict(**FLAT_, twist=42, look=24, hR=(.10, .62, .02), thR=(-1, .1, .2)); REACHES = [RH0, RH1, RH1, RH2, RH3, RH3, RH2, RH1]
ex('Squat with Reach', 'ub ad.8 q.6 ob.6 hf.4', REACHES, 6.0, [0, .25, .29, .385, .48, .61, .70, .79], {**FEET, 'fw': .115, 'fo': 22, 'kn': (.45, 0, 1)}, flow=True, arm='mix', palm=True, rig='palm', af='w', camera=(.8, .24, 1), wrong=[heels(20), rounds(24, 0), MK('arms', 'Only the arm moves', 'torso', 'home', each(lambda k, x: k.update(twist=.15 * num(k['twist']), look=0)))])
SIDEKICK = dict(drop=.008, lean=4, side=7, hip=(.15, 0, 0), fwL=.342, fyL=.34, fpL=0, foL=4, knL=(.1, 0, 1), **CHEST)
DOWN = dict(drop=.225, lean=36, **CHEST); TALL = dict(drop=.006, lean=2, **CHEST)
def squat_then(name, m, key, wrong, **kw): ex(name, m, [TALL, DOWN, TALL, key, mirror(key)], 7.0, [(0, 0), (.02, 0), (.15, 1), (.18, 1), (.30, 2), (.39, 3), (.42, 3), (.50, 0), (.52, 0), (.65, 1), (.68, 1), (.80, 2), (.89, 4), (.92, 4), (1, 0)], {**FEET, **kw.pop('base', {})}, root='high', af='c', camera=(.7, .22, 1), wrong=wrong, **kw)
squat_then('Squat with Side Leg Raise', 'g ab.9 q.9 ad.4', dict(drop=.008, lean=4, side=7, hip=(.14, 0, 0), upL=1, hfL=4, haL=50, kbL=3, apL=8, **CHEST), [knees(), heels(18), TEMPO], base=dict(hf=4, ha=50, kb=3, ap=8), leg='mix', lf='w')
CHAMBER = dict(drop=.010, lean=-4, hip=(.13, 0, -.02), upL=1, hfL=78, kbL=108, apL=10, **CHEST); KICK = {**CHAMBER, 'lean': -9, 'hfL': 80, 'kbL': 6}
ex('Squat to Front Kick', 'q g.85 hf.8 co.4', [TALL, DOWN, TALL, CHAMBER, KICK, mirror(CHAMBER), mirror(KICK)], 7.0, [(0, 0), (.02, 0), (.14, 1), (.17, 1), (.27, 2), (.34, 3), (.39, 4), (.42, 4), (.46, 3), (.52, 0), (.54, 0), (.64, 1), (.67, 1), (.77, 2), (.84, 5), (.89, 6), (.92, 6), (.95, 5), (1, 0)], {**FEET, 'hf': 78, 'kb': 108, 'ap': 10}, leg='mix', lf='w', root='high', af='c', camera=(.7, .22, 1), wrong=[knees(), heels(18), TEMPO])
ex('Shrimp Squat', 'q g.9 ad.4 hf.3', [dict(drop=.006, lean=6, hf=-8, kb=136, hL=(-.05, -.54, -.28)), dict(drop=.292, lean=38, twist=-14, look=14, hf=-20, kb=148, hL=(-.05, -.42, -.42), shL=(0, -.01, -.03))], 4.4, LOWER, {**ONE_, 'ap': 26, 'thL': (-1, 0, .2), 'elL': (.6, .2, -1), 'uR': (.06, -.06, 1), 'elR': (.9, -.5, 0), 'ebR': 8, 'twR': 100}, legL='fk', lf='w', root='balx', arm='fk', armL='ik', soft=True, gear=lambda g: g.mat(-.75, .45), wrong=[knees(.40, 'R'), tip(20), MK('heels', 'Heel comes off the floor', 'feet', 'side', add(1, 0, 'R', fp=22))])
vary('Pistol Squat', 'Kettlebell Pistol Squat', 'q g.9 ad.4 hf.4 co.4', all=GOBLET, low=dict(lean=38, drop=.266), prop='goblet-kettlebell', arm='ik', af='c')
vary('Dumbbell Cossack Squat', 'Kettlebell Cossack Squat', prop='goblet-kettlebell')
vary('Cossack Squat', 'Barbell Cossack Squat', 'ad q.95 g.9 co.4', base=back_bar(), prop='bar', arm='bar', barf='back', load=.4)
vary('Barbell Overhead Squat', 'Stick Overhead Squat', 'q g.8 ub.6 sd.4 co.4', prop='stick')
# --- plies: heels together or wide apart, trunk upright
BARRE = {'h': (.30, 1.02, .22), 'th': (-.95, 0, .2), 'elR': (.6, -1, -.4), 'uL': (.62, -.62, .55), 'elL': (.7, .2, -.9), 'ebL': 34, 'twL': 40}
PL = dict(armR='ik', hand='w', root='high', gear=support(), camera=(-.55, .2, 1))
FALL = [MK('knees', 'Knees roll inwards', 'knees', 'front', add(1, .1, kn=(-.7, 0, .4))), tip(20), heels(22)]
ex('Demi-Plié', 'q ad.8 g.6 ca.5', [dict(drop=.004), dict(drop=.072)], 3.8, LOWER, {'fw': .039, 'fo': 62, 'kn': (1, 0, .45), **BARRE}, id='demi-plie', wrong=FALL, **PL)
ex('Grand Plié', 'ad q.95 g.8 ca.4', [dict(drop=.020), dict(drop=.190)], 4.6, LOWER, {'fw': .190, 'fo': 56, 'kn': (1, 0, .55), **BARRE, 'elR': (.1, -1, -.4)}, id='grand-plie', wrong=FALL, **PL)
FISTS = dict(u=(.38, -.80, -.62), el=(.5, 0, -1), eb=104, tw=5)
ex('Horse Stance', 'q ad.9 g.8 ab.4', [dict(), dict(bend=1, drop=.196)], 4.0, HOLD, {'fw': .235, 'fo': 14, 'kn': (.9, 0, .8), 'drop': .192, 'lean': 4, **FISTS}, root='bal', af='c', wrong=[tip(22, start=1.), knees(.60), MK('high', 'Hips too high', 'hips', 'side', each(lambda k, x: k.update(drop=num(k['drop']) * .45)))], camera=(.5, .2, 1))
# --- smith machine, bands, balls, landmine
vary('Smith Machine Squat', 'Smith Machine Sumo Squat', 'g ad.95 q.85 h.3', base=dict(fw=.175, fo=33, kn=(.66, 0, 1)), low=dict(drop=.215, lean=14))
vary('Smith Machine Squat', 'Smith Machine Box Squat', low=dict(drop=.220, lean=22), also=touch_box, **STOP)
vary('Dumbbell Thruster', 'Band Squat to Press', prop=None, rig='grip', gear=squat_band)
def behind_knees(g):
    p = V(0, .52, 1.25); g.beam([0, 0, 1.30], [0, 1.2, 1.30], .08); g.box([0, .02, 1.30], [.6, .04, .3]); g.belt(p - V(.035, 0, 0), p + V(.035, 0, 0), lambda i: (g.limb('L', .15, -.06, i) + g.limb('R', .15, -.06, i)) / 2 - p, names=('thighL', 'thighR', 'shinL', 'shinR'), near=.02)
ex('Spanish Squat', 'q g.4 ad.3', [dict(hip=(0, .945, -.16), lean=2, **LOOSE), dict(hip=(0, .56, -.45), lean=10, **FRONT)], 4.2, LOWER, {'fw': .085, 'fo': 8, 'kn': (.16, .1, 1)}, root='fix', gear=behind_knees, camera=(1, .22, .6), wrong=[tip(20), knees(.36), SHALLOW])
R_ = .27
def ball_wall(g):
    q = lambda i: g.at('hips', i) + V(0, .16 * g.S, 0); from flow import skin_part
    p = skin_part(g.b, ('chest', 'pelvis'), 3); z = min(p.pose(g.M[i])[:, 2].min() for i in (0, g.n // 2)); w = z - 2 * R_ + .05; g.box([0, 1.05, w - .03], [1.4, 2.1, .06], WALL, .01)
    y0 = q(0)[1]; at = lambda i: V(0, (q(i)[1] + y0) / 2 + .02, w + R_ - .01); g.move(2, 2 * R_, 2 * R_, BLUE, lambda i: at(i) - V(0, R_, 0), lambda i: at(i) + V(0, R_, 0))
ex('Stability Ball Wall Squat', 'q g.75 ad.35 co.3', [dict(hip=(0, .945, -.13), lean=-3), dict(hip=(0, .53, -.17), lean=-1)], 4.2, LOWER, {**FEET, 'fz': .16, **HIPS}, root='fix', gear=ball_wall, camera=(1, .22, .6), wrong=[knees(.40), heels(16), SHALLOW])
WS = 'Wall Sit'
def lap_plate(g):
    c = lambda i: (g.limb('L', .80, .0, i, 'thigh') + g.limb('R', .80, .0, i, 'thigh')) / 2; from flow import skin_part
    t = max(skin_part(g.b, ('thighL', 'thighR'), 2).pose(g.M[0])[:, 1]) + .004; p = lambda i: V(0, t, c(i)[2]); g.move(0, .34, .34, RUBBER, p, lambda i: p(i) + V(0, .05, 0)); g.move(0, .09, .09, STEEL, p, lambda i: p(i) + V(0, .053, 0))
vary(WS, 'Weighted Wall Sit', 'q g.65 ad.4 ca.3', base=dict(u=(.30, -.86, .70), el=(.9, -.3, -.5), eb=34, tw=30), also=lap_plate)
vary(WS, 'Single-Leg Wall Sit', 'q g.7 hf.5 ab.4', base=dict(hf=84, kb=8, ap=-8, ha=2, fwR=.045), legL='fk', lf='w')
vary(WS, 'Wall Sit with Ball Squeeze', 'q ad.9 g.6', base=dict(kn=(.15, .4, 1)), also=lambda g: g.move(2, .17, .17, BLUE, lambda i: (g.at('kneeL', i) + g.at('kneeR', i)) / 2 - V(0, .08, .03), lambda i: (g.at('kneeL', i) + g.at('kneeR', i)) / 2 + V(0, .09, -.03)))
ENDH = dict(h=(-.14, -.10, .20), th=(.2, 1, .3), el=(.6, -1, -.2)); FARH = dict(lean=13, h=(-.14, -.10, .38)); NEARH = dict(lean=17, h=(-.14, -.09, .16)); FARMINE = landmine(z=2.1)      # the end of a long bar goes round its joint: out in front at the top, close to the chest at the bottom
ex('Landmine Squat', 'q g.85 ad.5 co.4', [dict(drop=.012, **FARH), dict(drop=.250, **NEARH)], 4.0, LOWER, {**FEET, 'fw': .11, 'fo': 20, 'kn': (.42, 0, 1), **ENDH}, arm='ik', af='c', root='bal', rig='grip', gear=FARMINE, camera=(1, .22, .8), wrong=[knees(), heels(18), rounds(26, 0)])
ex('Landmine Squat to Press', 'q g.85 fd.8 tr.6 co.4', [dict(drop=.012, **FARH), dict(drop=.250, **NEARH), dict(drop=.006, lean=16, h=(-.14, .22, .55), el=(.9, -.6, .1))], 4.4, [(0, 0), (.04, 0), (.34, 1), (.38, 1), (.58, 0), (.72, 2), (.79, 2), (.96, 0), (1, 0)], {**FEET, 'fw': .11, 'fo': 20, 'kn': (.42, 0, 1), **ENDH}, arm='ik', af='c', root='bal', rig='grip', gear=FARMINE, camera=(1, .22, .8), wrong=[knees(), rounds(26, 0), TEMPO])
GUARD_ = dict(u=(.10, -.80, .62), el=(.35, -1, -.1), eb=128, tw=70)
ex('Bob and Weave', 'q g.7 ob.7 co.6 ca.3', [dict(drop=.045, lean=10, hip=(-.11, 0, 0), twist=-6), dict(drop=.150, lean=24, hip=(-.04, 0, .02)), dict(drop=.150, lean=24, hip=(.04, 0, .02)), dict(drop=.045, lean=10, hip=(.11, 0, 0), twist=6), dict(drop=.150, lean=24, hip=(.04, 0, .02)), dict(drop=.150, lean=24, hip=(-.04, 0, .02))], 3.4, [0, .18, .32, .5, .68, .82], {'fw': .15, 'fo': 12, 'fzL': .10, 'fzR': -.12, 'fpR': 16, 'kn': (.3, 0, 1), **GUARD_}, flow=True, root='high', af='c', camera=(.6, .2, 1), wrong=[slouch(26), MK('arms', 'Hands drop from the face', 'arms', 'home', add(1, 1, u=(0, -.3, -.5), eb=-60)), TEMPO])
CBL = dict(h=(-.115, -.22, .20), th=(.2, .9, .3), el=(.7, -1, -.2))
def low_pulley(g): p = g.tower(1.15, .30, back=1, height=2.0); g.cable(p, g.rope(p, .12))
ex('Cable Squat', 'q g.85 ad.4 ub.4 bi.3', [dict(drop=.010, lean=0), dict(drop=.250, lean=18)], 4.0, LOWER, {**FEET, **CBL}, arm='ik', af='c', rig='grip', root='bal', gear=low_pulley, camera=(1, .22, .7), wrong=[knees(), tip(20), rounds(26, 0)])
def shoulder_mine(g):
    """The end of the bar lies on one shoulder and goes on in front of it, where the hand holds it, with the plate behind the back; the other end turns on the floor behind the body."""
    p = lambda i: g.at('shoulderL', i) + V(.045, .06, -.02); q = V(-.12, .05, -1.95); mined(g, p, q, .25); g.box([-.12, .03, -1.98], [.30, .06, .30], DARK)
MINE = dict(hL=(-.02, .14, .10), thL=(0, .62, .78), hR=(-.305, .155, .14), thR=(0, .62, .78)); MINED = dict(hL=(-.02, .12, .11), thL=(0, .49, .87), hR=(-.305, .13, .155), thR=(0, .49, .87))
ex('Landmine Hack Squat', 'q g.75 ad.35', [dict(hip=(0, .935, .03), lean=-16, **MINE), dict(hip=(0, .52, .02), lean=6, **MINED)], 4.0, LOWER, {**FEET, 'fz': .30, 'kn': (.3, .2, 1), **MINE, 'el': (.3, -1, .5)}, root='fix', arm='ik', rig='grip', exact=True, grasp={'L': (-1, 2), 'R': (-1, 2)}, gear=shoulder_mine, camera=(1, .22, .7), wrong=[knees(.40), heels(16), SHALLOW])
