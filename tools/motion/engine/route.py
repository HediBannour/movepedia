"""Steps along a way over the floor. The body stays in the middle of the picture; marks, cones and ladders pass under it.

    route(name, muscles, seconds, way, steps, …)

way    points (t, x, z, heading) of one loop, joined by straight lines and rounded over `soften` of the loop. Metres; +z is where the person looks at heading 0, +x is their left (side R),
       a positive heading turns to +x. The last point may lie further on than the first: the floor then repeats for ever.
steps  how many steps the loop has (an even number), evenly spread, the first at t=0 with the foot `first`. Or a list of (t, 'L'|'R', x, z[, toes out]) for ladders and squares: where each foot comes down.
Feet land where they carry: under the body when the speed is steady, on the outside of a turn, ahead when it slows down. The trunk leans the same way.
"""
import numpy as np
from body import V
from flow import SIDED
from lib import ex

GRAVITY, HIGH, FINE = 9.81, .95, 720
LEG, SLACK = .860, .05      # how far an ankle gets from its hip in a run (metres, for 1.82 m), and what a leg keeps of it before a foot is taken along
MARK, SPOT, LINE = 0xC9D2DA, 0xE07B39, 0xD9A441
soft = lambda t: t * t * (3 - 2 * t)
mix = lambda a, b, t: a + (b - a) * t
def far(out, ahead, y, heel, hips, leg=LEG):
    """From under a hip to the ankle of a foot: (outwards, forwards), and how far that may be. y: height of the foot. A heel that is up (degrees) brings the ankle up and forwards. hips: how high they are."""
    a = np.radians(max(0., heel)); high = hips - y - .085 * np.cos(a) - .163 * np.sin(a); return np.array([out - .092, ahead + .112 - .163 * np.cos(a) + .085 * np.sin(a)]), float(np.sqrt(max(.01, leg ** 2 - high ** 2)))
def heel_up(out, ahead, y, heel, hips, most=50.):
    """A foot that stays behind comes up on its toes before it pulls the hips down: the least lift of the heel with which the leg is long enough."""
    short = lambda h: (lambda d, m: np.hypot(*d) - m)(*far(out, ahead, y, h, hips, .860))
    if heel < 0 or heel >= most or short(heel) <= 0: return heel
    lo, hi = heel, most
    for _ in range(12): h = (lo + hi) / 2; lo, hi = (h, hi) if short(h) > 0 else (lo, h)
    return hi
def ways(h):
    """Forward and towards side R, on the floor (x, z), for a heading in degrees."""
    a = np.radians(h); return np.array([np.sin(a), np.cos(a)]), np.array([np.cos(a), -np.sin(a)])

class Way:
    def __init__(self, points, sec, soften=.10):
        p = np.array([(*q, 0.)[:4] for q in points], float); self.far = p[-1, 1:] - p[0, 1:]; grid = np.arange(-FINE, 2 * FINE + 1) / FINE; lap = np.floor(grid); g = grid - lap
        raw = np.stack([np.interp(g, p[:, 0], p[:, j + 1]) + lap * self.far[j] for j in range(3)], 1); w = max(1, int(soften * FINE)); k = np.hanning(2 * w + 3)[1:-1]; k = k / k.sum()
        q = np.stack([np.convolve(np.pad(raw[:, j], w, 'edge'), k, 'valid') for j in range(3)], 1); v = np.gradient(q, sec / FINE, axis=0); a = np.gradient(v, sec / FINE, axis=0); self.q, self.v, self.a = (x[FINE:2 * FINE] for x in (q, v, a))
    def _at(self, table, t): x = (t - np.floor(t)) * FINE; j = min(int(x), FINE - 1); return mix(table[j % FINE], table[(j + 1) % FINE], x - j)
    def at(self, t):
        lap = np.floor(t); x = (t - lap) * FINE; j = min(int(x), FINE - 1); a, b = self.q[j], self.q[j + 1] if j + 1 < FINE else self.q[0] + self.far; return mix(a, b, x - j) + lap * self.far
    def speed(self, t): return self._at(self.v, t)
    def push(self, t): return self._at(self.a, t)

def route(name, m, sec, points, steps, first='L', soften=.10, duty=.36, wide=.085, lift=.20, kick=.10, low=.030, bounce=.016, lean=4, tilt=1., reach=.40, arms=34, eb=92, amid=8, hold=0., twist=7, off=None, land=None, long={}, place=None, also=None, things=None,
          marks=True, per=6, base=None, spot=(0, 0), lifts={}, crouch=.030, spread=.10, around=0., bows={}, swing=None, hop=0., back=0., dip=0., carry=None, **kw):
    """tilt: how much the trunk leans with a change of speed (1: as a pendulum would). reach: the furthest a foot lands from the middle because of it. hold: 1 for arms that stay up in front (side steps).
    long: {step: duty} for steps that stay on the floor longer. lifts: {step: height} for feet that come down from higher. Side steps are lower (crouch) and wider (spread).
    around: a foot in the air passes this much further out. bows: {step it lands on: how much further forward it passes}, for legs that cross. swing(p, s): a leg in the air by its angles (up, hf, kb, …) while it goes from 0 to 1. hop: how high the body flies while no foot is down, or {step it lands on: height}. back: a long step in a walk ends further behind the body than it began in front of it, by twice this many metres. dip: how much deeper the hips go where the way turns or stops. carry: in a run, a foot comes down and leaves where the leg can reach it, and in the air it is never further away than that (False: as written). land, off: the pitch of a foot as it comes down and as it leaves, off also as {step: pitch}. place(j, s): extra (to the outside, forward) for a step. also(t, k): changes to the pose k. things(g, at): what lies on the floor; at(i, x, z) gives its place."""
    way = Way(points, sec, soften); n = steps if isinstance(steps, int) else len(steps); falls = {'L': [], 'R': []}; other = {'L': 'R', 'R': 'L'}
    if isinstance(steps, int):
        s = first
        for j in range(n):
            t = j / n; x, z, h = way.at(t); f, r = ways(h); a = -HIGH / GRAVITY * way.push(t)[:2] * .8; d = np.linalg.norm(a); a = a * min(1, reach / max(d, 1e-6)); e = place(j, s) if place else (0, 0); v = way.speed(t)[:2]; w_ = wide + spread * min(1, abs(v @ r) / 1.5); c = np.array([x, z]) + a + r * (w_ + e[0]) * (1 if s == 'R' else -1) + f * e[1]
            q = long.get(j, duty) / n; c = c - f * back * float(np.clip((v @ f) * 2 * q * sec / .95, 0, 1)); falls[s].append((t - q, t + q, c, h, j)); s = other[s]
    else:
        for j, (t, s, x, z, *o) in enumerate(steps): q = long.get(j, duty) / n; falls[s].append((t - q, t + q, np.array([x, z], float), way.at(t)[2] + (o[0] if o else 0) * (1 if s == 'R' else -1), j))
    turns = way.far; carry = duty < .5 if carry is None else carry; mids = [(q[0] + q[1]) / 2 for s in 'LR' for q in falls[s]]
    if isinstance(steps, int) and not place:      # a foot comes down beside the other one, not where it stands
        F = sorted((q for s in 'LR' for q in falls[s]), key=lambda q: q[4]); side = [first if j % 2 == 0 else other[first] for j in range(n)]
        for _ in range(12):
            for j in range(n):
                i, lap = (j + 1) % n, (j + 1) // n; f, r = ways((F[j][3] + F[i][3] + lap * turns[2]) / 2); r = r * (1 if side[i] == 'R' else -1); d = F[i][2] + lap * turns[:2] - F[j][2]; more = .15 * (1 - soft(min(1, abs(d @ f) / .45))) - d @ r
                if more > 0: F[i][2][:] += r * more / 2; F[j][2][:] -= r * more / 2
    leave = lambda j: off.get(j) if isinstance(off, dict) else off
    def foot(s, t):
        """Where a foot is at the moment t: place on the floor, height, pitch, heading; and how far its step has gone."""
        F = [(a + lap, b + lap, c + lap * turns[:2], h + lap * turns[2], j) for lap in (-1, 0, 1, 2) for a, b, c, h, j in falls[s]]; on = next((q for q in F if q[0] <= t <= q[1]), None)
        def ends(q):
            """The pitch of a foot as it comes down and as it leaves, by the speed of the body at these moments."""
            f, g = (float(np.clip(way.speed(e)[:2] @ ways(q[3])[0] / 2.4, -1, 1)) for e in q[:2]); return (6 - 8 * f if f > 0 else 6 - 20 * f) if land is None else land, (14 + 34 * g if g > 0 else 14 + 5 * g) if leave(q[4]) is None else leave(q[4])
        if on:      # it rolls down in the first .2 s at most, and up over the toes in the last .45 s
            a, b = ends(on); down = on[1] - on[0]; p = (t - on[0]) / down; x, y = min(.24, .20 / sec / down), max(.52, 1 - .45 / sec / down); return on[2], 0., a * (1 - soft(p / x)) if p < x else b * soft(max(0, (p - y) / (1 - y))), on[3], p, 0.
        a = max((q for q in F if q[1] < t), key=lambda q: q[1]); b = min((q for q in F if q[0] > t), key=lambda q: q[0]); p = (t - a[1]) / (b[0] - a[1]); far = np.linalg.norm(b[2] - a[2]); up = lifts.get(b[4], min(lift, .05 + .30 * far)); k = kick * float(np.clip(way.speed(t)[:2] @ ways(way.at(t)[2])[0] / 2.4, 0, 1))
        c = mix(a[2], b[2], soft(p)) + ways(way.at(t)[2])[0] * np.sin(np.pi * p) * (bows.get(b[4], 0) - k * (1 - p)); return c, up * np.sin(np.pi * p ** .88) ** 1.4, mix(ends(a)[1], ends(b)[0], soft(p)) + 60 * k * np.sin(np.pi * p) ** 2, mix(a[3], b[3], soft(p)), None, p
    def flights():
        """When no foot is on the floor: from, to, the step that ends it."""
        spans = sorted((a, b, j) for q in falls.values() for a, b, _, _, j in q); out = []
        for a, b, j in spans: before = max(q[1] + lap for q in spans for lap in (-1, 0) if (q[1] + lap, q[2]) != (b, j) and q[0] + lap < a); out += [(before, a, j)] * bool(a - before > .012)
        return out
    air = flights()
    def free_long(s, t): F = sorted((a + lap, b + lap) for lap in (-1, 0, 1) for a, b, *_ in falls[s]); a = max(q[1] for q in F if q[1] < t); b = min(q[0] for q in F if q[0] > t); return b - a > .9 * max(q2[0] - q1[1] for q1, q2 in zip(F, F[1:]))
    ahead_ = lambda t: float((foot('L', t)[0] - foot('R', t)[0]) @ ways(way.at(t)[2])[0]); apart = max(.5, max(abs(ahead_(j / 48)) for j in range(48)))      # how far one foot gets in front of the other
    def pose(t):
        x, z, h = way.at(t); f, r = ways(h); v, a = way.speed(t)[:2], way.push(t)[:2]; k = dict(turn=h); vf = float(np.clip(v @ f / 2.4, -1, 1)); aside = float(min(1, abs(v @ r) / 1.3)); up_ = max(hold, aside)
        for s, sd in (('R', 1), ('L', -1)):
            c, y, fp, fh, p, free = foot(s, t); c = c + r * sd * around * (np.sin(np.pi * free) if free else 0); d = c - (x, z); k.update({'fw' + s: sd * float(d @ r) / 1.82, 'fz' + s: float(d @ f), 'fy' + s: float(y), 'fp' + s: float(fp), 'fo' + s: 5 + sd * float(fh - h)})
            if swing and free and free_long(s, t): k.update({q + s: v for q, v in swing(free, s).items()})
        lead = np.sin(np.pi / 2 * np.clip((k['fzL'] - k['fzR']) / apart, -1, 1)); g = lambda q: float(np.degrees(np.arctan(np.clip(q / GRAVITY, -.9, .9))))      # the foot of side L is in front: the arm of side R swings forward
        near = float(np.min(np.abs((t - np.array(mids) + .5) % 1 - .5))) * n; run = np.cos(np.pi * min(1, near / .5))
        k.update(drop=low + crouch * aside + bounce * run + dip * min(1, np.linalg.norm(a) * .8 * HIGH / GRAVITY / .4) ** 2, lean=lean * (1 if vf >= 0 else 1.4) + 5 * vf + tilt * .8 * g(a @ f), pside=-tilt * .8 * g(a @ r), side=tilt * .35 * g(a @ r), twist=twist * lead * -1, pturn=.6 * twist * lead)
        for s, w in (('R', lead), ('L', -lead)):
            to = mix(amid + arms * w * max(abs(vf), .35), 34, up_); k['u' + s] = (mix(.20, .34, up_), -1, float(np.tan(np.radians(to)))); k['eb' + s] = eb + 12 * w * (1 - up_)
        k['nod'] = -.5 * max(0, k['lean'] - 8)
        for a, b, j in air:
            q = next((u for lap in (-1, 0, 1) for u in [(t - lap - a) / (b - a)] if 0 < u < 1), None); high = hop.get(j, 0.) if isinstance(hop, dict) else hop
            if q is not None and high: up = 4 * high * q * (1 - q); k['drop'] -= up / 1.82; k['fyL'] += up; k['fyR'] += up
        if 'el' not in (base or {}): k['el'] = (mix(.20, .05, up_), 0, -1)      # hands that stay in front do not go through one another
        if also: k = also(t, k) or k
        for s in 'LR' if carry else '':
            if foot(s, t)[5]: d, m = legs(k, s); e = np.linalg.norm(d); more = d * (min(1, (m + SLACK * np.tanh((e - m) / SLACK)) / e) - 1) if e > m else (0, 0); k['fw' + s] += more[0] / 1.82; k['fz' + s] += more[1]
        return k
    def legs(k, s):
        """From under the hip of side s to its ankle, and how far that may be before the foot is taken along."""
        d, m = far(1.82 * k['fw' + s], k['fz' + s], k['fy' + s], k['fp' + s], .955 - 1.82 * k['drop']); return d, m - SLACK
    def carried(q, s):
        """The same step, from the moment when the leg can reach its place until it no longer can. A step that may lie anywhere is moved a little first."""
        a, b, c, h, j = q; sd = 1 if s == 'R' else -1; m = (a + b) / 2; E = []
        for t in (a + 1e-6, b - 1e-6): k = pose(t); d, far = legs(k, s); E.append((far, d[1] - k['fz' + s]))
        def over(t, e): x, z, y = way.at(t); f, r = ways(y); d = c - (x, z); return np.hypot(sd * float(d @ r) - .092, float(d @ f) + e[1]) - e[0]
        for _ in range(400):
            A, B = over(a, E[0]), over(b, E[1])
            if A <= 0 and B <= 0 or b - a < .10 / sec: break
            if isinstance(steps, int) and min(A, B) < -.01: d = way.at(a if A > B else b)[:2] - c; c = c + .005 * d / np.linalg.norm(d)
            else: a, b = min(m, a + (A > 0) * .004 / sec), max(m, b - (B > 0) * .004 / sec)
        return a, b, c, h, j
    if carry: falls = {s: [carried(q, s) for q in falls[s]] for s in 'LR'}; air = flights()
    m_ = n * per; keys = [pose(j / m_) for j in range(m_)]
    def gear(g):
        at = lambda i, x, z: g.S * (np.array([x, z]) - way.at(i / (g.n - 1))[:2]) + np.array(spot) * g.S
        if marks: grid(g, at, way.far[:2] if np.linalg.norm(way.far[:2]) > .1 else None)
        if things: things(g, at)
    ex(name, m, keys, sec, None, {'el': (.20, 0, -1), 'tw': 80, 'kn': (.12, .12, 1), **(base or {})}, **{**dict(flow=True, root='high', fast=95, give=.985 if duty < .5 else .9985, rig='palm', camera=(.55, .20, 1), gear=gear), **kw})

def shown(q, far=1.55, edge=.35): return float(np.clip((far - max(abs(q[0]), abs(q[1]))) / edge, 0, 1))
def grid(g, at, far=None, gap=.62, size=4, long=.17):
    """Short lines on the floor that pass by. The same few lines come back on the other side."""
    if far is not None: gap = float(np.linalg.norm(far)) / max(1, round(float(np.linalg.norm(far)) / gap))
    for a in range(size):
        for b in range(size):
            def place(i, a=a, b=b): w = size * gap * g.S; q = at(i, a * gap, b * gap); return (q + w / 2) % w - w / 2
            def end(sd, p=place): return lambda i: (lambda q: V(q[0] + sd * long / 2 * shown(q, size * gap / 2, .3), .003, q[1]))(p(i))
            g.move(1, .016, .003, MARK, end(-1), end(1))
def cones(where, far=9., h=.22, repeat=None, color=SPOT):
    """Cones at the places (x, z). repeat: (first, last, dx, dz) for a floor that comes back."""
    def t(g, at):
        for lap in range(repeat[0], repeat[1] + 1) if repeat else (0,):
            for x, z in where:
                if repeat: x, z = x + lap * repeat[2], z + lap * repeat[3]
                for w, a, b in ((.21, 0, .018), (.13, .018, .45 * h), (.085, .45 * h, .75 * h), (.05, .75 * h, h)): g.move(0, w, w, color, lambda i, x=x, z=z, a=a: (lambda q: V(q[0], a * shown(q, far), q[1]))(at(i, x, z)), lambda i, x=x, z=z, b=b: (lambda q: V(q[0], b * shown(q, far), q[1]))(at(i, x, z)))
    return t
def lines(where, wide=.05, color=LINE):
    """Lines on the floor from (x, z) to (x, z)."""
    return lambda g, at: [g.move(1, wide, .004, color, lambda i, a=a: (lambda q: V(q[0], .003, q[1]))(at(i, *a)), lambda i, b=b: (lambda q: V(q[0], .003, q[1]))(at(i, *b))) for a, b in where]
def ladder(gap=.42, wide=.44, first=-4, last=5, along='z', color=LINE, far=1.9):
    """An agility ladder that lies along z (or x): it repeats every `gap`."""
    def t(g, at):
        ax = (lambda s, q: (s, q)) if along == 'z' else (lambda s, q: (q, s)); k = 1 if along == 'z' else 0
        for j in range(first, last + 1):
            def end(sd, j=j): return lambda i: (lambda q: (lambda w: V(q[0] + (sd * wide / 2 * g.S * w if k else 0), .006, q[1] + (0 if k else sd * wide / 2 * g.S * w)))(float(np.clip((far - abs(q[k])) / .3, 0, 1))))(at(i, *ax(0, j * gap)))
            g.move(1, .035, .006, color, end(-1), end(1))
        for sd in (-1, 1):
            def rail(e, sd=sd): return lambda i: (lambda q: V(q[0], .005, e * far) if k else V(e * far, .005, q[1]))(at(i, *ax(sd * wide / 2, 0)))
            g.move(1, .025, .005, color, rail(-1), rail(1))
    return t
def stances(rows):
    """steps and long for route(), from (down, up, side, x, z[, toes out]): when each foot comes down and leaves, in shares of the loop."""
    n = len(rows); return dict(steps=[((a + b) / 2, s, x, z, *o) for a, b, s, x, z, *o in rows], long={j: (r[1] - r[0]) / 2 * n for j, r in enumerate(rows)})
def both_(*fs): return lambda g, at: [f(g, at) for f in fs]
