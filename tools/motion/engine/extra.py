"""Loads and supports that several sets of Movepedia share: chains, bands that hang from a rack, a bar that lies on the body, bags."""
from types import SimpleNamespace
import numpy as np
import lib, shapes
from body import V, X, Y, Z, unit
from flow import Flow, skin_part
from gear import FRAME, STEEL, PAD, DARK, RUBBER, WOOD, BAND, STRAP, BLUE

IRON, CANVAS, WALL = 0x737B84, 0x8A7B5E, 0xDDE3E6
UP = V(0, 1, 0)
SIDES = ((-1, 'L'), (1, 'R'))

def chains(g, x=.80, long=1.75, step=.072):
    """A chain of real links hangs from each end of the bar; what does not hang lies coiled on the floor."""
    def path(i, s, u):
        b = g.bars[i]; top = b[1] - .02; r = .07; down = top - .012 - r; o = V(s, 0, 0); foot = V(s * x, .012, b[2])
        if u <= down: return V(s * x, top - u, b[2])
        u -= down
        if u <= r * 1.5708: a = u / r; return foot + o * r * (1 - np.cos(a)) + V(0, r * (1 - np.sin(a)), 0)
        u -= r * 1.5708; R = .085 * max(.45, 1 - .45 * u); a = u / .075
        return foot + o * (r + R * np.sin(a)) + V(0, .018 * u, .085 - R * np.cos(a))
    for s in (-1, 1):
        for j in range(int(long / step)):
            ends = lambda i, s=s, j=j: (path(i, s, j * step), path(i, s, j * step + step * 1.22))
            def side(i, s=s, j=j, ends=ends):
                a, b = ends(i); d = unit(b - a); e = unit(np.cross(d, V(0, 0, 1) if abs(d[2]) < .9 else V(1, 0, 0))); return (e if j % 2 else unit(np.cross(d, e))) * .022
            for k in (-1, 1):
                g.rod(lambda i, k=k, ends=ends, side=side: ends(i)[0] + side(i) * k, lambda i, k=k, ends=ends, side=side: ends(i)[1] + side(i) * k, .0085, IRON)
                g.rod(lambda i, k=k, ends=ends, side=side: ends(i)[(k + 1) // 2] - side(i), lambda i, k=k, ends=ends, side=side: ends(i)[(k + 1) // 2] + side(i), .0085, IRON)

def rack(g, y=2.25, back=.62, x=.56, z=None):
    """Two uprights with arms that reach forward over the bar."""
    z = float(np.mean([b[2] for b in g.bars])) if z is None else z
    for s in (-1, 1): g.beam([s * x, 0, z - back], [s * x, y, z - back], .07); g.beam([s * x, y - .035, z - back], [s * x, y - .035, z + .14], .07); g.box([s * x, .03, z - back + .25], [.08, .06, 1.0])
    g.beam([-x, y - .035, z - back], [x, y - .035, z - back], .07); return x, y, z
def hung(g):
    """Bands from the top of the rack carry a part of the bar, most of it at the bottom."""
    x, y, z = rack(g)
    for s in (-1, 1): g.stretch(V(s * x, y - .03, z), lambda i, s=s: g.bars[i] + V(s * x, 0, 0), .045)
def pins(g, x=.56, back=.62):
    """The bar starts from two safety bars, at its lowest place."""
    z = float(np.mean([b[2] for b in g.bars])); y = min(b[1] for b in g.bars) - .040
    for s in (-1, 1): [g.beam([s * x, 0, z + d], [s * x, 1.9, z + d], .07) for d in (-back, .40)]; g.beam([s * x, y, z - back], [s * x, y, z + .40], .05, color=STEEL); g.box([s * x, .03, z - .11], [.08, .06, 1.15])
def blocks(h=.20):
    """The plates stand on two blocks."""
    return lambda g: [g.box([s * .75, h / 2, g.bars[0][2]], [.34, h, .50], WOOD, .012) for s in (-1, 1)]

def on_body(side=1, bar='gym-held-bar', off=V(0, 0, 0)):
    """A bar that lies on the front of the shoulders (1) or on the upper back (-1) while the hands are elsewhere."""
    def g_(g): r = Flow.rack(SimpleNamespace(b=g.b), side) + off * g.S; g.carry(bar, lambda i: (np.eye(3), g.at('waist', i) + g.M[i][1][:, :3] @ r))
    return g_
def turned(bar='bar-empty'):
    """The bar between two hands that turn or tilt with the trunk. A prop in two hands always points to the side: give the movement ghost=True, and this as gear."""
    def g_(g):
        def at(i): x = unit(g.grip('R', i) - g.grip('L', i)); z = unit(np.cross(x, g.M[i][1][:, 1])); return np.stack([x, np.cross(z, x), z], 1), g.mid(i)
        g.carry(bar, at)
    return g_
def shoulder_point(g, side, x=0., off=V(0, 0, 0)):
    r = Flow.rack(SimpleNamespace(b=g.b), side); return lambda i: g.at('waist', i) + g.M[i][1][:, :3] @ (r + V(x, 0, 0) + off)

def bag(long=.60, thick=.27, d=(0, .02, .19), color=CANVAS, across=True):
    """A filled bag held against the trunk; d: its middle from the middle of the chest."""
    def g_(g):
        a = X if across else Y; c = lambda i: g.at('waist', i) + g.M[i][1][:, :3] @ (V(0, .20, 0) * g.S + V(*d) * g.S); t = lambda i: a if across else g.M[i][1][:, :3] @ Y
        g.move(2, thick * 1.06, thick * 1.06, color, lambda i: c(i) - t(i) * long / 2, lambda i: c(i) + t(i) * long / 2); g.move(0, thick * .86, thick * .86, color, lambda i: c(i) - t(i) * long * .36, lambda i: c(i) + t(i) * long * .36)
        for s in (-1, 1): g.move(0, thick * .885, thick * .885, STRAP, lambda i, s=s: c(i) + t(i) * s * long * .20, lambda i, s=s: c(i) + t(i) * s * long * .26)
    return g_
def standing_out(b, low, high, wide=.11):
    """How far the trunk stands out in front of the waist joint, between two heights above it."""
    key = ('out', round(low, 3), round(high, 3)); c = b.__dict__.setdefault('fronts', {})
    if key not in c: q = b.rig.rest - b.p['waist']; J = b.rig.joints; m = np.isin(b.rig.weight.argmax(1), [J.index('pelvis'), J.index('chest')]) & (q[:, 1] > low) & (q[:, 1] < high) & (abs(q[:, 0]) < wide); c[key] = float(q[m, 2].max())
    return c[key]
SOFT = (.140, .110, .46)      # half of its width, half of its depth, its length
def _soft_bag(m):
    a, b, L = SOFT; prof = [(-L / 2, 0), (-L / 2 + .004, a * .45), (-L / 2 + .022, a * .78), (-L / 2 + .06, a * .96), (-L / 2 + .11, a), (0, a * .985), (L / 2 - .11, a), (L / 2 - .06, a * .96), (L / 2 - .022, a * .78), (L / 2 - .004, a * .45), (L / 2, 0)]
    shapes.lathe(m, [0, 0, 0], [0, 1, 0], prof, CANVAS, 34); [shapes.torus(m, [0, y, 0], [0, 1, 0], a * .995, .006, STRAP, 34, 6) for y in (-.115, .115)]
    m.v = [np.asarray(v) * V(1, 1, b / a) for v in m.v]; m.n = [(lambda n: n / np.linalg.norm(n, axis=1)[:, None])(np.asarray(n) * V(1, 1, a / b)) for n in m.n]
lib.HELD['soft-bag'] = lambda: shapes.make(_soft_bag)
def hugged(y=.23, hands=.13, lap=.048, on=24, sink=.012):
    """A soft bag that stands against the chest with both arms round it. y: its middle above the waist, for a body of 1.82 m. The hands lie on its front, one above the other."""
    S = lambda b: b.h / 1.82; mid = lambda b: V(0, y * S(b), standing_out(b, y * S(b) - SOFT[2] / 2 + .04, y * S(b) + SOFT[2] / 2 - .04) + SOFT[1] - sink); t = np.radians(on); s, c = np.sin(t), np.cos(t)
    def hug(k, p): e = 1 if k == 'L' else -1; return mid(p['b']) + V(SOFT[0] * s, (hands - y) * p['S'] + e * lap, SOFT[1] * c), unit(V(s / SOFT[0], 0, c / SOFT[1])), (-SOFT[0] * c, .02, SOFT[1] * s)
    return dict(arm='hug', hug=hug, af='c', rig='palm', prop=None), lambda g: g.carry('soft-bag', lambda i: (g.M[i][1][:, :3], g.at('waist', i) + g.M[i][1][:, :3] @ mid(g.b)))
def on_forearms(piece='sandbag', r=.131, fore=.046, sink=.010):
    """A bag that lies across both forearms, against the trunk."""
    def at(i, g):
        C, w = g.M[i][1][:, :3], g.at('waist', i); S = g.S; e = (g.at('elbowL', i) + g.at('elbowR', i)) / 2; f = unit(((g.at('wristL', i) + g.at('wristR', i)) / 2 - e) * V(0, 1, 1)); up_ = np.cross(f, X); up_ = up_ * np.sign(up_[1]); out = standing_out(g.b, .10 * S, .30 * S) + r - sink
        a, d = w + C @ V(0, 0, out), C @ V(0, 1, 0); y = (r + fore - (a - e) @ up_) / (d @ up_); return (a + d * y) * V(0, 1, 1)
    return lambda g: g.carry(piece, lambda i: (g.M[i][1][:, :3], at(i, g)))
def support(y=.98, z=None, x=.42):
    """A barre or the back of a chair at the side: one hand rests on it."""
    def g_(g): p = g.grip('R', 0); g.tube([p[0], p[1], p[2] - .55], [p[0], p[1], p[2] + .55], .02, WOOD); [g.beam([p[0], 0, p[2] + d], [p[0], p[1], p[2] + d], .04) for d in (-.5, .5)]; [g.box([p[0], .015, p[2] + d], [.34, .03, .06]) for d in (-.5, .5)]
    return g_
def wall_behind(g, names=('chest', 'pelvis'), away=0.): q = g.skin(names); z = q[:, 2].min() + .006 - away; g.box([0, 1.0, z - .03], [1.3, 2.0, .06], WALL, .01); return z

def fold(hf, ha, shin):
    """A folded leg (leg='fk', lf='w') from the thigh (hf, ha) and the way the shin points (out, up, forward): the turn of the knee, its bend, and the turn of the foot that keeps its top on the floor.
    More than 162 degrees of bend is more than the lengths of the bones allow."""
    f, a = np.radians(hf), np.radians(ha); t = V(np.sin(a), -np.cos(f) * np.cos(a), np.sin(f) * np.cos(a)); s = unit(V(*shin)); kb = np.arccos(np.clip(t @ s, -1, 1)); front = (np.cos(kb) * t - s) / np.sin(kb)
    e, x = V(0, np.sin(f), np.cos(f)), X - t * np.sin(a); f2 = np.sin(kb) * t + np.cos(kb) * front; side = np.cross(-s, f2)
    return dict(hf=hf, ha=ha, hr=float(np.degrees(np.arctan2(front @ x / np.cos(a) ** 2, front @ e))), kb=float(np.degrees(kb)), ar=float(np.degrees(np.arctan2(-side[1], -f2[1]))))
def leg_to(d, pole=(.1, 0, 1), side='', **k):
    """The angles of a leg (leg='fk' or 'mix', lf='w') whose ankle is at d (out, up, forward) in metres from the hip joint, the knee towards `pole`."""
    d = V(*d); n = min(np.linalg.norm(d), .868); d = unit(d) * n; c = (.427 ** 2 + n * n - .446 ** 2) / (2 * n); p = V(*pole); p = unit(p - d * (p @ d) / (n * n)); knee = unit(d) * c + p * np.sqrt(max(0, .427 ** 2 - c * c)); t, s = unit(knee), unit(d - knee)
    f = {q: v for q, v in fold(float(np.degrees(np.arctan2(t[2], -t[1]))), float(np.degrees(np.arcsin(np.clip(t[0], -1, 1)))), s).items() if q != 'ar'}; return {q + side: v for q, v in {**f, **k}.items()}
def arm_to(d, pole=(.4, -1, -.1), side='', tw=None, wr=None):
    """The angles of an arm (arm='fk') whose wrist is at d (out, up, forward) in metres from the shoulder, the elbow towards `pole`. tw: forearm (0 palm up, 90 thumb up, 180 palm down). wr: wrist (+ palm side, - back of the hand)."""
    d = V(*d); n = min(np.linalg.norm(d), .517); d = unit(d) * n; c = (.276 ** 2 + n * n - .244 ** 2) / (2 * n); p = V(*pole); p = unit(p - d * (p @ d) / (n * n)); elbow = unit(d) * c + p * np.sqrt(max(0, .276 ** 2 - c * c))
    u, f = unit(elbow), unit(d - elbow); e = np.arccos(np.clip(u @ f, -1, 1)); el = unit((np.cos(e) * u - f) / max(np.sin(e), 1e-3)) if e > .02 else unit(p)
    out = dict(u=tuple(u), el=tuple(el), eb=float(np.degrees(e))); out.update({k: v for k, v in (('tw', tw), ('wr', wr)) if v is not None}); return {k + side: v for k, v in out.items()}
def foam(names=('pelvis',), size=(.15, .23), i=None, dz=0., color=0x7C6FA8, base=0.):
    """A foam block or a cushion on the floor, as high as the body part that rests on it in the middle of the movement."""
    def g_(g):
        j = g.n // 2 if i is None else i; q = skin_part(g.b, names, 1).pose(g.M[j]); c = g.at('hips', j) if 'pelvis' in names else q.mean(0); m = (abs(q[:, 0] - c[0]) < size[0] / 2) & (abs(q[:, 2] - c[2] - dz) < size[1] / 2); y = q[m, 1].min() + .006 - base
        g.box([c[0], base + y / 2, c[2] + dz], [size[0], y, size[1]], color, min(.02, y / 3))
    return g_

def faults(parent):
    """The mistakes of another movement, for one that is written out in full."""
    import mistakes, lib
    return mistakes.of(next(e for e in lib.ALL if e['name'] == parent))
def bells(who, *on, quick=(), stand=None):
    """Kettlebells that swing on in line with the arm and roll around the wrist onto the forearm. who: the hands that have one. on: (start, end) of each turn, first onto the forearm, then off it again, in the time of the steps; quick as in seq()."""
    from sets.n_power import quicken
    at = lambda t: quicken([(t, 0)], 1, quick)[0][0][0]; ease = lambda a, b, t: (lambda u: u * u * (3 - 2 * u))(float(np.clip((t - a) / (b - a), 0, 1))); on = [(at(a), at(b)) for a, b in on]
    turn = lambda t: sum((1 if j % 2 == 0 else -1) * ease(*p, t) for j, p in enumerate(on)); return dict(between=True, quick=quick, gear=lambda g: [g.kettle(k, turn, stand, len(who) > 1) for k in who])
def on_back(name='plate', d=(0, .235, -.142), rise=.05):
    """A plate that lies on the upper back, its axis across the back; d: from the waist, in the axes of the chest.
    The shoulder blades push it up by `rise` when both elbows are as far behind the back as they go."""
    def g_(g):
        def at(i):
            C = g.M[i][1][:, :3]; back = np.mean([-(C.T @ (g.at('elbow' + k, i) - g.at('shoulder' + k, i)))[2] for k in 'LR']) / (.28 * g.S)
            return C, g.at('waist', i) + C @ ((V(*d) - V(0, 0, rise * float(np.clip(back, 0, 1)))) * g.S)
        g.carry('gym-held-' + name, at)
    return g_
def under(g, h=.48, wide=.64, share=.68, z=None):
    """An exercise ball, pressed a little flat, under the shoulder blades of somebody who lies on it."""
    z = share * g.at('shoulderR')[2] + (1 - share) * g.at('waist')[2] if z is None else z; g.fix(2, wide, wide, BLUE, V(0, 0, z), V(0, h, z))
def belt_plate(g):
    """A plate that hangs from a belt, in front of the thighs."""
    b = lambda i: g.at('hips', i) + g.M[i][0][:, :3] @ V(0, .02, .13); r = lambda s: (lambda i: g.at('hips', i) + g.M[i][0][:, :3] @ V(s * .125, .03, .135)); d = lambda i: b(i) + V(0, -.42, .11)
    for s in (-1, 1): g.move(0, .014, .014, STEEL, r(s), d)
    g.move(0, .34, .34, RUBBER, lambda i: d(i) + V(0, -.12, -.02), lambda i: d(i) + V(0, -.12, .025))
def thigh_plate(f=.42, wide=.38):
    """A plate that lies on the skin of both thighs and goes with them."""
    def g_(g):
        from flow import skin_part
        o = lambda i, up=0: (g.limb('L', f, up, i, 'thigh') + g.limb('R', f, up, i, 'thigh')) / 2; n = lambda i: unit(o(i, .1) - o(i)); q = skin_part(g.b, ('thighL', 'thighR'), 2).pose(g.M[0]) - o(0); h = q @ n(0)
        high = h[np.linalg.norm(q - h[:, None] * n(0), axis=1) < wide / 2].max() - .004; c = lambda i: o(i) + n(i) * high
        g.move(0, wide, wide, RUBBER, c, lambda i: c(i) + n(i) * .045); g.move(0, .09, .09, STEEL, c, lambda i: c(i) + n(i) * .049)
    return g_
def rings(top=2.55, wide=.62):
    """Gymnastic rings that hang from a frame. The straps pass outside the arms."""
    def g_(g):
        z = (g.grip('L', 0) + g.grip('R', 0))[2] / 2; y = top * g.S; [(g.beam([s * wide, 0, z], [s * wide, y + .05, z], .07), g.box([s * wide, .025, z], [.08, .05, 1.0])) for s in (-1, 1)]; g.beam([-wide - .03, y + .03, z], [wide + .03, y + .03, z], .07)
        for s, k in SIDES:
            up_ = unit(V(s * .30, 1, 0)); g.carry('gym-ring', lambda i, k=k, u=up_: ((lambda x: np.stack([x, u, np.cross(x, u)], 1))(unit(g.across(k, i) - u * (g.across(k, i) @ u))), g.grip(k, i)))
            t = lambda i, k=k, u=up_: g.grip(k, i) + u * .222; g.move(1, .026, .006, STRAP, lambda i, t=t: V(*(t(0) * V(1, 0, 1))) + V(0, y, 0), t)
    return g_
