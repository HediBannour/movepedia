"""Variants of movements that are already here: another load, another stance, another way through. Written for Movepedia."""
import lib
from lib import *
from extra import *
from flow import laid, onto
from gear import FRAME, RUBBER, STEEL, STRAP, WOOD
from mistakes import M, TEMPO, add, arch, each, heels, knees, num, shrug, slouch, tip, back as rounds
from route import route
from sets.a_squat import smith
from sets.b_lunge import M as LEGS, SPLIT, split
from sets.d_hinge import FT, HM
from sets.h_press import CK, two
from sets.i_raise import landmine, shrug as shrugged, turned
from sets.k_rows import KN, KNEEL
from sets.e_glutes import FOURS
from sets.m_core import UPT, decl, matf
from sets.mv_c_office import sit
from sets.mv_g_squats import low_pulley, safety
from sets.mv_h_lunges import OVER, WOODC
from sets.mv_i_hinges import SWM, SWW
from sets.mv_w_locomotion import IN_PLACE, LEANK, LOWK, MAR, floor_goes, knee_up, pump
from sets.mv_z_loads import bell
from sets.n_power import CB, DIPJ, EXT, FLOOR_, HIGH, JM, KNEE, LN, LO_, MID_, OH, OL, POWER, REC, SCATCH, SD, TALL, fly, jump, seq
from sets.p_straps import IN2, front
PULLEY = dict(h=(-.115, -.22, .225), th=(.2, .9, .3), el=(.7, -1, -.2))
def keys_of(name): return next(e for e in lib.ALL if e['name'] == name)['spec']['keys']

# --- the other hand holds a kettlebell as well
vary('Kettlebell Windmill', 'Double Kettlebell Windmill', 'ob g.7 h.7 sd.6 co.7 fa.5', low=dict(pside=-50, lean=22, twist=10, uR=(-.24, -1, .20)), also=bell(lambda t: 1, hang=True))
decl('Weighted Decline Sit-Up', keys_of('Decline Sit-Up'), 3.6, UPT, {'h': (-.130, -.12, .20), 'th': (.1, 1, .15), 'el': (.6, -1, -.1)}, prop='goblet-dumbbell', arm='ik')
# --- pulls to the chest with the feet wide
WIDE_ = dict(fw=.17, fo=30, kn=(.75, 0, 1))
ex('Kettlebell Sumo High Pull', 'g q.8 sd.7 tp.7 ad.6 h.5 ub.5 bi.4', [dict(drop=.195, lean=54, h=(-.135, -.62, -.08), nod=-12), dict(drop=.004, lean=0, h=(-.135, -.60, .12)), dict(drop=-.014, lean=-2, fp=10, h=(-.135, -.08, .20), el=(1, .6, -.1), sh=(0, .03, 0)), dict(drop=.03, lean=8, h=(-.135, -.50, .16))], 2.8, [0, .32, .46, .64], {**WIDE_, 'th': (0, 0, 1), 'el': (1, -.1, -.4)}, flow=True, prop='goblet-kettlebell', arm='ik', load=.4, root='bal', camera=(1, .22, .75), wrong=[rounds(30, 0, -4), M('arms', 'Arms pull too early', 'elbows', 'side', each(lambda k, x: k.update(h=num(k['h']) + V(0, .10, .04)) if num(k['h'])[1] < -.55 else None)), knees()])
seq('Sumo Deadlift High Pull', 'g q.8 tp.8 sd.6 ad.6 h.6 ub.6 bi.4', [(0, {**FLOOR_, 'lean': 56, 'drop': .215}), (.22, {**KNEE, 'lean': 50}), (.36, POWER), (.44, EXT), (.53, HIGH), (.64, {**TALL, 'bar': (-.52, .12), 'el': (1, .2, -.3)}), (.74, TALL), (.87, {**KNEE, 'lean': 50})], 3.6, {**CB, 'fw': .19, 'fo': 32, 'kn': (.8, .1, 1), 'gw': .095}, **OL, quick=[(.36, .53)], wrong=faults('Clean High Pull'))
# --- hinges
ex('Landmine Romanian Deadlift', HM, [dict(drop=.006, lean=3, h=(-.150, -.585, .13)), dict(drop=.062, lean=60, h=(-.150, -.60, .02))], 4.0, LOWER, dict(fw=.085, fo=8, kn=(.2, 0, 1), th=(-.1, .2, 1), el=(.6, 0, -1)), arm='ik', root='bal', rig='grip', load=.4, gear=landmine(z=2.1), camera=(1, .22, .75), wrong=[*(m for m in faults('Barbell Romanian Deadlift') if m[0] != 'over'), M('over', 'Leaning back at the top', 'back', 'side', add(0, 1, lean=-10, bend=-13, h=(0, -.02, .17)))])
vary('Safety Bar Squat', 'Safety Bar Good Morning', 'h g.8 lb.8 ub.5', low=dict(drop=.045, lean=64, nod=-12), wrong=faults('Good Mornings'))
split('Safety Bar Split Squat', LEGS + ' ub.4', dict(h=(-.085, -.10, .21), th=(0, 1, -.5), el=(.35, -1, -.1)), arm='ik', rig='grip', gear=safety)
vary('Barbell Stiff Leg Deadlifts', 'Wide-Stance Stiff-Leg Deadlift', 'h ad.85 g.8 lb.7 fa.35', base=dict(fw=.200, fo=28, kn=(.55, 0, 1), gw=.110))
vary('Barbell Romanian Deadlift', 'Sumo Romanian Deadlift', 'g h.9 ad.85 lb.6 fa.35', base=dict(fw=.190, fo=32, kn=(.75, 0, 1), gw=.100))
vary('Dumbbell Romanian Deadlift', 'Dumbbell Sumo Romanian Deadlift', 'g h.9 ad.85 lb.6 fa.35', base=dict(fw=.190, fo=32, kn=(.75, 0, 1)), all=dict(u=(-.02, -1, .10), tw=95))
# --- rows, raises, shrugs
shrugged('Smith Machine Behind-the-Back Shrug', dict(lean=2, u=(.12, -1, -.24), el=(.4, 0, -1), eb=6, tw=178), 'tp ub.7 rd.3', prop='bar-heavy', gear=smith, root='high')
ex('Cable Iron Cross', 'ch la.8 tr.3 co.3', [dict(u=(1, .12, .10), eb=10), dict(u=(.20, -1, .16), eb=6)], 3.6, REP, dict(fw=.085, fo=8, lean=3, drop=.012, el=(0, -.2, -1), tw=90), gear=two(2.0), **CK, wrong=[M('bent', 'Elbows bend', 'elbows', 'front', add(1, .3, eb=48)), shrug(), TEMPO])
CF = dict(u=(1, -.02, .08), el=(0, -.9, -.4), eb=5, tw=20)
ex('Crucifix Hold', 'sd fd.8 tp.6 ub.5 fa.5 co.3', [dict(), dict(sh=(0, .004, 0))], 4.0, HOLD, {**FT, **CF, 'drop': .006}, prop='dumbbell', held='LR', camera=(.35, .16, 1), wrong=[M('drop', 'Arms drop', 'shoulders', 'front', add(1, 1, u=(0, -.36, 0))), arch(-18, 1), shrug(start=1)])
# --- the pulley is in front of a lunge
vary('Landmine Reverse Lunge', 'Cable Reverse Lunge', LEGS + ' ub.4', base=PULLEY, gear=low_pulley)
vary('Kettlebell Lateral Lunge', 'Cable Lateral Lunge', 'ad g.9 q.9 h.35 ub.4', all={**PULLEY, 'h': (-.115, -.19, .265)}, prop=None, arm='ik', rig='grip', gear=low_pulley)
# --- from the toes under the bar
START = {**DIPJ, 'drop': -.018, 'fp': 22, 'lean': -1, 'bar': (.30, .08), 'el': (1, -.7, .4)}
seq('Tall Jerk', JM, [(0, START), (.16, START), (.27, SCATCH), (.40, SCATCH), (.54, REC), (.64, OH), (.74, OH), (.88, {**START, 'drop': .004, 'fp': 0})], 4.4, CB, **{**OL, 'shy': False}, quick=[(.16, .27)], wrong=faults('Push Jerk'))
# --- straps, a ball, a band
front('Suspension Standing Rollout', 'co la.6 fd.5 tr.4', (-.02, .56, .20), IN2, ((1, -.4, 0),) * 2, h0=(-.02, -.22, .55), sec=3.8, wrong=faults('Suspension Kneeling Rollout'))
TURN = dict(h=(-.150, -.02, .585), th=(-.4, 1, 0), el=(1, -.3, 0))
vary('Stability Ball Dumbbell Bench Press', 'Stability Ball Russian Twist', 'ob co.8 g.5 fd.4', keys=[dict(twist=0, **TURN), dict(twist=40, look=20, hip=(0, .66, -.36), **TURN), dict(twist=0, **TURN), dict(twist=-40, look=-20, hip=(0, .66, -.36), **TURN)], base=dict(hip=(0, .64, -.36)), times=[0, .25, .5, .75], flow=True, seconds=5.0, prop=None, held='', arm='ik', af='c', rig='palm', wrong=[M('hips', 'Hips drop', 'hips', 'side', add(1, 1, hip=(0, -.07, 0))), M('arms', 'Only the arms move', 'arms', 'home', each(lambda k, x: k.update(twist=.2 * num(k['twist']), h=V(-.15, -.02, .50) + V(.0, 0, 0)))), TEMPO])
vary('Stick Overhead Squat', 'Band Overhead Squat', 'q g.8 sd.7 ub.6 rd.5 co.5', prop=None, rig='overhead', gear=lambda g: g.stretch(lambda i: g.grip('L', i), lambda i: g.grip('R', i), .022))
# --- marching on the spot with weights
def held_(L, R): return lambda t, k: k.update({**{a + 'L': v for a, v in L.items()}, **{a + 'R': v for a, v in R.items()}})
DOWN = dict(u=(.14, -1, .02), eb=6, el=(.35, 0, -1), tw=90); SIDEH = dict(u=(.34, -1, .02), eb=10, el=(.35, 0, -1), tw=90)
SWAY = M('sway', 'Trunk leans to the side', 'torso', 'front', add(1, 1, side=-13))
MARW = {**MAR, 'duty': .60}
route('Suitcase March', 'ob hf.9 co.8 fa.8 ab.6 tp.4', 2.0, IN_PLACE, 2, first='R', swing=knee_up(84, 92, -4), also=held_(DOWN, SIDEH), prop='kettlebell', held='L', twist=0, rig=None, wrong=[SWAY, LOWK, LEANK], **MARW)
route('Overhead March', 'sd hf.9 co.8 tr.6 tp.6 ab.5', 2.0, IN_PLACE, 2, first='R', swing=knee_up(84, 92, -4), also=held_(OVER, OVER), prop='dumbbell', held='LR', twist=0, rig='overhead', wrong=[arch(-22, 1), LOWK, LEANK], **MARW)
RACKK = dict(u=(.10, -1, .42), el=(.4, -1, -.3), eb=146, tw=70)
route('Front-Rack March', 'co hf.9 ub.6 fd.5 ab.5 q.4', 2.0, IN_PLACE, 2, first='R', swing=knee_up(84, 92, -4), also=held_(RACKK, RACKK), af='c', prop='kettlebell-rack', held='LR', twist=0, rig=None, wrong=[LOWK, LEANK, slouch(20, 1)], **MARW)
# --- other ways with a kettlebell and dumbbells
vary('Kettlebell Halo', 'Tall-Kneeling Kettlebell Halo', 'fd sd.7 co.8 tr.4 ub.4 g.3', base={**KN, 'fw': .1}, gear=lambda g: (turned('kettlebell')(g), matf(-.75, .45)(g))[1], **KNEEL)
SKI = [dict(drop=.070, lean=58, u=(.17, -1, -.62), nod=-14), dict(drop=.012, lean=12, u=(.20, -1, .22)), dict(drop=.000, lean=-3, fp=6, u=(.20, -.34, 1)), dict(drop=.012, lean=12, u=(.20, -1, .22))]
ex('Dumbbell Skier Swing', SWM, SKI, 1.9, [0, .24, .5, .76], dict(fw=.070, fo=6, kn=(.15, 0, 1), el=(.3, 0, -1), eb=8, tw=92), prop='dumbbell', held='LR', load=.2, flow=True, root='bal', camera=(1, .2, .6), wrong=SWW)
# --- knees over the toes
PH, WEDGE = .16, .045
def slant(g): h = PH * g.S; g.box([.045, h / 2, -.02], [.30, h, .46], WOODC, .01); g.box([.045, h + WEDGE / 2 * .55, -.085], [.22, WEDGE * .55, .10], WOOD, .006)
ex('Poliquin Step-Up', 'q g.5 ca.4 ab.4', [dict(drop=.004 - (PH + .02) / 1.82, lean=1, hf=20, kb=8, ap=-6), dict(drop=.122 - (PH + .02) / 1.82, lean=5, hf=26, kb=12, ap=-10)], 3.6, LOWER, {**HIPS, 'fwR': .012, 'foR': 4, 'fyR': PH, 'fpR': 14, 'knR': (.1, 0, 1), 'ha': 2}, legL='fk', lf='w', stand='R', root='balx', gear=slant, camera=(1, .18, .55), wrong=[M('push', 'Pushing off with the lower foot', 'feet', 'side', add(1, 0, hfL=-20, apL=40)), M('knee', 'Standing knee falls inwards', 'knees', 'front', add(1, 0, 'R', kn=(-.5, 0, 0))), tip(18)])
split('Full-Depth Split Squat', LEGS + ' hf.4', HIPS, base={**SPLIT, 'fzR': .34, 'fzL': -.62, 'fpL': 58, 'knL': (.05, -.25, 1), 'hip': (0, 0, .10)}, top=.085, deep=.345, lean=2, sec=4.6, wrong=[heels(16), tip(24), knees()])
# --- a weight that hangs from the head
def hung_(g):
    at = lambda i: (g.bone('head', V(0, 1.60, .075), i), g.bone('head', V(.082, 1.66, -.01), i), g.bone('head', V(-.082, 1.66, -.01), i), g.bone('head', V(0, 1.755, -.02), i)); low = lambda i: at(i)[0] + V(0, -.30, .01)
    g.wrap(lambda i: at(i)[1], lambda i: at(i)[2], lambda i: at(i)[3] - at(i)[0], .022, STRAP)
    for j in (1, 2): g.move(0, .008, .008, STEEL, lambda i, j=j: at(i)[j], low)
    g.move(0, .008, .008, STEEL, low, lambda i: low(i) + V(0, -.07, 0)); g.move(0, .22, .22, RUBBER, lambda i: low(i) + V(-.016, -.17, 0), lambda i: low(i) + V(.016, -.17, 0))
ex('Head Harness Neck Extension', 'ne tp.6 ub.4', [dict(nod=40), dict(nod=-16)], 3.4, REP, dict(fw=.12, fo=10, fz=.10, kn=(.2, .4, 1), hip=(0, .53, -.30), lean=36, bend=4, h=(.18, .63, .08), th=(-1, 0, 0), el=(.7, 0, -.7)), arm='ik', hand='w', root='fix', rig='palm', gear=lambda g: (g.slab([0, .44 * g.S, -.30], (0, 1, 0), (.40, .40, .06)), [g.beam([s * .16, 0, z], [s * .16, .42 * g.S, z], .03, color=WOOD) for s in (-1, 1) for z in (-.44, -.16)], hung_(g)), camera=(1, .16, .5), wrong=[M('jerk', 'Head swings', 'neck', 'side', add(1, 0, nod=-24), add(0, 1, nod=16)), rounds(26, 0), TEMPO])

# --- a jump to the side, and back on foot
JW = .115
def aside(X, **k): return {'hip': (X, 0, 0), 'fwR': (JW + X) / 1.82, 'fwL': (JW - X) / 1.82, **k}
def one_side(xl, xr, X, **k): return {'hip': (X, 0, 0), 'fwL': -xl / 1.82, 'fwR': xr / 1.82, **k}
A_, B_ = -.52, .52; AIRS = {k: v for k, v in fly(.22).items()}; WALKS = []
for j in range(3):
    a, b = B_ - (B_ - A_) * j / 3, B_ - (B_ - A_) * (j + 1) / 3; t = .60 + j * .12; m = dict(drop=.014, lean=4, u=(.22, -1, .06))
    WALKS += [(t + .03, one_side((a + b) / 2 - JW, a + JW, a - .03, fyL=.06, fpL=12, **m)), (t + .06, one_side(b - JW, a + JW, (a + b) / 2, **m)), (t + .09, one_side(b - JW, (a + b) / 2 + JW, b + .03, fyR=.06, fpR=12, **m)), (t + .12, one_side(b - JW, b + JW, b, **m))]
jump('Lateral Broad Jump', [(0, aside(A_, **SD)), (.10, aside(A_ + .04, **LO_)), (.175, {**aside(A_, **MID_), 'hip': (A_ + .22, 0, 0), 'pside': -14}), (.26, {**aside(0, **AIRS), 'pside': 0}), (.335, {**aside(B_, **LN), 'hip': (B_ - .14, 0, 0), 'pside': 8, 'drop': .09}), (.40, {**aside(B_, **LN), 'hip': (B_ - .03, 0, 0), 'drop': .16, 'lean': 34}), (.54, aside(B_, **SD)), (.60, aside(B_, **SD))] + WALKS[:-1], 4.4, 'g ab.9 q.9 ca.7 h.5 co.4', dict(fo=5), root='high', camera=(.25, .20, 1), wrong=faults('Broad Jump'))
# --- on all fours with a sled behind
def behind_sled(g):
    S = g.S; z0 = -1.55 * S; g.box([0, .06, z0 - .25], [.56, .03, .62], FRAME); [g.box([s * .27, .03, z0 - .25], [.06, .05, 1.0], FRAME, .02) for s in (-1, 1)]; g.tube([0, .07, z0 - .25], [0, .42, z0 - .25], .024, STEEL); [g.fix(0, .42, .42, c, [0, .08 + .06 * j, z0 - .25], [0, .13 + .06 * j, z0 - .25]) for j, c in enumerate((RUBBER, 0x35414D))]
    hip = lambda i, s: g.bone('pelvis', V(s * .140, 1.09, -.03), i)
    for s in (-1, 1): g.wrap(lambda i, s=s: hip(i, s), lambda i, s=s: V(s * .16, .09, z0 + .22), V(s, 0, 0), .035, STRAP)
    g.girth(('pelvis', 'chest'), lambda i: g.bone('pelvis', V(0, 1.09, -.01), i), lambda i: g.M[i][0][:, :3] @ Y)
    floor_goes((0, .64))(g)
def crawled():
    """Hand and opposite foot go together: each one stays where it is on the floor for half of the time."""
    N = 16; D = .64; keys = []
    for j in range(N):
        t = j / N; k = {}
        for hand, foot_, ph in (('L', 'R', 0.), ('R', 'L', .5)):
            p = (t + ph) % 1; q = p / .56 if p < .56 else (p - .56) / .44; z = (.5 - q) * D * .56 if p < .56 else (-.5 + q * q * (3 - 2 * q)) * D * .56; y = 0 if p < .56 else .06 * np.sin(np.pi * q); k.update({f'h{hand}': (.19, float(y), .52 + float(z)), f'fz{foot_}': -.42 + float(z), f'fy{foot_}': float(y)})
        k['side'] = float(6 * np.cos(2 * np.pi * (t - .02))); keys.append(k)
    return keys
ex('Bear Crawl Sled Drag', 'co q.9 fd.8 g.7 tr.6 ca.5', crawled(), 1.7, None, {'lean': 88, 'hip': (0, .500, .02), 'fw': .075, 'fo': 3, 'fp': 58, 'kn': (.1, -.2, 1), 'el': (.6, .1, -.8), 'nod': -16}, root='fix', arm='flat', flow=True, lift=0, gear=behind_sled, camera=(1, .22, .55), wrong=[M('hips', 'Hips too high', 'hips', 'side', add(1, 1, hip=(0, .12, 0), lean=12)), M('sway', 'Hips swing from side to side', 'hips', 'home', add(1, 1, pside=8)), TEMPO])

# --- on a chair and on the knees
sit('Seated Jumping Jacks', 'sd ab.8 hf.5 ca.4 co.4', [dict(u=(.24, -1, .06), eb=12, fw=.042, fz=.14, fp=0), dict(u=(1, .02, .08), eb=14, fw=.150, fz=.13, fy=.05, fp=4), dict(u=(.26, 1, .04), eb=14, fw=.225, fz=.10, fo=20, kn=(.8, .3, 1), fp=0), dict(u=(1, .02, .08), eb=14, fw=.150, fz=.13, fy=.05, fp=4)], 1.7, [0, .25, .5, .75], base=dict(el=(.2, -.2, -1), tw=90, fo=10, kn=(.4, .4, 1)), flow=True, camera=(.35, .16, 1), wrong=[slouch(26, 1), M('small', 'Arms stop halfway', 'shoulders', 'front', each(lambda k, x: k.update(u=(1, .0, .08)) if num(k['u'])[1] > .5 else None)), TEMPO])
ARMS = pump(52, 92, 6); SWINGS = []
for j in range(16): k = {}; ARMS(j / 16, k); SWINGS.append({a: v for a, v in k.items() if a not in ('pturn',)})
SWINGS = [{**k, 'uR': V(.07, -1, k['uR'][2]), 'uL': V(.07, -1, k['uL'][2])} for k in SWINGS]      # the elbows drive back close to the trunk
ex('Kneeling Arm Swing Drill', 'fd rd.8 la.5 co.5 tr.3', SWINGS, .95, None, {**KN, 'el': (0, 0, -1), 'tw': 80, 'lean': 4}, flow=True, rig='palm', gear=matf(-.75, .45), camera=(1, .14, .5), **KNEEL, wrong=[M('cross', 'Arms cross in front', 'arms', 'front', each(lambda k, x: k.update(uL=num(k['uL']) + V(-.5, 0, 0) if num(k['uL'])[2] > 0 else k['uL'], uR=num(k['uR']) + V(-.5, 0, 0) if num(k['uR'])[2] > 0 else k['uR']))), M('twist', 'Trunk turns too much', 'torso', 'home', each(lambda k, x: k.update(twist=3 * num(k['twist'])))), shrug(start=1)])
# --- one palm against the other
def pressed(k, sw, p): s = -1 if k == 'L' else 1; h = (V(*p['hip']) + V(0, .955 if p['hip'][1] < .3 else 0, 0)); a, t = float(p['away']), float(p['tip']); return laid(p, k, (V(0, 0, p['hip'][2]) + V(s * .010, 1.335 - .03 * t, .30 + a - .02 * t)) * p['S'], onto((s, 0, 0), (0, .80 + .18 * t, .60 - .42 * t)))
ex('Isometric Chest Squeeze', 'ch fd.6 tr.4 bi.3', [dict(away=0), dict(away=.006)], 4.0, HOLD, {**FT, 'tip': 0, 'drop': .006, 'lean': 0, 'el': (1, -1, .1)}, arm='on', stiff=True, hold=pressed, root='bal', rig='palm-flat', camera=(.5, .16, 1), wrong=[shrug(start=1), M('low', 'Elbows drop', 'elbows', 'front', each(lambda k, x: k.update(el=(.12, -1, 0), tip=1))), arch(-18, 1)])
# --- on the hands
ex('Quadruped Rainbow Kick', 'g ab.7 h.5 lb.3', [dict(haR=24, hfR=8, kbR=4), dict(haR=6, hfR=-16, kbR=4), dict(haR=-22, hfR=2, kbR=4), dict(haR=6, hfR=-16, kbR=4)], 3.2, [0, .25, .5, .75], {**QUAD, 'apR': 14}, flow=True, gear=matf(-1.0, .85), **{**FOURS, 'at': 'kneeL', 'camera': (-.55, .45, -1)}, wrong=[M('arch', 'Lower back arches', 'back', 'side', add(1, 1, bend=-18)), M('twist', 'Pelvis turns with the leg', 'hips', 'back', each(lambda k, x: k.update(pturn=.6 * num(k['haR'])))), TEMPO])
PT0 = dict(hip=(0, .430, -.28), lean=70.5, nod=-12); PIKE = dict(hip=(0, .834, -.482), lean=139, bend=2, nod=22)
HALFP = dict(hip=(0, .647, -.356), lean=98, nod=4)
def lifted_(k): return {f'fl{k}': 0, f'h{k}': (-.08, -.30, -.18), f'th{k}': (-.8, .4, -.3), f'el{k}': (.9, .2, -.5), 'twist': 7 if k == 'L' else -7}
def reach_(k): return {f'fl{k}': 0, f'h{k}': (-.25, -.04, -.55), f'th{k}': (-.6, .6, -.4), f'el{k}': (.6, .2, -.8), 'twist': 24 if k == 'L' else -24}
# the other foot: the feet stand a little closer than in a long plank, the hips go high and back, the knees stay soft, and the free hand crosses to the other foot
TOUCH = dict(hip=(0, .94, -.72), lean=124, bend=22, nod=-18); TOUCH_H = dict(hip=(0, .72, -.45), lean=104); TOUCH_P = dict(hip=(0, .47, -.27), lean=72, nod=-12)
def toes_(k): return {**reach_(k), f'h{k}': (-.24, -.14, -.72), f'th{k}': (0, .2, 1)}
ex('Plank Toe Touch', 'co ob.8 fd.7 h.4 g.4', [TOUCH_P, {**TOUCH_H, **lifted_('L')}, {**TOUCH, **toes_('L')}, {**TOUCH_H, **lifted_('L')}, TOUCH_P, {**TOUCH_H, **lifted_('R')}, {**TOUCH, **toes_('R')}, {**TOUCH_H, **lifted_('R')}], 5.2, [0, .13, .25, .37, .5, .63, .75, .87], dict(fw=.075, fz=-1.12, fp=60, fo=0, kn=(.05, .1, 1), fl=1, hw=(.19, 0, .16), hy=0, el=(1, .1, -.5), th=(0, 1, 0)), flow=True, root='fix', arm='mix', palm=True, rig='palm-flat', gear=matf(-1.45, .45), camera=(1, .20, .45), wrong=[M('sag', 'Hips sag in the plank', 'hips', 'side', each(lambda k, x: k.update(hip=num(k['hip']) + V(0, -.12, 0), lean=80) if num(k['lean']) < 90 else None)), TEMPO])
