"""Heavy and awkward things to lift, everyday lifts, bells that go from hand to hand, a rope and a pole. Written for Movepedia."""
import lib, shapes
from lib import *
from extra import *
from body import around, ease, pitch, roll, yaw
from flow import blend, laid, onto
from gear import BLUE, FRAME, PAD, ROPE, RUBBER, STEEL, WOOD
from mistakes import M, TEMPO, add, arch, each, half, num
from sets.m_core import matf
from sets.mv_a_yoga import ARCH, NECK, SHRUG
from sets.mv_i_hinges import SWG, SWM, SWW, swung
from sets.mv_w_locomotion import floor_goes
from sets.n_power import CB, OL, POWER, EXT, HIGH, RACK, OH, PRESSM, LOWR, TALL, KNEE, FLOOR_, catch, seq
from shapes import ball as sphere, beam, lathe, rounded_box, tube

STONE, CARD, TAPE = 0x8C8F92, 0xB98B5A, 0xD9C08C
def track(T, V_):
    """A smooth way through values at given times, with a rest at both ends."""
    T, v = np.asarray(T, float), np.asarray(V_, float); d = np.diff(v) / np.diff(T); m = np.concatenate([[0], np.where(d[:-1] * d[1:] > 0, 2 * d[:-1] * d[1:] / np.where(abs(d[:-1] + d[1:]) > 1e-9, d[:-1] + d[1:], 1), 0), [0]])
    def f(t): j = int(np.clip(np.searchsorted(T, t, 'right') - 1, 0, len(T) - 2)); h = T[j + 1] - T[j]; s = float(np.clip((t - T[j]) / h, 0, 1)); return float((1 + 2 * s) * (1 - s) ** 2 * v[j] + s * (1 - s) ** 2 * h * m[j] + s * s * (3 - 2 * s) * v[j + 1] - s * s * (1 - s) * h * m[j + 1])
    return f
def hanging(p, k, d=(.27, -.12, .06)):
    """An empty hand beside the hips."""
    s = -1 if k == 'L' else 1; return (V(*p['hip']) + V(s * d[0], d[1], d[2])) * p['S'], Z, around(k, Z, p['b'])(unit(V(0, -1, .15)))
def between(a, b, u):
    """From the free hand a to the hand b that holds."""
    u = float(np.clip(u, 0, 1)); u = u * u * (3 - 2 * u); return a[0] + (b[0] - a[0]) * u, b[1], blend(a[2], b[2], u)
def carried(name, m, steps, sec, base, place, touch, draw, share=None, **kw):
    """Both hands lie on a load that has its own way. place(p) -> how it is turned, and its middle. touch(k, p) -> a spot on it, the way out of it there, and where the fingers point, all in the axes of the load.
    share(k, p): 1 while the hand is on the load, 0 when it hangs free."""
    def hold(k, sw, p):
        s = -1 if k == 'L' else 1; R, c = place(p); a, n, f = (V(*q) * V(s, 1, 1) for q in touch(k, p)); on = laid(p, k, c + R @ (a * p['S']), R @ onto(n, f)); u = 1 if share is None else share(k, p)
        return on if u > .999 else between(hanging(p, k), on, u)
    ex(name, m, [k for _, k in steps], sec, [t for t, _ in steps], base, **{'flow': True, 'root': 'fix', 'arm': 'on', 'hold': hold, 'rig': 'palm-flat', 'gear': draw, **kw})
def poses(name):
    """The key poses of a movement at every moment, as the solver reads them: where a load is, for the things that are drawn."""
    from flow import frames
    s = next(e for e in lib.ALL if e['name'] == name)['spec']; return lambda n: frames(s['base'], s['keys'], s['times'], n, True, travel=s['modes'].get('travel'))
def sized(piece, S):
    """The same load for a smaller body: what is hugged, carried or turned over goes with the lengths of the arms and legs."""
    if abs(S - 1) < .004: return piece
    name = f'{piece}-{round(S * 100)}'
    if name not in lib.HELD:
        def small():
            m = lib.HELD[piece](); m.v = [np.asarray(v) * S for v in m.v]; return m
        lib.HELD[name] = small
    return name
def shown_at(name, piece, place):
    """Draws a load where place() says."""
    def g_(g): P = poses(name)(g.n - 1); [p.update(t=i / (g.n - 1), S=g.S, b=g.b) for i, p in enumerate(P)]; g.carry(sized(piece, g.S), lambda i: place(P[i % (g.n - 1)]))
    return g_

# --- a tyre as wide as a tractor's: it turns over its far edge, and the next one lies where this one fell
RT, TT, NEAR = .55, .28, .47; FAR = NEAR + 2 * RT; WAY = 2 * RT + TT
def _tyre(m):
    prof = [(-.14, .30), (-.14, .47), (-.115, .515), (-.09, .53), (.09, .53), (.115, .515), (.14, .47), (.14, .30), (.10, .275), (-.10, .275), (-.14, .30)]; lathe(m, [0, 0, 0], [0, 1, 0], prof, 0x2C2F33, 48)
    for j in range(20):
        a = 2 * np.pi * (j + .5) / 20; c, s = np.cos(a), np.sin(a); up = .062 if j % 2 else -.062; R = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]); beam(m, R @ V(.535, up - .062, .03), R @ V(.535, up + .062, -.03), .055, .045, 0x232629)
    [shapes.torus(m, [0, y, 0], [0, 1, 0], .40, .006, 0x3A3E43, 48, 6) for y in (-.139, .139)]
lib.HELD['tractor-tyre'] = lambda: shapes.make(_tyre)
turned_ = track([0, .07, .24, .36, .46, .56, .63, .73, 1], [5, 6, 30, 49, 64, 84, 100, 180, 180]); found = track([0, .92, 1], [0, 0, 5])
def tyre(p):
    a, S = turned_(p['t']), p['S']; back = V(0, 0, WAY * p['t'])
    if p['t'] > .75: a, back = found(p['t']), back - V(0, 0, WAY)      # the one that lies there now
    return (pitch(a), (V(0, 0, FAR) + pitch(a) @ V(0, TT / 2, -RT) - back) * S) if a <= 90 else (pitch(a), (V(0, 0, FAR + TT) + pitch(a - 90) @ V(0, RT, -TT / 2) - back) * S)
def tyre_hold(k, sw, p):
    """Fingers under the near edge, then the palms high on the side that comes up, then nothing."""
    s, S, t = (-1 if k == 'L' else 1), p['S'], p['t']; R, c = tyre(p); u = float(np.clip((t - .18) / .16, 0, 1)); a = np.radians(37 * (1 - u))      # as the tyre comes up, the fingers go from under the edge to its lower side
    edge = laid(p, k, c + R @ (V(s * .20, -.105 - .039 * u, -RT + .055 + .078 * u) * S), R @ onto((0, -np.cos(a), -np.sin(a)), (0, -np.sin(a), np.cos(a)))); face = laid(p, k, c + R @ (V(s * .17, -TT / 2 - .004, -.43) * S), R @ onto((0, -1, 0), (s * .35, 0, -1)))
    off = laid(p, k, c + R @ (V(s * .21, -TT / 2, -.45) * S) + V(0, .03, -.19) * S, onto((s, .25, 0), (0, -.12, 1)))      # the hands turn over in the air, in line with the forearms
    free = hanging(p, k, (.27, -.02 + .06 * float(np.clip((t - .76) / .08, 0, 1)), .16 + .20 * float(np.clip((t - .76) / .08, 0, 1)))); on = (between(edge, off, (t - .385) / .045) if t < .43 else between(off, face, (t - .43) / .055)) if t < .75 else edge; return between(free, on, 1 - (t - .635) / .07 if t < .8 else (t - .86) / .10)
SQT_ = dict(lean=72, bend=8, nod=-26, fz=.02, fp=16)
ex('Tyre Flip', 'g q.9 h.8 ub.7 ch.5 tr.5 bi.4 co.5 ca.5', [dict(hip=(0, .405, -.09), **SQT_), dict(hip=(0, .42, -.08), **SQT_), dict(hip=(0, .69, .16), lean=52, nod=-10, fz=.02, fp=22), dict(hip=(0, .86, .46), lean=36, nod=-6, fzL=.02, fpL=44, fzR=.42, fyR=.20, fpR=14), dict(hip=(0, .79, .57), lean=40, nod=-4, fzL=.16, fyL=.03, fpL=50, fzR=.70, fpR=0), dict(hip=(0, .80, .80), lean=36, fzL=.92, fyL=.05, fpL=0, fzR=.70, fpR=34),
    dict(hip=(0, .87, 1.06), lean=25, fzL=1.06, fpL=0, fzR=.92, fyR=.07, fpR=46), dict(hip=(0, .925, 1.27), lean=6, fzL=1.06, fpL=20, fzR=1.40, fyR=.0, fpR=0), dict(hip=(0, .91, 1.31), lean=10, fzL=1.36, fyL=.05, fpL=8, fzR=1.40, fpR=0), dict(hip=(0, .70, 1.27), lean=44, nod=-14, fzL=1.40, fpL=6, fzR=1.40, fpR=6), dict(hip=(0, .45, 1.28), lean=70, bend=6, nod=-24, fz=1.40, fp=14)],
   6.0, [0, .06, .24, .36, .46, .55, .635, .72, .80, .88, .95], dict(fw=.13, fo=16, kn=(.6, .1, 1), el=(.8, -.4, -.5)), flow=True, travel=(0, WAY), root='fix', arm='on', hold=tyre_hold, rig='palm-flat', gear=lambda g: (g.carry(sized('tractor-tyre', g.S), lambda i: tyre(dict(t=(i % (g.n - 1)) / (g.n - 1), S=g.S))), floor_goes((0, WAY))(g)), camera=(1, .20, .25),
   wrong=[M('back', 'Back rounds', 'back', 'side', each(lambda k, x: k.update(bend=34, lean=num(k['lean']) - 10) if num(k['lean']) > 34 else None)), M('arms', 'Pulling with bent arms', 'elbows', 'side', each(lambda k, x: k.update(hip=num(k['hip']) + V(0, -.04, .10)) if num(k['lean']) > 48 else None)), TEMPO], fast=True)

# --- a stone that is hugged from the floor to a platform
RS, TOP_ = .22, 1.00
lib.HELD['atlas-stone'] = lambda: shapes.make(lambda m: sphere(m, [0, 0, 0], RS, STONE, 30))
def at_place(p): a = p.get('by', V(0, 0, 0)); return yaw(float(a[1])) @ pitch(float(a[0])) @ roll(float(a[2])), V(*p['at']) * p['S']
def around_stone(k, p): n = unit(V(.62, -.42, .66)); return n * RS, n, (-.75, -.10, .65)
def stone_at(p):
    """Free at `at`, or against the trunk: `on` 1, its middle `s` above the waist."""
    b, S, u = p['b'], p['S'], float(p['on']); P_ = pitch(float(p['lean'])); C = P_ @ pitch(float(p['bend'])); w = V(*p['hip']) * S + P_ @ (b.p['waist'] - b.p['hips']); held = w + C @ V(0, float(p['s']) * S, standing_out(b, .08 * S, .30 * S) + (RS - .012) * S); return pitch(float(p['by'][0])), V(*p['at']) * S * (1 - u) + held * u
LAPS = dict(hip=(0, .515, -.45), lean=15, bend=6, nod=4, on=1, s=.115, at=(0, .70, -.02), by=(-40, 0, 0), fz=-.12); HUG = dict(hip=(0, .72, -.26), lean=10, bend=4, nod=2, on=1, s=.20, at=(0, 1.0, .1), by=(-60, 0, 0), fz=-.12); UPS = dict(hip=(0, .935, .02), lean=-9, bend=-2, nod=4, on=1, s=.265, at=(0, 1.285, .31), by=(-75, 0, 0), fzL=.12, fzR=.0, fyR=.03, fpR=14); ONIT = dict(hip=(0, .938, .19), lean=14, bend=5, nod=8, on=0, s=.24, at=(0, TOP_ + RS, .640), by=(-60, 0, 0), fz=.12)
LOWS = dict(hip=(0, .72, -.39), lean=80, bend=22, nod=-10, on=0, s=-.06, at=(0, RS, -.02), by=(0, 0, 0), fz=-.12); OFF_ = dict(hip=(0, .60, -.47), lean=50, bend=12, nod=-4, on=1, s=-.03, at=(0, .42, -.10), by=(-15, 0, 0), fz=-.12)
def platform(g): g.box([0, TOP_ * g.S / 2, .76 * g.S], [.62, TOP_ * g.S, .46 * g.S], 0x5C6670, .015); g.box([0, TOP_ * g.S + .004, .76 * g.S], [.60, .008, .44 * g.S], 0x2B2F36, .003)
carried('Atlas Stone Load', 'g lb.9 h.9 ub.8 bi.7 q.7 fa.6 co.6', [(0, LOWS), (.05, LOWS), (.125, OFF_), (.19, LAPS), (.24, LAPS), (.33, HUG), (.42, UPS), (.50, ONIT), (.58, ONIT), (.66, {**UPS, 'fzR': -.12, 'fyR': 0, 'fpR': 0, 'fzL': .04, 'fyL': .03, 'fpL': 14}), (.75, HUG), (.84, LAPS), (.90, OFF_), (.965, LOWS)], 9.4, dict(fw=.150, fo=16, kn=(.45, .1, 1), el=(1, -.3, .3), by=(0, 0, 0), at=(0, 1, 0)), stone_at, around_stone, lambda g: (platform(g), shown_at('Atlas Stone Load', 'atlas-stone', stone_at)(g)), camera=(1, .20, .35),
        wrong=[M('arms', 'Pulling with bent arms', 'elbows', 'side', each(lambda k, x: k.update(hip=num(k['hip']) + V(0, -.06, .04)) if num(k['lean']) > 60 else None)), M('hips', 'Hips stay behind', 'hips', 'side', each(lambda k, x: k.update(hip=num(k['hip']) + V(0, -.03, -.10), lean=num(k['lean']) + 16) if num(k['hip'])[1] > .9 else None)), TEMPO], fast=True)

# --- a bag from the floor to one shoulder, then to the other
def _bag(m):
    prof = [(-.29, 0), (-.285, .05), (-.26, .095), (-.22, .122), (-.12, .132), (0, .130), (.12, .132), (.22, .122), (.26, .095), (.285, .05), (.29, 0)]; lathe(m, [0, 0, 0], [1, 0, 0], prof, CANVAS, 30)
    [shapes.torus(m, [x, 0, 0], [1, 0, 0], .1315, .006, 0x5E5138, 30, 6) for x in (-.15, .15)]; [beam(m, [x - .07, .150, z], [x + .07, .150, z], .012, .028, 0x3B3F45) for x in (0,) for z in (0,)]; [beam(m, [x, .124, 0], [x, .152, 0], .028, .012, 0x3B3F45) for x in (-.07, .07)]
lib.HELD['sandbag'] = lambda: shapes.make(_bag)
# It lies lengthwise between the feet, both arms go round it, and it stands up against the chest. ga: how far each hand goes round it, from the side (0) to the front of a bag that stands (90); gx: where along it
def bag_at(p): a, b, c = p['by']; return yaw(float(b)) @ roll(float(c)), V(*p['at']) * p['S']
def bag_hand(k, p, r=.131):
    s, t = -1 if k == 'L' else 1, np.radians(float(p['ga' + k])); n = V(0, -np.sin(t), s * np.cos(t)); R, c = bag_at(p); return laid(p, k, c + R @ (V(float(p['gx' + k]), 0, 0) + n * r) * p['S'], R @ onto(n, V(0, -np.cos(t), -s * np.sin(t))))
SBL = dict(hip=(0, .40, -.20), lean=72, bend=12, nod=-22, fp=8, at=(0, .131, .24), by=(0, 90, 0), gaL=24, gaR=24, gxL=0, gxR=0, el=(1, -.2, .2)); SBU = dict(hip=(0, .46, -.30), lean=54, bend=10, nod=-14, fp=4, at=(0, .47, .330), by=(0, 90, -20), gaL=38, gaR=38, gxL=.025, gxR=-.025, el=(1, -.3, .1)); SBT = dict(hip=(0, .515, -.34), lean=25, bend=7, nod=-7, at=(0, .850, .190), by=(0, 90, -58), gaL=54, gaR=54, gxL=.05, gxR=-.05, el=(1, -.4, .1))
SBD = dict(hip=(0, .935, -.03), lean=-2, bend=0, at=(0, 1.19, .270), by=(0, 90, -90), gaL=54, gaR=54, gxL=.05, gxR=-.05, el=(1, -.4, .1)); SBP = dict(hip=(0, .955, .02), lean=-6, bend=0, fp=10, at=(-.13, 1.42, .290), by=(0, 90, -122), gaL=-10, gaR=30, gxL=.15, gxR=.05, el=(1, -.5, .1))
SBS = dict(hip=(0, .945, .0), lean=-3, side=-5, tilt=-8, at=(-.225, 1.595, .035), by=(0, 90, -168), gaL=-62, gaR=8, gxL=.19, gxR=.15, el=(.9, -.4, .2))
def other(k):
    q = {**k, 'at': tuple(V(*k['at']) * V(-1, 1, 1))}; q.update({n: -k[n] for n in ('side', 'tilt') if n in k}); [q.update({n + 'L': k[n + 'R'], n + 'R': k[n + 'L']}) for n in ('ga', 'gx')]; return q
ONE_ = [(0, SBL), (.02, SBL), (.062, SBU), (.105, SBT), (.13, SBT), (.187, SBD), (.217, SBP), (.262, SBS), (.315, SBS), (.35, SBP), (.38, SBD), (.43, SBT), (.467, SBU)]
ex('Sandbag Shouldering', 'g h.9 ub.8 lb.8 bi.6 q.7 co.7 tp.5', [k for _, k in ONE_] + [other(k) for _, k in ONE_], 10.4, [t for t, _ in ONE_] + [t + .5 for t, _ in ONE_], dict(fw=.12, fo=12, kn=(.4, .1, 1), bend=0, side=0, tilt=0, nod=0), flow=True, root='fix', arm='on', hold=lambda k, sw, p: bag_hand(k, p), rig='palm', gear=shown_at('Sandbag Shouldering', 'sandbag', bag_at), camera=(.8, .18, .8), wrong=[M('back', 'Back rounds', 'back', 'side', each(lambda k, x: k.update(bend=32, lean=num(k['lean']) - 8) if num(k['lean']) > 25 else None)), M('twist', 'Back twists to lift the bag', 'back', 'front', each(lambda k, x: k.update(twist=-24 * np.sign(num(k['at'])[0] or -1)) if num(k['hip'])[1] > .8 else None)), TEMPO], fast=True)

# --- the same bag, thrown over one shoulder; then the body turns round, walks to it and throws it back over the other
def _plain_bag(m):
    prof = [(-.29, 0), (-.285, .05), (-.26, .095), (-.22, .122), (-.12, .132), (0, .130), (.12, .132), (.22, .122), (.26, .095), (.285, .05), (.29, 0)]; lathe(m, [0, 0, 0], [1, 0, 0], prof, CANVAS, 30); [shapes.torus(m, [x, 0, 0], [1, 0, 0], .1315, .006, 0x5E5138, 30, 6) for x in (-.15, .15)]
lib.HELD['plain-sandbag'] = lambda: shapes.make(_plain_bag)
ZB_, GO_, LAND_, TOSS = .70, .243, .318, 9.6      # how far the bag lies from the middle, when it leaves the hands, when it lands (shares of the loop), seconds
def far_side(p, k=None):
    """The second half is the first one seen in a mirror and turned by half a turn: a movement of the first half as it is in the second one, and back."""
    q = {**mirror(p)}; m = lambda v: (float(v[0]), float(v[1]), -float(v[2])); q['hip'] = m(num(p['hip'])); q['at'] = m(num(p['at'])); a, b, c = num(p['by']); q['by'] = (float(a), 180 - float(b), -float(c)); q['turn'] = 180 - float(num(p.get('turn', 0)))
    [q.update({n + 'L': p[n + 'R'], n + 'R': p[n + 'L']}) for n in ('ga', 'gx')]; return q
def ahead(k, d): return {**k, 'hip': (k['hip'][0], k['hip'][1], k['hip'][2] + d), 'at': (k['at'][0], k['at'][1], k['at'][2] + d)}
HOME_ = ZB_ - .24; REST_ = dict(at=(0, .131, -ZB_), by=(0, 90, -180), gaL=0, gaR=0, gxL=.1, gxR=.1); FLY_ = dict(at=(-.21, 1.755, HOME_ - .20), by=(0, 90, -176), gaL=-50, gaR=8, gxL=.16, gxR=.15)
NEXT_ = {k: SBL[k] for k in ('by', 'gaL', 'gaR', 'gxL', 'gxR')}      # on the way to the bag, its next place is already written: nothing swings when it is taken
def upright(h, x, z, **m): return dict(hip=(x, .925, z), lean=4, bend=0, turn=h, **{**REST_, **NEXT_}, **m)
THROW = [(0, ahead({**SBL, 'hip': (0, .43, -.20), 'lean': 68}, HOME_)), (.015, ahead(SBL, HOME_)), (.058, ahead(SBU, HOME_)), (.10, ahead(SBT, HOME_)), (.12, ahead(SBT, HOME_)), (.175, ahead(SBD, HOME_)), (.205, {**ahead(SBP, HOME_), 'lean': -8, 'fp': 16}), (.243, dict(hip=(0, .965, HOME_ + .05), lean=-14, bend=-4, nod=4, fp=22, el=(.9, -.3, .3), **FLY_)),
    (.28, dict(hip=(0, .935, HOME_ - .02), lean=2, bend=0, **{**REST_, 'at': (-.10, 1.2, -.3)})), (.325, upright(52, .08, .26)), (.365, upright(112, .10, .04)), (.405, upright(165, .03, -.18)), (.445, {**upright(180, 0, HOME_ * -1 + .02), 'lean': 18, 'nod': 4}), (.475, dict(hip=(0, .70, -HOME_ + .13), lean=48, bend=8, nod=-10, turn=180, **{**REST_, **NEXT_}))]
STEPS_ = [('R', .272, .312, (.13, .13), 85), ('L', .318, .354, (.145, .18), 118), ('R', .360, .392, (-.10, -.19), 168), ('L', .396, .430, (.218, -HOME_), 168), ('R', .434, .464, (-.218, -HOME_), 192)]
def footed(keys, sec, n=64):
    """Every pose of the loop, with the feet where STEPS_ puts them, whatever way the body faces."""
    from flow import frames
    from route import ways
    B = dict(fw=.12, fo=12, kn=(.4, .1, 1), bend=0, side=0, tilt=0, nod=0, el=(.9, -.4, .1)); P = frames(B, [k for _, k in keys], [t for t, _ in keys], n, True); o = {'L': 'R', 'R': 'L'}; at0 = {'L': ((-.218, HOME_), -12), 'R': ((.218, HOME_), 12)}; out = []
    falls = [(k, a, b, c, h) for k, a, b, c, h in STEPS_] + [(o[k], a + .5, b + .5, (c[0], -c[1]), 180 - h) for k, a, b, c, h in STEPS_]; first = {**at0}
    for i, p in enumerate(P):
        t = i / n; p = {**p}; f, r = ways(float(p['turn']))
        for k, sd in (('L', -1), ('R', 1)):
            (c, h), up_ = first[k], 0.
            for q, a, b, c1, h1 in falls:
                if q != k or t < a: continue
                u = float(np.clip((t - a) / (b - a), 0, 1)); v = u * u * (3 - 2 * u); c, h, up_ = V(*c) * (1 - v) + V(*c1) * v if u < 1 else c1, h + (h1 - h) * v, .10 * np.sin(np.pi * u)
            c = np.asarray(c, float); p.update({'fw' + k: sd * float(c @ r) / 1.82, 'fz' + k: float(c @ f), 'fo' + k: sd * (h - float(p['turn'])), 'fy' + k: up_, 'fp' + k: float(num(p['fp' + k])) + 120 * up_})
        out.append(p)
    return out
def bag_way(p):
    """How the bag is turned, and its middle: in the arms, then through the air, then on the floor."""
    q, S, back = (far_side(p), p['S'], True) if p['t'] >= .5 else (p, p['S'], False); t = p['t'] % .5
    if t > GO_:
        x = min(1., (t - GO_) / (LAND_ - GO_)); T = (LAND_ - GO_) * TOSS * x; full = (LAND_ - GO_) * TOSS; a, b = V(*FLY_['at']), V(*REST_['at']); up_ = (b[1] - a[1] + 4.905 * full ** 2) / full; c = V(a[0] + (b[0] - a[0]) * x, a[1] + up_ * T - 4.905 * T * T, a[2] + (b[2] - a[2]) * x); by = (0, 90, FLY_['by'][2] + (REST_['by'][2] - FLY_['by'][2]) * x)
        if back: q = far_side(dict(at=c, by=by, hip=(0, 0, 0), turn=0, **{n + k: 0 for n in ('ga', 'gx') for k in 'LR'})); c, by = q['at'], q['by']
        return yaw(float(by[1])) @ roll(float(by[2]) - (180 if back else 0)), V(*c) * S
    a, b, c = p['by']; return yaw(float(b)) @ roll(float(c) - (180 if back else 0)), V(*p['at']) * S
def toss_hold(k, sw, p):
    """The hands go with the bag until it leaves them; then they hang beside a body that turns."""
    back = p['t'] >= .5; t = p['t'] % .5; q = {**far_side(p), 't': t, 'S': p['S'], 'b': p['b']} if back else p; j = {'L': 'R', 'R': 'L'}[k] if back else k; s = -1 if j == 'L' else 1; u = 1. if t <= GO_ else max(0., 1 - (t - GO_) / .035) if t < .46 else 0.; w = float(np.clip((t - .468) / .030, 0, 1)); w = w * w * (3 - 2 * w)
    held = bag_hand(j, {**q, **({} if t <= GO_ else {**FLY_} if t < .40 else {**{n: SBL[n] for n in ('gaL', 'gaR', 'gxL', 'gxR')}, 'at': REST_['at'], 'by': (0, 270, 0)})})
    if u > .999: out = held
    else:
        Yw = yaw(float(q['turn'])); free = (V(*num(q['hip'])) + Yw @ V(s * .27, -.02 - .10 * min(1, (t - GO_) / .06), .10)) * q['S'], Yw @ Z, Yw @ around(j, Z, q['b'])(unit(V(0, -1, .15))); out = between(free, held, max(u, w))
        if GO_ < t < .40:      # the arms go on for a moment, fingers up in front of the shoulders, then come down
            R_ = Yw @ pitch(-150) @ Yw.T; after = (V(*num(q['hip'])) + Yw @ V(s * .22, .47, .34)) * q['S'], R_ @ free[1], R_ @ free[2]; v = (t - GO_) / .014; out = between(held, after, v) if v < 1 else between(after, free, (v - 1) / 2.6)
    if not back: return out
    M_, H_ = np.diag([-1., 1, 1]), yaw(180) @ np.diag([-1., 1, 1]); return H_ @ out[0], H_ @ out[1], H_ @ out[2] @ M_
LOOP_ = footed(THROW + [(t + .5, far_side(k)) for t, k in THROW], TOSS)
ex('Sandbag Over-Shoulder Throw', 'g h.9 lb.8 ub.8 bi.6 ob.6 q.5', LOOP_, TOSS, [i / len(LOOP_) for i in range(len(LOOP_))], {}, flow=True, root='fix', arm='on', hold=toss_hold, rig='palm', gear=lambda g: (lambda P: ([p.update(t=i / (g.n - 1), S=g.S) for i, p in enumerate(P)], g.carry(sized('plain-sandbag', g.S), lambda i: bag_way(P[i % (g.n - 1)]))))(poses('Sandbag Over-Shoulder Throw')(g.n - 1)), camera=(1, .22, .35), wrong=[M('round', 'Back rounds at the start', 'back', 'side', each(lambda k, x: k.update(bend=30) if num(k['lean']) > 30 else None)), TEMPO], fast=True)

# --- a box from the floor, close to the body
BXW, BXH, BXD = .38, .32, .30
def _box(w, h, d): return lambda m: (rounded_box(m, [0, 0, 0], [w, h, d], .006, CARD, 2), rounded_box(m, [0, h / 2 + .0005, 0], [w + .001, .002, .05], .0008, TAPE, 1), [rounded_box(m, [0, h / 2 - .03, s * (d / 2 + .0004)], [.05, .062, .0016], .0006, TAPE, 1) for s in (-1, 1)], [rounded_box(m, [s * (w / 2 + .0004), .05, 0], [.0016, .028, .085], .0006, 0x6E4F2F, 1) for s in (-1, 1)])
lib.HELD.update({'carton': lambda: shapes.make(_box(BXW, BXH, BXD)), 'small-box': lambda: shapes.make(_box(.26, .17, .18))})
def sides_(w, y=0., z=0.): return lambda k, p: ((w / 2, y, z), (1, 0, 0), (0, -.35, 1))
def rising_(w, z=0.):
    """The same, for something that goes above the head: the fingers point more and more to the ceiling, so the wrists stay straight."""
    return lambda k, p: (lambda a: ((w / 2, 0, z), (1, 0, 0), (0, np.sin(a), np.cos(a))))(np.radians(-5 + 75 * float(ease((float(p['at'][1]) - 1.20) / .55))))
BL0 = dict(hip=(0, .435, -.27), lean=54, nod=-16, at=(0, BXH / 2, .185)); BL1 = dict(hip=(0, .66, -.22), lean=42, nod=-10, at=(0, .56, .27)); BL2 = dict(hip=(0, .955, 0), lean=-1, nod=6, at=(0, 1.03, .285))
carried('Box Lift from the Floor', 'g q.9 lb.7 h.6 bi.5 co.6 fa.5', [(0, BL0), (.06, BL0), (.24, BL1), (.44, BL2), (.58, BL2), (.78, BL1)], 5.0, dict(fw=.145, fo=12, kn=(.45, .1, 1), el=(.8, -.8, -.3)), at_place, sides_(BXW, .02), lambda g: shown_at('Box Lift from the Floor', 'carton', at_place)(g), id='box-lift-from-floor', camera=(1, .20, .45),
        wrong=[M('back', 'Bending the back, legs straight', 'back', 'side', each(lambda k, x: k.update(hip=(0, .84, -.24), lean=74, bend=34, nod=-8) if num(k['lean']) > 50 else k.update(hip=(0, .90, -.16), lean=46, bend=22) if num(k['lean']) > 30 else None)), M('far', 'Box far from the body', 'arms', 'side', add(1, 1, at=(0, 0, .16), hip=(0, 0, .04))), TEMPO])
SHY = 1.79; SH0 = dict(hip=(0, .94, .0), lean=0, at=(0, 1.20, .26)); SH1 = dict(hip=(0, .945, .03), lean=-4, nod=-8, at=(0, 1.72, .22), fpL=6); SH2 = dict(hip=(0, .965, .07), lean=-2, nod=-18, at=(0, SHY + .110, .27), fpL=20); SH3 = dict(hip=(0, .965, .10), lean=2, nod=-18, at=(0, SHY + .088, .405), fpL=24)
carried('Overhead Shelf Reach', 'fd tr.7 ub.6 sd.5 co.6 ca.5', [(0, SH0), (.08, SH0), (.26, SH1), (.36, SH2), (.46, SH3), (.54, SH3), (.64, SH2), (.74, SH1)], 5.8,
        dict(fw=.055, fzR=.20, fzL=-.10, fo=6, kn=(.12, 0, 1), el=(.7, -1, .3)), at_place, rising_(.26, -.045), lambda g: ((lambda y, z: (g.box([0, y, z + .16], [1.0, .03, .32], WOOD, .006), g.box([0, 1.15 * g.S, z + .35], [1.5, 2.3 * g.S, .05], WALL, .01), [g.beam([s * .40, y - .015, z + .30], [s * .40, y - .015, z + .04], .025) for s in (-1, 1)]))((SHY - .015) * g.S, .38 * g.S), shown_at('Overhead Shelf Reach', 'small-box', at_place)(g)), rig='palm-flat', camera=(.9, .12, .35), wrong=[ARCH(-20), SHRUG, TEMPO])

# --- something light from the floor, one hand on a support, the other leg behind
def stool(x, y, z, w=.34): return lambda g: (g.box([x, y * g.S - .015, z], [w, .03, w], WOOD, .008), [g.beam([x + a * (w / 2 - .03), 0, z + b * (w / 2 - .03)], [x + a * (w / 2 - .03), y * g.S - .03, z + b * (w / 2 - .03)], .028) for a in (-1, 1) for b in (-1, 1)])
def picked(a, b, r=.034, color=0xC9D84A):
    """A small ball: on the floor, in the hand from a to b, and on the floor again."""
    def g_(g):
        n = g.n - 1; P = lambda i: g.grip('L', i) + g.M[i][g.J.index('gripL')][:, :3] @ V(0, .02, .030); d = P(round((a + b) / 2 * n) % n); f = P(round(a * n)); f = V(f[0], r, f[2])
        def at(i): t = (i % n) / n; u = min((t - a) / .05, (b - t) / .05); u = float(np.clip(u, 0, 1)); q = P(i); return f + (V(q[0], max(q[1], r), q[2]) - f) * u
        g.move(2, 2 * r, 2 * r, color, lambda i: at(i) - V(0, r, 0), lambda i: at(i) + V(0, r, 0))
    return g_
GL0 = dict(drop=.004, lean=6, hfL=10, kbL=50, apL=-8, uL=(.12, -1, .06), ebL=10, flR=0, hR=(.07, -.575, .07)); GLM = dict(drop=.014, lean=64, nod=-12, hfL=-54, kbL=18, apL=6, uL=(.04, -1, .10), ebL=6, flR=1); GL1 = dict(drop=.036, lean=89, bend=4, nod=-16, hfL=-84, kbL=10, apL=12, uL=(.02, -1, .10), ebL=4, flR=1)
ex("Golfer's Lift", 'h g.9 lb.6 ab.5 co.4', [GL0, GLM, GL1, GL1, GLM, GL0, GL0, GLM, GL1, GL1, GLM, GL0], 10.0, [0, .125, .20, .27, .355, .47, .53, .645, .73, .80, .875, .98], dict(fwR=.030, foR=4, knR=(.08, 0, 1), haL=2, elL=(.4, 0, -1), twL=100, hwR=(.31, .60, .43), hyR=10, elR=(1, -.2, -.5)), flow=True, root='bal', legL='fk', lf='w', stand='R', arm='fk', armR='mix', palm=True, real=('hw',), rig='palm-flat', id='golfers-lift', gear=lambda g: (stool(.36, .60, .47, .30)(g), picked(.235, .765)(g)), camera=(-1, .18, .30),
   wrong=[M('back', 'Back rounds', 'back', 'side', each(lambda k, x: k.update(bend=36, lean=num(k['lean']) - 14) if num(k['lean']) > 50 else None)), M('open', 'Hips open to the side', 'hips', 'back', each(lambda k, x: k.update(pturn=26) if num(k['lean']) > 50 else None)), TEMPO])

# --- the bar between the legs, one hand in front and one behind
JFZ = .195
def straddled(k, sw, p): s = -1 if k == 'L' else 1; return V(0, float(p['by']), -s * JFZ) * p['S'], Z
ex('Jefferson Squat', 'q g.9 ad.8 h.6 fa.6 lb.5 ub.4 co.5', [dict(hip=(0, .350, -.08), lean=45, twist=26, by=.225), dict(hip=(0, .905, .0), lean=3, twist=36, by=.785)], 4.2, REP, dict(fw=.165, fo=34, kn=(.8, .1, 1), pturn=4, nod=-6, look=-20, el=(.6, 0, -1)), root='fix', arm='on', hold=straddled, rig='grip', gear=lambda g: g.carry('gym-held-bar', lambda i: (yaw(90), g.mid(i) * V(0, 1, 0) + V(0, 0, g.mid(i)[2]))), camera=(.8, .20, 1),
   wrong=[M('back', 'Back rounds', 'back', 'side', add(0, 1, bend=30, lean=-8)), M('knees', 'Knees fall inwards', 'knees', 'front', add(0, 1, kn=(-.75, 0, 0))), TEMPO])

# --- bells that go from one hand to the other
def bell(who, hang=False, swaps=()):
    """One kettlebell. who(t) -> how much of it the right hand (R) has, 0 to 1. hang: it hangs straight down, whatever the arm does; otherwise it swings on in line with the arm.
    swaps: the moments when it changes hands; far from them the hand that has it holds the middle of the handle."""
    beside = lambda t: max((max(0, 1 - abs((t - s + .5) % 1 - .5) / .10) for s in swaps), default=1.)
    def g_(g):
        J = {k: g.J.index('grip' + k) for k in 'LR'}; n = g.n - 1
        def of(k, i):
            m = g.M[i][J[k]]; x = m[:, 0]; c = m[:, 3] + m[:, :3] @ V(.034 if k == 'L' else -.034, 0, 0) * beside((i % n) / n); y = Y if hang else unit((g.at('elbow' + k, i) - g.at('wrist' + k, i)) * V(.4, 1, 1)); x = unit(x - y * (x @ y)); return np.stack([x, y, np.cross(x, y)], 1), c
        def at(i): u = float(np.clip(who((i % n) / n), 0, 1)); (Ra, a), (Rb, b) = of('L', i), of('R', i); return (Ra, a) if u <= 0 else (Rb, b) if u >= 1 else (blend(Ra, Rb, u), a + (b - a) * u)
        g.carry('gym-held-kettlebell', at)
    return g_
def swap(a, b, w=.03):
    """Right hand from a to b, left hand the rest of the loop."""
    return lambda t: np.clip((t - a) / w + .5, 0, 1) * np.clip((b - t) / w + .5, 0, 1) if a < b else 1 - np.clip((t - b) / w + .5, 0, 1) * np.clip((a - t) / w + .5, 0, 1)
SA = swung((-.02, .60), x=-.16); FREE = [(.30, -.44, -.16), (.22, -.52, .10), (-.16, -.03, .60), (.20, -.50, .20)]
def passes(own):      # one swing: the hand that has the bell and the one that will take it at the top
    o = 'R' if own == 'L' else 'L'; q = [{**{n: v for n, v in k.items() if n != 'h'}, 'h' + own: k['h'], 'h' + o: f} for k, f in zip(SA, FREE)]; q[3] = {**q[3], 'h' + own: FREE[3], 'h' + o: SA[3]['h']}; return q
ex('Alternating Kettlebell Swing', SWM + ' ob.5', passes('L') + passes('R'), 4.0, [0, .12, .25, .38, .5, .62, .75, .88], {**SWG, 'el': (.8, -.6, -.2)}, flow=True, root='bal', arm='ik', load=.2, rig='grip', gear=bell(swap(.25, .75, .05), swaps=(.25, .75)), between=True, camera=(1, .2, .6), wrong=SWW)
# around the legs in a slow eight: a hand takes the bell behind its own leg, brings it round the outside to the front and gives it, between the legs, to the other hand, which waits behind the other leg
EIGHT = [(-.330, .430, -.140), (-.490, .450, -.120), (-.570, .465, .070), (-.450, .48, .290), (-.180, .49, .370), (.020, .47, .220), (.105, .45, .030), (.230, .430, -.140),      # with the bell
         (.070, .46, .100), (-.120, .52, .380), (-.420, .56, .400), (-.590, .55, .160), (-.500, .48, -.080)]; EIGHT_T = [0, .085, .165, .255, .345, .415, .457, .5, .575, .69, .78, .87, .945]
def round_(q, times, places):
    """A place that flows through places at their times, round and round."""
    n = len(times); T = [times[0] - (times[0] - times[-1]) % 1] + list(times) + [times[0] + 1, times[1] + 1]; P = np.array([places[-1], *places, places[0], places[1]], float); q = q % 1; i = int(np.searchsorted(times, q, 'right')); h = T[i + 1] - T[i]; u = (q - T[i]) / h; go = lambda j: (P[j + 1] - P[j - 1]) / (T[j + 1] - T[j - 1]) * h
    return P[i] * (1 - u) ** 2 * (1 + 2 * u) + go(i) * u * (1 - u) ** 2 + P[i + 1] * u * u * (3 - 2 * u) - go(i + 1) * u * u * (1 - u)
def eight_hold(k, sw, p):
    s = 1 if k == 'L' else -1; at = round_(p['t'] + (0 if k == 'L' else .5), EIGHT_T, EIGHT); return V(s * at[0], at[1], at[2]) * p['S'], V(s, 0, .001)
def sways(p):
    a = 2 * np.pi * p; el = lambda w: tuple(float(x) for x in V(1, 0, -.4) * (1 - w) + V(.1, -.25, 1) * w); far = lambda c: max(0., c) ** 1.5      # the elbow of the arm that reaches between the legs points ahead
    return dict(hip=(-.045 * np.cos(a), .680, -.320), lean=60, side=12 * np.cos(a), twist=-20 * np.cos(a), elL=el(far(-np.cos(a))), elR=el(far(np.cos(a))))
ex('Kettlebell Figure Eight', 'g h.8 q.7 co.8 ob.7 lb.6 fa.6 ad.4', [sways(j / 16) for j in range(16)], 3.6, None, dict(fw=.165, fo=22, kn=(.6, 0, 1), nod=-14, el=(1, 0, -.4)), flow=True, root='fix', arm='on', hold=eight_hold, rig='grip', gear=bell(swap(.5, 1.0, .04), hang=True), camera=(.7, .20, 1), wrong=[M('back', 'Back rounds', 'back', 'side', add(1, 1, bend=30, lean=-10)), M('stand', 'Legs almost straight', 'knees', 'side', add(1, 1, hip=(0, .10, -.02), lean=14)), TEMPO])
# under the front thigh
def swept(q, keys):
    """A place that flows through (time, place) keys and stands still only at the first and the last one."""
    t, P = [k[0] for k in keys], np.array([k[1] for k in keys], float); n = len(t); i = int(np.clip(np.searchsorted(t, q, 'right') - 1, 0, n - 2)); h = t[i + 1] - t[i]; u = float(np.clip((q - t[i]) / h, 0, 1))
    go = lambda j: (P[j + 1] - P[j - 1]) / (t[j + 1] - t[j - 1]) * h if 0 < j < n - 1 else np.zeros(3)
    return P[i] * (1 - u) ** 2 * (1 + 2 * u) + go(i) * u * (1 - u) ** 2 + P[i + 1] * u * u * (3 - 2 * u) - go(i + 1) * u * u * (1 - u)
def under_hold(k, sw, p):
    """The left hand brings the bell inside and under the right thigh in the first half; the right hand takes it outside. Then the other way round."""
    s, S, t = (-1 if k == 'L' else 1), p['S'], p['t']; first = t < .5; q = t * 2 % 1; giver = (k == 'L') == first; free = V(*p['hip']) + V(s * .27, -.11, .05); f = 1 if first else -1      # the front thigh is on the right in the first half
    way = [(.15, (-f * .21, .60, .27)), (.30, (-f * .07, .44, .19)), (.41, (f * .00, .405, .03)), (.48, (f * .085, .400, -.03)), (.57, (-f * .03, .42, .05)), (.70, (-f * .15, .56, .20))] if giver else [(.28, (f * .32, .52, .06)), (.41, (f * .24, .42, -.01)), (.48, (f * .150, .400, -.03)), (.57, (f * .265, .41, -.01)), (.70, (f * .32, .52, .05))]
    dip = float(np.clip((.93 - p['hip'][1]) / .36, 0, 1)); return swept(q, [(0, free), *way, (1, free)]) * S, unit(V(-s * .8 * dip, 0, 1 - .55 * dip))
STILL_ = dict(hip=(0, .945, .0), lean=2); LOW_R = dict(hip=(0, .545, -.20), lean=47, bend=10, nod=-14, fzL=-.72, fpL=52, fzR=.16); LOW_L = {(k[:-1] + 'LR'[k[-1] == 'L'] if k[-1] in 'LR' else k): v for k, v in LOW_R.items()}
ex('Kettlebell Pass-Through Lunge', 'q g.9 h.6 co.6 ad.5 fa.5', [STILL_, LOW_R, LOW_R, STILL_, LOW_L, LOW_L], 7.6, [0, .17, .33, .5, .67, .83], dict(fw=.060, fo=4, kn=(.10, -.1, 1), el=(.8, 0, -1), nod=0, bend=0), flow=True, root='fix', arm='on', hold=under_hold, rig='grip', gear=bell(swap(.24, .74, .05), hang=True), camera=(.8, .16, 1), wrong=[M('knee', 'Front knee falls inwards', 'knees', 'front', each(lambda k, x: k.update(knL=(-.45, -.1, 1), knR=(-.45, -.1, 1)) if num(k['hip'])[1] < .7 else None)), M('back', 'Back rounds', 'back', 'side', each(lambda k, x: k.update(bend=34, lean=num(k['lean']) - 6) if num(k['hip'])[1] < .7 else None)), TEMPO])

# --- five movements with one bar, without putting it down
ROWK = dict(drop=.055, lean=54, bar=(-.60, .03), nod=-8); ROWT = dict(drop=.055, lean=54, bar=(-.27, -.10), el=(.55, .4, -1), nod=-8)
seq('Barbell Complex', 'g q.9 h.8 ub.8 fd.7 lb.7 tp.6 tr.5 co.6', [(0, FLOOR_), (.035, KNEE), (.075, TALL), (.105, TALL), (.15, ROWK), (.185, ROWT), (.205, ROWT), (.24, ROWK), (.29, POWER), (.31, EXT), (.327, HIGH), (.352, catch(.075, 6)), (.40, RACK), (.43, RACK), (.49, catch(.27, 15)), (.51, catch(.275, 15)), (.57, RACK), (.605, RACK), (.625, PRESSM), (.67, OH), (.71, OH), (.738, PRESSM), (.765, RACK), (.80, RACK), (.86, LOWR), (.90, TALL), (.95, KNEE)], 12.5, CB, **OL, quick=[(.29, .352)], wrong=[M('back', 'Back rounds', 'back', 'side', each(lambda k, x: k.update(bend=28 * float(np.clip(num(k['lean']) / 50, 0, 1)), lean=num(k['lean']) - 6 * float(np.clip(num(k['lean']) / 50, 0, 1))))), arch(-20, 0), TEMPO])

# --- the arm stays upright while the body rolls under it
AB0 = dict(pturn=0, hL=(.02, .60, 0), **leg_to((.05, -.045, .52), (.15, 1, .1), 'L', apL=2)); AB1 = dict(pturn=58, hL=(0, .60, .03), **leg_to((-.40, -.13, .52), (-.7, .6, .6), 'L', apL=16)); AB2 = dict(pturn=96, hL=(.02, .60, .02), nod=4, **leg_to((-.46, -.24, .62), (-1, .15, .4), 'L', apL=26))
AB01 = dict(pturn=27, hL=(.01, .60, .015), **leg_to((-.17, .10, .50), (-.25, 1, .35), 'L', apL=10))      # the foot goes over the other leg
ex('Kettlebell Arm Bar', 'rd ub.8 ch.7 ob.6 sd.5 co.5', [AB0, AB01, AB1, AB2, AB2, AB1, AB01], 8.0, [0, .12, .24, .42, .58, .76, .88], dict(lean=-90, nod=4, thL=(-.8, 0, -.5), elL=(1, 0, .3), uR=(.16, .24, -1), elR=(1, .3, 0), ebR=14, twR=120, hfR=90, kbR=3, haR=4, apR=14), flow=True, root='rest', on=('pelvis', 'thigh', 'chest'), leg='fk', lf='w', arm='fk', armL='ik', hand='sh', soft=True, above=.003, rig='grip', prop='kettlebell-rack', held='L', gear=lambda g: g.mat(-1.25, 1.1, .9), camera=(.55, .34, 1),
   wrong=[M('arm', 'Arm leans away from vertical', 'shoulders', 'home', each(lambda k, x: k.update(hL=V(*num(k['hL'])) + V(.06, -.05, .20)))), M('elbow', 'Elbow bends', 'elbows', 'home', each(lambda k, x: k.update(hL=V(*num(k['hL'])) * V(1, .80, 1)))), TEMPO])

# --- from lying to standing on a rope, the body as straight as a board
TIP, HEELB = V(0, 3.35, .06), V(0, 0, -.13)
def board(a):
    """The body leans back by a degrees on its heels."""
    h = HEELB + pitch(-a) @ V(0, .958, .13); return dict(hip=tuple(h), lean=-a, nod=min(14, a * .16))
def on_rope(p):
    """How long the free part of the rope is, from its top to the place in front of the chest, and its way."""
    a = -float(p['lean']); h = V(*p['hip']); R = pitch(-a); q = h + R @ V(0, .36, .33 + .6 * (1 - p.get('S', 1))); q = V(0, max(q[1], .42), q[2]); d = q - TIP; return float(np.linalg.norm(d)), unit(d)
LONG_ = on_rope(board(88))[0]
def climbs(u):
    """A hand stays, then goes up two spans at once."""
    n = np.floor(u); f = u - n; f = float(np.clip((f - .62) / .38, 0, 1)); return n + f * f * (3 - 2 * f), np.sin(np.pi * f)
def rope_hold(k, sw, p):
    x, d = on_rope(p); D = .46; g_, off = climbs((LONG_ - x) / D + (0 if k == 'L' else .5)); L = LONG_ - D * (g_ - (0 if k == 'L' else .5)) - .16; R = pitch(float(p['lean'])); return (TIP + d * L + R @ V(-.05 if k == 'L' else .05, .0, -.04) * off) * p['S'], -d
def hung_rope(g):
    P = poses('Seated Rope Climb')(g.n - 1); S = g.S; g.beam([-.9, 3.38 * S, TIP[2] * S], [.9, 3.38 * S, TIP[2] * S], .07); [(g.beam([s * .9, 0, TIP[2] * S], [s * .9, 3.41 * S, TIP[2] * S], .07), g.box([s * .9, .025, TIP[2] * S], [.08, .05, 1.0])) for s in (-1, 1)]; g.mat(-1.75 * S, .25, .8)
    low = lambda i: min((g.grip(k, i) for k in 'LR'), key=lambda q: q[1]) * V(0, 1, 1); free = lambda i: max(.03, low(i)[1] - (3.75 * S - np.linalg.norm(low(i) - TIP * S)))
    lying = lambda i: float(np.clip((abs(np.degrees(np.arctan2(*(g.at('neck', i) - g.at('hips', i))[[2, 1]]))) - 8) / 30, 0, 1))
    side = lambda i: V(.34 * lying(i), max(free(i), low(i)[1] - .30 * lying(i)), low(i)[2] + .02)      # what is left hangs down beside the body
    g.rod(lambda i: TIP * S, low, .017, ROPE); g.rod(low, side, .017, ROPE); g.rod(side, lambda i: side(i) * V(1, 0, 1) + V(0, free(i), 0), .017, ROPE)
RC = [board(a) for a in (88, 70, 44, 14, 14, 44, 70)]
ex('Seated Rope Climb', 'la bi.9 ub.8 fa.8 co.7 rd.5 g.4', RC, 10.0, [0, .13, .28, .44, .53, .70, .86], dict(ha=3, kb=3, hf=0, ap=2, el=(1, -.7, -.1)), flow=True, root='fix', leg='fk', lf='p', arm='on', hold=rope_hold, rig='grip', gear=hung_rope, camera=(1, .12, .55), wrong=[M('sag', 'Hips drop', 'hips', 'side', each(lambda k, x: k.update(hip=num(k['hip']) + V(0, -.10, .02), lean=num(k['lean']) + 13, hf=13))), TEMPO])

# --- along a climbing wall, one hand or one foot at a time
DX, FACE = .50, .36
def moves(t, a, b):
    """How far a hand or a foot has gone in this loop (0 to 1), and how far it is off the wall."""
    s = float(np.clip((t - a) / (b - a), 0, 1)); return s * s * (3 - 2 * s), float(np.sin(np.pi * s))
LIMB = dict(handR=(.15, 1.82, .03, .19), footR=(.20, .42, .24, .40), footL=(-.155, .34, .53, .69), handL=(-.05, 1.82, .76, .92))
def on_wall(name, p): x, y, a, b = LIMB[name]; go, off = moves(p['t'], a, b); return V(x + DX * (go - p['t']), y + .05 * off, 0), off
def wall_hand(k, sw, p): s = -1 if k == 'L' else 1; q, off = on_wall('hand' + k, p); return V(q[0], q[1], FACE - .045 - .11 * off) * p['S'], V(-s, .12, 0)
def wall_foot(k, sw, p): s = -1 if k == 'L' else 1; q, off = on_wall('foot' + k, p); up = unit(V(0, 1, -.16)); return V(q[0] - s * .03, q[1] - .02, FACE - .135 - .10 * off) * p['S'], up, unit(V(s * .42, .14, 1))
def climbing_wall(g):
    S = g.S; n = g.n - 1; g.box([0, 1.45, FACE * S + .03], [3.3, 2.9, .06], 0xC9B79B, .01); [g.box([x, 1.45, FACE * S - .001], [.006, 2.9, .004], 0xA8977C, .001) for x in (-.82, .82)]; g.mat(-1.25, FACE * S, 3.3)
    def grip_(x0, y, w, h, color):
        for j in range(-3, 5):
            def at(i, j=j): x = x0 + DX * (j - (i % n) / n if i < n else j - 1); return V(x * S, y * S, FACE * S), abs(x) < 1.55
            g.move(2, w, w * 1.1, color, lambda i, at=at: at(i)[0] - V(0, h / 2 if at(i)[1] else 0, .008), lambda i, at=at: at(i)[0] + V(0, h / 2 if at(i)[1] else 0, -.008))
    grip_(LIMB['handR'][0], LIMB['handR'][1] - .02, .115, .075, 0xD8683C); grip_(LIMB['handL'][0], LIMB['handL'][1] - .02, .115, .075, 0x3E8E7E); grip_(LIMB['footR'][0] + .03, LIMB['footR'][1] - .055, .105, .06, 0xD9A441); grip_(LIMB['footL'][0] - .03, LIMB['footL'][1] - .055, .105, .06, 0x4F7FB8)
def climbing(p): a = 2 * np.pi * p; return dict(hip=(DX * p + .055 + .030 * np.sin(a - .3), .875 + .025 * np.sin(a + 1.2), .070), side=-4 * np.sin(a - .3), pside=4 * np.sin(a - .2), look=26 * np.sin(a + .9), nod=-14)
ex('Indoor Climbing', 'fa la.9 ub.8 bi.6 ca.6 q.6 co.7 g.5', [climbing(j / 12) for j in range(12)], 7.5, None, dict(lean=-3, kn=(.9, .3, .5), el=(.6, -1, -.5)), flow=True, travel=(DX, 0), root='fix', leg='on', step=wall_foot, arm='on', hold=wall_hand, rig='grip', gear=climbing_wall, camera=(-.75, .16, -1), wrong=[M('arms', 'Hanging on bent arms', 'elbows', 'home', add(1, 1, hip=(0, .16, .02))), M('hips', 'Hips far from the wall', 'hips', 'side', add(1, 1, hip=(0, -.06, -.17), lean=16)), TEMPO])

# --- a flag on a pole
POLE, LOWH, HIGHH = -.60, .75, 1.85
def on_pole(k, sw, p): s = -1 if k == 'L' else 1; return V(POLE, LOWH if k == 'L' else HIGHH, 0) * p['S'], V(0, 1, 0) if k == 'L' else V(0, -1, 0)
def pole(g): x = POLE * g.S; g.tube([x, 0, 0], [x, 2.6, 0], .022, STEEL); g.box([x, .015, 0], [.44, .03, .44]); g.tube([x, 0, 0], [x, .06, 0], .05, FRAME)
HF0 = dict(hip=(-.13, .845, 0), pside=34, tilt=-22, up=0, fwL=-.005, fwR=.080, lookout=0); HF1 = dict(hip=(.165, 1.09, 0), pside=64, tilt=-22, up=1, hf=22, kb=40, ha=-3); HF2 = dict(hip=(.345, 1.30, 0), pside=90, up=1, hf=0, kb=2, ha=-3.2)
for q in (HF0,): q.pop('lookout')
ex('Human Flag', 'ob la.9 sd.8 co.9 tr.7 fa.8 ub.6 fd.6 ab.5', [HF0, HF0, HF1, HF2, HF2, HF1], 7.0, [0, .06, .24, .42, .64, .82], dict(fo=4, kn=(.1, 0, 1), ap=24, el=(.2, -.3, -1), hf=22, kb=40, nod=-2, tilt=-10), flow=True, root='fix', leg='mix', lf='p', arm='on', hold=on_pole, rig='grip', gear=pole, camera=(.12, .10, 1), wrong=[M('sag', 'Hips drop', 'hips', 'front', each(lambda k, x: k.update(pside=74, hip=num(k['hip']) + V(-.02, -.06, 0)) if num(k['pside']) > 80 else None)), M('elbow', 'Lower arm bends', 'elbows', 'front', each(lambda k, x: k.update(hip=num(k['hip']) + V(-.13, -.02, 0)) if num(k['pside']) > 80 else None)), TEMPO])

# --- on the bench that holds the feet, the hips free
def plate_foot(k, sw, p): s = -1 if k == 'L' else 1; return V(s * .100, 1.045, .918) * p['S'], V(0, -.10, -1), V(s * .08, 1, 0)
def ghd(g):
    S = g.S; y, z = (1.04 - .075) * S + (.012 if S < .97 else 0), .20 * S
    for s in (-1, 1): g.tube([s * .03, y - .125, z], [s * .25, y - .125, z], .125, PAD); g.beam([s * .14, y - .13, z], [s * .14, .75, z + .03], .06)
    f = V(0, 1.045 * S, .918 * S + .02); g.box(f + V(0, 0, .015), [.50, .40, .03], FRAME, .01); a = [(g.at('ankleL', i) + g.at('ankleR', i)) / 2 for i in range(g.n)]; a = np.mean(a, 0)
    for d, r in ((.105, .045), (-.095, .045)): [g.tube([s * .02, a[1] + d, a[2] - .045], [s * .24, a[1] + d, a[2] - .045], r, PAD) for s in (-1, 1)]; g.beam([0, a[1] + d, a[2] - .045], [0, a[1] + d, f[2]], .035)
    g.beam([0, .75, z - .02], [0, .75, f[2] + .02], .07); g.beam([0, .75, f[2] + .02], [0, f[1], f[2] + .02], .06); g.beam([0, .03, z + .08], [0, .75, z + .08], .07); g.beam([0, .03, f[2] - .10], [0, .75, f[2] - .10], .07); g.beam([0, .03, z + .04], [0, .03, f[2]], .07); [g.box([0, .03, q], [.70, .06, .07]) for q in (z + .06, f[2] - .08)]; g.beam([-.17, .75, z + .03], [.17, .75, z + .03], .05)
ex('GHD Sit-Up', 'co hf.9 q.7 ob.6', [dict(hip=(0, 1.045, -.035), lean=2, bend=14, nod=6), dict(hip=(0, 1.032, .0), lean=-92, bend=-6, nod=10)], 3.8, (.06, .46, .52, .92), dict(kn=(.10, 1, .1), fo=0, **CHEST), root='fix', leg='on', step=plate_foot, af='c', rig='palm', gear=ghd, camera=(1, .20, .45), wrong=[ARCH(-30), NECK(-34, 'Head falls back'), TEMPO])
