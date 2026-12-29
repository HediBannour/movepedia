"""Self-massage on a roller or a ball, and the ankle against a band. Written for Movepedia."""
import lib, shapes
from lib import *
from extra import *
from body import pitch, roll, rot, yaw, two_bone
from flow import skin_part
from gear import BAND, BLUE
from mistakes import M, TEMPO, add, half, slouch
from sets.i_raise import SEATB
from sets.m_core import matf
from sets.mv_a_yoga import ROUND, SHRUG
from sets.mv_c_office import chair, desk
from sets.mv_w_locomotion import arm_by
from sets.q_mobility import HEAD as BEHIND, TH
from sets.r_cardio import cos, cycle, sin
from shapes import ball as sphere, tube

FOAM, SPOT_ = 0x3F5870, 0xD8683C
def _foam(m):
    tube(m, [-.235, 0, 0], [.235, 0, 0], .066, FOAM); [tube(m, [x - .024, 0, 0], [x + .024, 0, 0], .075, FOAM) for x in np.linspace(-.205, .205, 7)]; [tube(m, [s * .234, 0, 0], [s * .238, 0, 0], .046, 0x22303C) for s in (-1, 1)]
    for j, a in enumerate(np.linspace(0, 2 * np.pi, 8, endpoint=False)): shapes.rounded_box(m, [0, np.cos(a) * .070, np.sin(a) * .070], [.44, .011 if j % 2 else .010, .011 if j % 2 else .010], .003, 0x55718C)
lib.HELD.update({'foam-roller': lambda: shapes.make(_foam), 'massage-ball': lambda: shapes.make(lambda m: (sphere(m, [0, 0, 0], .032, SPOT_), shapes.torus(m, [0, 0, 0], [1, 0, 0], .0312, .0016, 0xF2E9DA, 32, 6), shapes.torus(m, [0, 0, 0], [0, 1, 0], .0312, .0016, 0xF2E9DA, 32, 6)))})
RT = .15      # the top of the roller
def rolled(name, m, part, pose, at, A, base, sec=5.6, along='z', mats=(-1.1, 1.2), wide=.20, thing='foam-roller', top=RT, **kw):
    """The body goes to and fro by A, the roller (or the ball) under it turns and goes half the way. at: where it is in the middle, (x, z).
    mats: from where to where the mat goes: (back, front), or (right, left, back, front) under a body that lies across the picture."""
    ax = 2 if along == 'z' else 0
    def f(p): q = dict(pose(sin(p))); h = list(q.pop('hip', base['hip'])); h[ax] += A * sin(p); return {**q, 'hip': tuple(h)}
    c = lambda t, S: V(at[0], 0, at[1]) * S + (Z if ax == 2 else X) * (A / 2 * S * float(sin(t)))
    sit = [(part, lambda sw, p: (c(p['t'], p['S']) + V(0, top, 0), Y, *((X, Z) if ax == 2 else (Z, X)), wide, .43 * top))]
    def gear(g):
        n = g.n - 1; (matf(*mats) if len(mats) == 2 else lambda g: g.box([(mats[0] + mats[1]) / 2, .006, (mats[2] + mats[3]) / 2], [mats[1] - mats[0], .012, mats[3] - mats[2]], BLUE, .005))(g); d = lambda i: np.degrees(A / 2 * g.S * float(sin(i / n)) / (top / 2)); g.carry(thing, lambda i: (pitch(d(i)) if ax == 2 else roll(-d(i)) @ yaw(90), c(i / n, g.S) + V(0, top / 2, 0)))
    ex(name, m, [f(j / 12) for j in range(12)], sec, None, base, **{'flow': True, 'root': 'sit', 'sit': sit, 'glide': True, 'still': False, 'press': .012, 'tube': top / 2, 'leg': 'fk', 'lf': 'w', 'arm': 'flat', 'rig': 'palm-flat', 'camera': (1, .24, .55), 'gear': gear, 'wrong': [TEMPO], **kw})
SINKS = lambda: M('sink', 'Shoulders sink', 'shoulders', 'side', add(1, 1, sh=(0, .070, 0), nod=10)); KNEES_ = M('knees', 'Knees bend', 'knees', 'side', add(1, 1, kb=34, hf=17))
rolled('Calf Rolling', 'ca', ('shin',), lambda s: {}, (0, .63), .15, dict(hip=(0, .175, 0), lean=-42, bend=8, nod=14, h=(.23, 0, -.265), hy=-35, el=(.5, .1, -1), hf=92, kb=2, ap=14, ha=1), id='roller-calves', wrong=[SINKS(), KNEES_, TEMPO])
rolled('Hamstring Rolling', 'h', ('thigh',), lambda s: {}, (0, .25), .15, dict(hip=(0, .235, 0), lean=-41, bend=10, nod=12, h=(.23, 0, -.265), hy=-35, el=(.5, .1, -1), hf=96, kb=4, ap=14, ha=1), id='roller-hamstrings', wrong=[SINKS(), KNEES_, TEMPO])
def crossed_(s, A=.05, y=.250):
    """The right foot stays on the floor; the left ankle rests above that knee."""
    hz = A * s; hR, a = V(.092, y, hz), V(.105, .085, .43); k, _ = two_bone(hR, a, .427, .446, unit(V(.1, 1, .5))); d = k + V(-.05, .125, -.075) - V(-.092, y, hz); return leg_to((-d[0], d[1], d[2]), (1, .35, .1), 'L', apL=-10)
rolled('Glute Rolling', 'g ab.7', ('pelvis',), crossed_, (-.03, -.01), .05, dict(hip=(0, .250, 0), lean=-46, bend=14, nod=10, pside=4, h=(.25, 0, -.40), hy=-160, el=(.5, .1, -1), fwR=.0577, fzR=.496, foR=5, knR=(.1, 1, .5)), legR='plant', id='roller-glutes', own=lambda S: {'lean': -46 - 75 * max(0, .99 - S)}, camera=(-.8, .26, .8), wrong=[SINKS(), M('round', 'Back rounds', 'back', 'side', add(1, 1, bend=24)), TEMPO])
def on_elbows(A, y=.322, z=.455, out=.02, s=0.):
    """Both forearms stay on the floor while the shoulders go to and fro."""
    q = {}
    for k in 'LR': e = V(out, .045 - y, -.012 - A * s); q.update(arm_by(tuple(e), (out - .05, .030 - y, .235 - A * s), k, 176, -4))
    return q
SIDEKNEE = leg_to((.33, -.135, -.36), (1, -.10, .45), 'R', apR=58)
PRONE_ = dict(hip=(0, .245, 0), lean=80, bend=-4, nod=-12, hfL=-85, kbL=4, haL=1, apL=60, **SIDEKNEE)
rolled('Quad Rolling', 'q hf.7', ('thighL',), lambda s: on_elbows(.12, s=s), (-.092, -.21), .12, PRONE_, arm='fk', dips='L', id='roller-quads', camera=(-1, .26, .5), wrong=[M('arch', 'Lower back arches', 'back', 'side', add(1, 1, bend=-18, lean=6)), M('neck', 'Head drops', 'neck', 'side', add(1, 1, nod=26)), TEMPO])
FROG = leg_to((.40, -.045, -.36), (1, .05, .55), 'L', apL=30)
rolled('Inner Thigh Rolling', 'ad', ('thighL',), lambda s: {**on_elbows(0.), **{k: v for k, v in FROG.items()}}, (-.30, .03), .06, dict(hip=(0, .245, 0), lean=80, bend=-4, nod=-12, hfR=-82, kbR=4, haR=4, apR=66), along='x', wide=.16, arm='fk', dips='L', id='roller-inner-thighs', camera=(-.55, .40, 1), wrong=[M('arch', 'Lower back arches', 'back', 'side', add(1, 1, bend=-18, lean=6)), M('neck', 'Head drops', 'neck', 'side', add(1, 1, nod=26)), TEMPO])
def side_elbow(A, s, y=.392): return arm_by((-.02 + A * s, .045 - y, .0), (-.02 + A * s, .030 - y, .244), 'L', 176, -4)
rolled('Outer Thigh Rolling', 'ab q.7 g.6', ('thighL',), lambda s: side_elbow(.10, s), (.24, 0), .10, dict(hip=(0, .327, 0), pside=64, side=0, nod=0, tilt=-8, haL=-23, hfL=0, kbL=3, apL=10, fwR=.150, fzR=.36, foR=8, fyR=0, knR=(.25, 1, .5), **arm_to((.40, -.24, .12), (.3, .6, .7), 'R', tw=150, wr=-20)), along='x', mats=(-.85, 1.10, -.26, .50), wide=.12, legR='plant', lf='p', arm='fk', dips='L', id='roller-outer-thigh', camera=(.25, .24, 1), wrong=[M('sag', 'Shoulder sinks to the ear', 'shoulders', 'front', add(1, 1, 'L', sh=(0, .05, 0))), M('back', 'Body rolls back', 'torso', 'home', add(1, 1, pturn=-20)), TEMPO])
rolled('Lat Rolling', 'la ub.7', ('chest',), lambda s: {'pside': 68.2 + 2 * s, 'haL': -26.3 + 2 * s}, (-.30, -.02), .06, dict(hip=(0, .175, 0), side=2, pturn=-20, tilt=10, hfL=40, hfR=48, kb=74, haR=11.5, ap=16, uL=(.05, 1, .16), elL=(.2, 0, 1), ebL=14, twL=60, hR=(-.17, 0, .32), shR=(0, -.03, .05), hy=-20, el=(.6, .3, .2)), along='x', mats=(-1.10, 1.05, -.28, .50), wide=.16, lf='p', af='c', arm='fk', armR='flat', id='roller-lats', camera=(.25, .24, 1), wrong=[M('neck', 'Head hangs', 'neck', 'front', add(1, 1, tilt=-26)), TEMPO])
rolled('Upper Back Rolling', 'ub la.6', ('chest',), lambda s: {}, (0, -.33), .09, dict(hip=(0, .215, 0), lean=-82, bend=6, nod=22, fw=.075, fz=.52, fo=5, kn=(.1, 1, .4), **BEHIND), leg='plant', arm='fk', id='roller-upper-back', wrong=[M('arch', 'Lower back arches', 'back', 'side', add(1, 1, bend=-22)), M('neck', 'Head hangs back', 'neck', 'side', add(1, 1, nod=-34)), TEMPO])
rolled('Shin Rolling', 'ti', ('shinL',), lambda s: {}, (-.075, -.24), .08, dict(hip=(0, .600, .02), lean=88, bend=8, nod=-16, h=(.19, 0, .46), hy=0, el=(.5, .2, -.8), hfL=2, kbL=94, haL=-2, apL=46, fwR=.110, fzR=-.20, fpR=34, foR=8, knR=(.5, .2, 1)), legR='plant', wide=.10, id='roller-shins', camera=(-1, .24, .5), wrong=[M('round', 'Back rounds', 'back', 'side', add(1, 1, bend=26)), SINKS(), TEMPO])
# --- a small ball
BALL = .064
def pinched(part, x, y, front=1, press=.010):
    """A small ball between a wall and the skin that is near (x, y) on a standing body: the wall stands where the ball just touches, and the ball goes half the way of the body."""
    def gear(g):
        rig = g.b.rig; q = rig.rest[np.nonzero(rig.weight.argmax(1) == rig.joints.index(part))[0]]; P = skin_part(g.b, (part,), 1); near = np.nonzero((abs(q[:, 0] - x * g.S) < .030) & (abs(q[:, 1] - y * g.S) < .030))[0]; near = near[np.argsort(-front * q[near, 2])[:12]]
        w = np.array([P.pose(g.M[i])[near].mean(0) for i in range(g.n)]); mid = w.mean(0); face = front * max(front * w[:, 2]) + front * (BALL - press); g.box([0, 1.05, face + front * .03], [1.4, 2.1, .06], WALL, .01)
        def at(i): d = (w[i] - mid) / 2; return rot(V(-d[1], d[0], 0) * front, float(np.degrees(np.linalg.norm(d) / (BALL / 2)))) if np.linalg.norm(d) > 1e-5 else np.eye(3), V(mid[0] + d[0], mid[1] + d[1], face - front * BALL / 2)
        g.carry('massage-ball', at)
    return gear
cycle('Chest Ball Massage', 'ch fd.6', lambda p: dict(hip=(.020 * cos(p), .925 + .020 * sin(p), 0)), 4.0, N=12, base=dict(lean=9, turn=18, nod=-4, look=34, fw=.075, fo=6, fz=-.09, kn=(.12, 0, 1), uL=(.12, -1, -.34), elL=(.4, 0, -1), ebL=16, twL=96, **{k + 'R': v for k, v in HIPS.items()}), root='fix', arm='fk', rig='palm', id='ball-chest-massage', gear=pinched('chest', -.102, 1.335, press=.028), camera=(-1, .14, -.18), wrong=[SHRUG, M('press', 'Pressing too hard', 'torso', 'home', add(1, 1, lean=9)), TEMPO])
cycle('Shoulder Blade Ball Massage', 'ub tp.8 rd.5', lambda p: dict(hip=(0, .885 + .050 * cos(p), 0)), 4.6, N=12, base=dict(lean=-1, nod=4, fw=.085, fo=8, fz=.24, kn=(.12, 0, 1), **arm_to((-.32, -.06, .20), (.1, -.7, 1), 'L', tw=112, wr=24), uR=(.16, -1, .06), elR=(.3, 0, -1), ebR=16, twR=88), root='fix', arm='fk', rig='palm', id='ball-shoulder-blade-massage', gear=pinched('chest', -.068, 1.30, -1, press=-.002), camera=(-1, .14, .16), wrong=[SHRUG, ROUND(16), TEMPO])
rolled('Glute Ball Massage', 'g ab.6', ('pelvis', 'thigh'), lambda s: {}, (-.085, -.045), .035, dict(hip=(0, .150, 0), lean=-24, bend=16, nod=4, pside=-5, side=5, fw=.085, fz=.46, fo=6, kn=(.15, 1, .5), h=(.22, 0, -.33), hy=-160, el=(.5, .1, -1)), sec=5.0, mats=(-.60, .75), wide=.04, thing='massage-ball', top=BALL - .006, leg='plant', id='ball-glute-massage', camera=(-.9, .22, .6), wrong=[ROUND(20), TEMPO])
# the forearm goes to and fro on the ball, the other hand rests on it
TOP_ = .72
def arm_on_ball(s):
    """The forearm lies level on the ball, the elbow a little out; the right hand rests on it."""
    y, z = TOP_ + .090 - .992, .145 + .045 * s; x = np.sqrt(.276 ** 2 - y * y - z * z); return dict(lean=13 + 3 * s, **arm_by((x, y, z), (x - .102, y, z + .221), 'L', 178, 0), hwR=(.193 - .193 * 2 - x + .05, TOP_ + .128, -.005 + .090 * s))
def forearm_ball(g):
    desk(TOP_ * g.S, -.10 * g.S)(g); chair(g); n = g.n - 1; m = lambda i: .52 * g.at('elbowL', i) + .48 * g.at('wristL', i); w = np.array([m(i) for i in range(g.n)]); c = w.mean(0)
    g.carry('massage-ball', lambda i: (pitch(float(np.degrees((w[i][2] - c[2]) / 2 / (BALL / 2)))), V(c[0], TOP_ * g.S + BALL / 2 - .002, c[2] + (w[i][2] - c[2]) / 2)))
cycle('Forearm Ball Massage', 'fa', lambda p: arm_on_ball(sin(p)), 4.6, N=12, base={**SEATB, 'nod': 16, 'look': -8, 'twist': -10, 'flR': 1, 'hyR': 78, 'elR': (1, 0, .3)}, root='fix', above=.003, arm='fk', armR='mix', palm=True, real=('hw',), rig='palm-flat', id='ball-forearm-massage', gear=forearm_ball, camera=(-1, .55, .38), wrong=[SHRUG, ROUND(18), TEMPO])
# the foot goes from the heel to the toes over the ball
def foot_ball(g):
    chair(g); w = np.array([g.sole('L', i) for i in range(g.n)]); c = w.mean(0); g.carry('massage-ball', lambda i: (pitch(float(np.degrees((w[i][2] - c[2]) / 2 / (BALL / 2)))), V(c[0], BALL / 2, c[2] + (w[i][2] - c[2]) / 2 + .01)))
cycle('Foot Ball Massage', 'ca', lambda p: dict(fzL=.10 + .135 * sin(p)), 4.4, N=12, base={**SEATB, 'lean': 6, 'nod': 14, 'fyL': .058, 'fpL': 2, **TH}, root='fix', above=.003, rig='palm', id='ball-foot-massage', gear=foot_ball, camera=(-1, .16, .45), wrong=[slouch(26, 1.), M('knees', 'Knee falls inwards', 'knees', 'front', add(1, 1, 'L', kn=(-.5, 0, 0))), TEMPO])
# --- the ankle turns against a band
def turned(k, sw, p):
    """The foot stands on its heel, the toes up; sw: how far the sole looks outwards, in degrees."""
    s = 1 if k == 'R' else -1; a = np.radians(sw); S = p['S']; t = np.radians(.5 * sw); toes = V(s * np.sin(t), np.cos(t), .10); return V(s * (.092 + .0875 * np.sin(t)) * S, .168 * S, .940 * S), V(-s * np.sin(a), 0, -np.cos(a)), toes
def on_foot(g, k, z=.125, w=.050, high=.050):
    """Four corners of a band around the front of a foot: sole inside, sole outside, top outside, top inside."""
    s = 1 if k == 'R' else -1; low = g.b.p['ankle' + k][1] + .004; F = lambda i: g.M[i][g.J.index('foot' + k)][:, :3]; return [lambda i, x=x, y=y: g.at('ankle' + k, i) + F(i) @ V(s * x * g.S, y - low, z * g.S) for x, y in ((-w, 0), (w, 0), (w, high * g.S), (-w, high * g.S))]
def strip(g, a, b): g.move(1, .030, .005, BAND, a, b)
def both_feet(g):
    matf(-.75, 1.05)(g); L, R = on_foot(g, 'L'), on_foot(g, 'R'); [strip(g, a, b) for q in (L, R) for a, b in zip(q[:3], q[1:])]; strip(g, L[0], R[0]); strip(g, L[3], R[3])
LONGSIT = dict(hip=(0, .110, 0), lean=-14, bend=8, nod=8, h=(.22, 0, -.30), hy=-160, el=(.5, .1, -1), fo=0, kn=(.02, 1, .1)); LS_ = dict(root='fix', leg='on', step=turned, arm='flat', rig='palm-flat'); ROLLS = M('knees', 'Whole leg turns', 'knees', 'front', add(1, 0, 'L', kn=(1.5, 0, 0)))
ex('Banded Ankle Eversion', 'ca', [dict(sw=0, swL=-6), dict(sw=0, swL=26)], 3.2, REP, LONGSIT, id='band-ankle-eversion', gear=both_feet, camera=(-.35, .22, 1), wrong=[ROLLS, half('Too small a movement', 'feet', .4, 'front'), TEMPO], **LS_)
def to_side(g):
    matf(-.75, 1.05)(g); q = on_foot(g, 'L'); [strip(g, a, b) for a, b in zip(q, q[1:] + q[:1])]; at = V(-.92, .16, .96) * g.S; g.beam([at[0], 0, at[2]], [at[0], .60, at[2]], .06); g.box([at[0], .02, at[2]], [.34, .04, .34]); g.stretch(at + V(.03, 0, 0), lambda i: (q[1](i) + q[2](i)) / 2, .030)
ex('Banded Ankle Inversion', 'ti ca.5', [dict(swL=10), dict(swL=-30)], 3.2, REP, dict(**LONGSIT, **leg_to((-.235, .085, .80), (.3, 1, 0), 'R', apR=6)), id='band-ankle-inversion', gear=to_side, camera=(.35, .24, 1), legR='fk', lf='w', wrong=[ROLLS, half('Too small a movement', 'feet', .4, 'front'), TEMPO], **LS_)
