"""Exercises as key poses. Each key names a few angles and places; everything between is solved per frame.

Directions are (out, up, forward) and are mirrored for the other side. Lengths are for a 1.82 m body and scale with height.
A name with L or R at the end sets one side only. L is negative x, the right hand of the body.

Trunk   lean, bend (chest on pelvis), side, twist, pside, pturn, turn, nod, look, tilt (head to the side)
Root    bal: height from `drop` (share of height below standing), weight over the feet
        fix: hips at `hip`      pin: a named point stays at `pin`      rest: the lowest skin of `on` lies at `floor`
        sit: the skin lies against the pads of a machine. sit=[(names of the skin, f(sw, p) -> point on the pad, way out of it)], or a point of the body
             that is held at a value: (name, f -> point, direction). still=True keeps the hips of the first pose; glide=True takes their way along the floor from `hip`
Legs    plant: fw half width (share of height), fo toes out, fz forward, fy up, fp heel up (+) or toes up (-), kn knee direction
        follow: ankle at ft (out, up, forward) from the hips, knee towards kn, the foot in line with the shin
        on: the foot is on a machine. step(k, sw, p) gives the middle of the sole, the way out of the plate, and where the toes point
        fk: hf hip bend, ha out, hr knee outwards, kb knee bend, ap toes down, ar toes out
        give=.985: how straight a leg may get, as a share of its length, with root bal, balx or high (.9985): a runner's knee never locks
        mix: like plant, but where up is 1 the leg is in the air as fk says: kicks, steps, balances
Arms    fk: u upper arm, el where the point of the elbow looks, eb elbow bend, tw forearm (0 palm up, 90 thumb up, 180 palm down), wr wrist
        ik: h place of the fist from the shoulder, th thumb end, el. round=r: the palms lie on a ball of that radius between the two hands,
            and the hands go on from the forearms, or point where fingers=(out, up, forward) of the chest says
            hand: what h starts from: sh the shoulder, w the room, hip the middle of the hips, lap the fold between belly and thighs (out, up, from the skin to the middle of the weight)
            shaft=('L', d): both hands on one handle: the other one sits d behind the hand L, whose thumb points to the far end
        bar: bar (up, forward), gw half grip (share of height), th, el
             hook=1 (barf front, sh): a bar on the front of the shoulders, the elbow stands in front of it and the hand lies back under it
        hang: straight arms down to a bar close to the legs, never inside them, and at most .20 behind a point bz forward of the shoulder. free=True: right under that point
        mix: like ik, but where fl is 1 the hand is at the place hw in the room (with palm=True lying flat on the floor, or on what looks where
             onto turns the floor: ONTO_FRONT a wall in front with the fingers up, ONTO_BACK one behind with the fingers down, ONTO_SIDE one on the side of L)
        on: the hand is on a machine. hold(k, sw, p) gives the place of the fist and the direction of the thumb, in metres of the room,
            and, if it likes, the whole turn of the hand (see laid)
        hug: the open hands lie on a load that goes with the trunk. hug(k, p) gives a spot on it from the waist in metres, the way out of it there, and where the
            fingers point, all as (out, up, forward) in the axes of the chest. See hugged() in extra.py
        head: hd: the palm lies on the side of the head at that place (out, up, forward) from the joint of the neck, the fingers point back.
            crown=(way out, where the fingers point), in the axes of the head: the open hand lies flat on that side of the skull (hd is still needed)
        rail: how far a bar on rails moves forward for every metre up
        above: height under which free arms and legs never go (they are turned up as little as needed)
        fores: 'L', 'R' or 'LR', with arm='fk': these forearms lie on the floor, whatever the height of the shoulders. u, el and eb still say which way the elbow
            and the hand go along the floor; tw is measured from the ceiling (0 palm up, 180 palm down); fe: how far a forearm is lifted (a crawl)
        elbs: the same for the elbow alone: the forearm is in the air as el and eb say, a hand that props up the back
        flat: open hand on the floor at h (out, up, forward), hy fingers inwards
        Beware of hw and h: the first number goes outwards from the middle of the body on both sides, never "to the left".

More options of ex(), besides root, leg, legL, arm, armR and so on
Hold    at: the point that root='pin' keeps in place: feet, balls, tips, knees, hands, elbows, shoulders, back, ballL, wristR, or f(flow, w, M, pose)
        axes: along which axes it is kept, (1, 1, 1)     zpin: another point that is kept forward or back     on: what lies on the floor when root='rest'
        lays: with root='pin', names of the skin that must lie on the floor: the body tips to its side round the point that is kept (side planks)
        tube: with root='sit', what the skin lies on is round: its radius
        dips: with root='sit', 'L' or 'R': the trunk leans, or tips to its side, until the elbow of this arm is on the floor (a leg on a roller)
        stand: the feet that carry the balance, 'L', 'R' or 'LR'     load: weight in the hands, as a share of the body's
        raised: f(S), in metres: the whole body stands on something of that height. S is the size of the body, 1 for 1.82 m
        timed: a ball that flies between two moments of the film: its mistakes have as many pictures as the good form
        real: names of keys that are written in metres of the room, whatever the size of the body
        own: f(S), values of the base that depend on the size of the body: own=lambda S: dict(lean=80 + 40 * (1 - S))
        grasp: {'L': (from, to), 'R': (from, to)}: flat hands that take hold of something between these moments, from 0 to 1; (from, to, .5): fingers that only bend
        ghost=True: the thing in the hands is only there for the solver: the machine has its own handle
        sky=.9: how far above the body the picture may go, in metres, for a ball that flies up (.3)
        rests=True: the thing in the hands lies on the body, as h says: nothing moves it out
        exact=True: the way of the hands is written so well that no arm is led round the trunk: a load that circles the head
        fit={0: ('hands', .225)}: the hips of key 0 go down until that point is at that height, in metres of the room: a load that starts on the floor. The height
             of the hands is known for the usual loads: put the name of the exercise in FROM_FLOOR (lib.py) and write no fit
Way     flow=True: through all keys without a stop, at the moments of `times`     stepping, box, lift: how a foot travels
        apart=True: when both feet travel between two keys, L goes first on the way out and R on the way back: the body never hangs in the air
        poise=.02: the hips lean and swing so that the body never falls: whatever carries it has to push it where it goes. How far beside its feet it may be held up, in
             metres. For kicks, steps and balances whose hips are written by hand (root high or fix); put the name of the exercise in POISED (lib.py). The mistakes
             keep the way of the good form     floors=(0, .36): the heights that carry it, for a box or a step (0)
        least=.0775: with ik, no hand goes lower than this, in metres that do not grow with the body: what it holds lies on the floor and does not go into it
        turns='R': this foot turns on its ball when fo changes, and the hips go along while the other leg is in the air. fz and fw are its place when it points as in the first key
        travel=(dx, dz): hips, feet and hands are given where they are in the room, and the view goes along that far in one loop
        hinge=.3: a lift from the floor: the legs straighten first and the trunk follows, this share of the way later; on the way down the trunk goes first
        wind={key: angle}: goes a whole turn further with every loop: spokes of a wheel, arms that circle     spin: f(t), degrees on top of `turn`
Room    gear(g): draws the equipment with the words of gear.py; things.py has skis, skates, boards and helmets; route.py writes runs with changes of direction

Always there, nothing to write
        An ankle under load bends 55 degrees, one in the air 40: further, the heel leaves the floor or the toes give way (supple).
        A foot in the air that would go through the floor is lifted over it, unless the body stands on that leg (free, stood).
        With ik, a wrist that would bend more than 40 degrees turns the elbow about the line from the shoulder to the hand, up to 90 degrees (ease), and
        the elbow ends where el did not ask for it: give a thumb (th) that goes with the forearm. stiff=True turns this off.
        The shoulder helps before the arm is quite straight, so that the elbow does not snap (shift, girdle).
        A hand that lies on the floor or on a wall gets there, whatever the size of the body (landed). It leaves the floor without going through it, and goes round
        the shoulder between the floor and a place above the head (arcs, wider).
        With mix, a key where the hand is on the floor needs no h or th, and one where it is in the air no hw or hy: they are those of the keys next to it (carried).
        Legs do not do this: with leg='mix', give a key the hf, ha, kb or fz of the next one that uses it.
        The hips go down a little before a long step needs it, and come up a little after it (sinking).
        A forearm that turns further than half round goes on turning the same way (untwist).
        Elbows, knees and wrists never turn over at once, an arm goes round the trunk, the head and the legs, and where it cannot its hand makes way (tidy, steady,
        round_the_body, crossed). Two free hands that meet only touch (apart), hands that hold one thing stay together (joined_hands).
        An elbow asked to look along its own arm has no side to look to: the hand is right, the elbow is a guess. Give el across the arm.
"""
import math
import numpy as np
from body import V, X, Y, Z, unit, pitch, yaw, roll, rot, ease, around, two_bone, turn, cross, length

SIDES = ((-1, 'L'), (1, 'R')); EYE = np.eye(3)
SIDED = dict(u=(.14, -1, .03), el=(.3, 0, -1), eb=9, tw=85, wr=0, h=(0, -.6, .1), th=(-1, 0, 0), hy=0, sh=(0, 0, 0),
             fw=.072, fo=9, fz=0, fy=0, fp=0, kn=(.12, 0, 1), up=0, hf=0, ha=2, hr=0, kb=5, ap=0, ar=0, ft=(.12, -.8, 0), hw=(.19, 0, .3), fl=0, fe=0, sw=0)
ONE = dict(lean=0, bend=0, side=0, twist=0, pside=0, pturn=0, turn=0, nod=0, look=0, tilt=0, drop=.004, hip=(0, 0, 0), bar=(0, 0), gw=.14, bz=.0, pin=(0, 0, 0), floor=0, hook=0)
AIM = {'u', 'el', 'th', 'kn'}; FOOT = {'fz', 'fw', 'fy', 'fp', 'fo', 'kn'}; TIGHT = FOOT | {'hw', 'up', 'fl'}
TALL = .19292       # from the middle to the shoulder of the 1.82 m body
ELBOW, WRIST = .052, .035      # height of the joints of a forearm that lies on the floor
ONTO_FRONT, ONTO_BACK, ONTO_SIDE, ONTO_SIDE_BACK = pitch(-90), pitch(90), np.array([[0, 1, 0], [0, 0, 1], [1, 0, 0.]]), np.array([[0, 1, 0], [1, 0, 0], [0, 0, -1.]])      # the last: fingers back along the wall, thumb up
FLIP = ('side', 'twist', 'pside', 'pturn', 'turn', 'look', 'tilt')
# Where the middle of each part is, and its share of the weight, after de Leva 1996: (joint, from, to, how far on the way, share)
WEIGHT = [('head', 'neck', 'top', .6, .069), ('chest', 'waist', 'neck', .55, .27), ('pelvis', 'hips', 'waist', .4, .165)] + [x for k in 'LR' for x in (('thigh' + k, 'hip' + k, 'knee' + k, .41, .142), ('shin' + k, 'knee' + k, 'ankle' + k, .44, .043),
          ('foot' + k, 'ankle' + k, 'ankle' + k, 0, .014), ('upper' + k, 'shoulder' + k, 'elbow' + k, .55, .027), ('fore0' + k, 'elbow' + k, 'wrist' + k, .6, .022))]

TOUCH = .016      # skin this close to the floor carries

def outline(q):
    """The corners of some points of the floor, going round, or None without any."""
    if len(q) < 3: return None
    q = q[np.lexsort((q[:, 1], q[:, 0]))]
    def half(points):
        out = []
        for p in points:
            while len(out) > 1 and (out[-1][0] - out[-2][0]) * (p[1] - out[-2][1]) - (out[-1][1] - out[-2][1]) * (p[0] - out[-2][0]) <= 0: out.pop()
            out.append(p)
        return out[:-1]
    return np.array(half(q) + half(q[::-1]))

def near(p, edge, slack):
    """The place closest to p that is no farther than `slack` from an outline."""
    a, v = edge, np.roll(edge, -1, 0) - edge; r = p - a
    if len(edge) > 2 and (v[:, 0] * r[:, 1] - v[:, 1] * r[:, 0]).min() >= 0: return p
    q = a + v * (np.sum(r * v, 1) / np.maximum(np.sum(v * v, 1), 1e-9)).clip(0, 1)[:, None]; far = np.linalg.norm(p - q, axis=1); i = far.argmin()
    return p if far[i] <= slack else q[i] + (p - q[i]) / far[i] * slack

def falling(v, fall, size):
    """The line of that size that goes the way of v along the floor and ends `fall` higher."""
    v, fall = v * V(1, 0, 1), float(np.clip(fall, -.999 * size, .999 * size)); return V(0, fall, 0) + v / max(np.linalg.norm(v), 1e-6) * np.sqrt(size ** 2 - fall ** 2)

def spread(key):
    """Both sides by name."""
    out = {}
    for n, v in key.items():
        if n in SIDED: out[n + 'L'] = out[n + 'R'] = v
    out.update({n: v for n, v in key.items() if n not in SIDED}); return out

def mirror(key):
    key = spread(key); out = {}
    for n, v in key.items():
        if n[-1] in 'LR' and n[:-1] in SIDED: out[n[:-1] + ('R' if n[-1] == 'L' else 'L')] = v
        elif n in FLIP: out[n] = -v
        elif n in ('hip', 'pin') and v is not None: out[n] = (-v[0], v[1], v[2])
        else: out[n] = v
    return out

def slerp(a, b, t):
    a, b = unit(np.asarray(a, float)), unit(np.asarray(b, float)); c = np.clip(a @ b, -1, 1); w = np.arccos(c)
    if w < 1e-4: return a
    if w > np.pi - .02: b = unit(b + V(.03, .02, .05)); w = np.arccos(np.clip(a @ b, -1, 1))
    return (np.sin((1 - t) * w) * a + np.sin(t * w) * b) / np.sin(w)

REP = (.05, .42, .49, .94)           # leave the start, reach the end, leave it, back
LOWER = (.05, .50, .55, .92)         # for lifts that begin with the way down

def curve(c, h, s, tight=False, first=None, last=None):
    """Between the middle two of four values that are h[0], h[1] and h[2] apart in time, without a jump of the speed at any of them.
    tight: never past a value, so that what stays in one place really stays. first, last: speeds that are already known."""
    d = [(c[i + 1] - c[i]) / h[i] for i in range(3)]
    def speed(u, v, a, b):
        w = (u * b + v * a) / (a + b); m = (np.abs(u) * a + np.abs(v) * b) / max(a, b)      # m: a quick change next to a long rest does not swing far past its end
        return np.where(u * v > 0, np.sign(w) * np.minimum(np.abs(w), 3 * np.minimum(np.abs(u), np.abs(v))), 0.) if tight else np.clip(w, -m, m)
    a = speed(d[0], d[1], h[0], h[1]) if first is None else first; b = speed(d[1], d[2], h[1], h[2]) if last is None else last
    return c[1] + (c[2] - c[1]) * s * s * (3 - 2 * s) + h[1] * s * (1 - s) * (a * (1 - s) - b * s)

def belt(full, H):
    """When the floor goes by, as in walking on the spot: the speed of every foot that stands on it from one key to the next. Otherwise nothing."""
    m = len(full); go = {}
    for sd, k in SIDES:
        for j in range(m):
            a, b = full[j], full[(j + 1) % m]
            if all(f['fy' + k] < .012 and f['up' + k] < .02 for f in (a, b)): go[k, j] = np.array([b['fz' + k] - a['fz' + k], sd * 1.82 * (b['fw' + k] - a['fw' + k])]) / H[j]
    mean = np.mean([*go.values()], axis=0) if len(go) > 1 else np.zeros(2); size = np.linalg.norm(mean)
    if size < .05 or any(v @ mean < .25 * size * size for v in go.values()): return {}
    return {(q + k, j): v[0] if q == 'fz' else (-1 if k == 'L' else 1) * v[1] / 1.82 for (k, j), v in go.items() for q in ('fz', 'fw')}

def carried(full, said, order, times, fixed, holds=False):
    """A hand on the floor does not use its place in the air, nor a hand in the air its place on the floor. Where a key does not say it, it is the one of the key before or after,
    never a place that nobody asked for: the way to the floor and back would bend towards it.
    holds: what the hand holds lies on the floor the way th says, so th counts there too."""
    order = [k for i, k in enumerate(order) if not i or k != order[i - 1]]; m = len(order)
    for k in 'LR':
        fl = [float(np.asarray(f['fl' + k], float)) for f in full]
        for names, idle in ((('h' + k,) if holds else ('h' + k, 'th' + k), [f > .999 for f in fl]), (('hw' + k, 'hy' + k), [f < .001 for f in fl])):
            if not any(idle) or all(idle): continue
            for name in names:
                if name in fixed: continue
                new = {}
                for i, key in enumerate(order):
                    if not idle[key] or name in said[key]: continue
                    a = next(d for d in range(1, m + 1) if not idle[order[(i - d) % m]]); z = next(d for d in range(1, m + 1) if not idle[order[(i + d) % m]]); u, v = (np.asarray(full[order[(i + d) % m]][name], float) for d in (-a, z)); at = lambda d: (times or [q / m for q in range(m)])[(i + d) % m] + (i + d) // m
                    w = 0. if a == 1 < z else 1. if z == 1 < a else (at(0) - at(-a)) / max(at(z) - at(-a), 1e-9); new.setdefault(key, []).append(u if w < .5 and name[:-1] in AIM else v if name[:-1] in AIM else u + (v - u) * w)
                for key, q in new.items(): full[key] = {**full[key], name: np.mean(q, 0)}

def frames(base, keys, times, n, flow=False, stepping=False, lift=.09, box=False, wind=None, travel=None, hinge=0, apart=False, steps=0, holds=False):
    """Full parameters for n poses of one loop. keys[0] is also the end.
    steps: in a flow, how high a foot is lifted on its way from one place on the floor to another.
    wind: angles that go a whole turn further with every loop. travel=(dx, dz): hips, feet and hands are given where they are in the room, and the view goes along that far in one loop."""
    if travel: dx, dz = travel; wind = {**(wind or {}), 'hip': V(dx, 0, dz), **{'fz' + k: dz for k in 'LR'}, **{'fw' + k: sd * dx / 1.82 for sd, k in SIDES}, **{'hw' + k: V(sd * dx, 0, dz) for sd, k in SIDES}}
    full = [{**{k + s: v for k, v in SIDED.items() for s in 'LR'}, **ONE, **spread(base), **spread(k)} for k in keys]
    carried(full, [spread(k) for k in keys], range(len(keys)) if flow else [k for _, k in times], times if flow else None, {*(wind or {})}, holds)
    if travel:      # a foot in the air leaves from where it stood, then comes down to where it will stand; a hand as well
        m = len(keys); said = [spread(k) for k in keys]
        for k in 'LR':
            for flag, down, where in (('up' + k, lambda v: v < .5, ('fz' + k, 'fw' + k)), ('fl' + k, lambda v: v >= .5, ('hw' + k,))):
                on = [down(float(np.asarray(f[flag], float))) for f in full]
                if all(on) or not any(on): continue
                for j in range(m):
                    if on[j] or where[0] in said[j]: continue
                    q = j - 1 if on[j - 1] else next(q for q in range(j + 1, j + m) if on[q % m])
                    for w in where: full[j] = {**full[j], w: np.asarray(full[q % m][w], float) + (q // m) * wind[w]}
    if flow: m = len(keys); T = [*(times or [j / m for j in range(m)]), 1.]; H = np.diff(T); goes = {} if travel else belt(full, H)
    names = full[0].keys(); out = []; way = lambda a, b, k: abs(b['fz' + k] - a['fz' + k]) + 1.8 * abs(b['fw' + k] - a['fw' + k])
    for i in range(n):
        t = i / n
        if flow:      # through all keys without a stop
            j = max(q for q in range(m) if T[q] <= t + 1e-9); s = (t - T[j]) / H[j]; p = {}
            K = [full[(j + d) % m] for d in (-1, 0, 1, 2)]; laps = [(j + d) // m for d in (-1, 0, 1, 2)]; h = [H[(j + d) % m] for d in (-1, 0, 1)]
            for q in names:
                c = [np.asarray(k[q], float) for k in K]
                if not (wind and q in wind) and all(k[q] is K[0][q] for k in K[1:]) and not goes: p[q] = unit(c[1]) if q[:-1] in AIM else c[1] + 0.; continue      # it never changes here
                if wind and q in wind: c = [x + lap * wind[q] for x, lap in zip(c, laps)]      # a whole turn: the next loop starts 360 degrees further
                if q[:-1] in AIM: c = [unit(x) for x in c]
                p[q] = curve(c, h, s, q[:-1] in TIGHT, *([goes[q, j]] * 2 if (q, j) in goes else [goes.get((q, (j + d) % m)) for d in (-1, 1)]))
                if travel and q in wind and (q == 'hip' or q[:2] in ('fz', 'fw', 'hw')): p[q] = p[q] - wind[q] * t
            for k in 'LR' if steps else '':
                d = way(K[1], K[2], k)
                if d > .05 and all(f['fy' + k] < .012 and f['up' + k] < .5 for f in K[1:3]): p['fy' + k] = p['fy' + k] + min(steps, .16 * d + .02) * np.sin(np.pi * s * s * (3 - 2 * s)) ** 1.2
            out.append(p); continue
        T = times; a = None
        for (t0, k0), (t1, k1) in zip(T, T[1:]):
            if t0 <= t <= t1: x = (t - t0) / (t1 - t0) if t1 > t0 else 1.; s0 = float(ease(x)); a, b = full[k0], full[k1]; break
        p = {}; two = apart and min(way(a, b, k) for k in 'LR') > .05
        for q in names:
            s = s0
            if two and q[:-1] in FOOT: s = float(ease(min(1, x / .56)) if (q[-1] == 'L') == (k1 > k0) else ease(max(0, (x - .44) / .56)))
            if hinge: up_ = b['drop'] < a['drop']; s = float(ease(min(1, x / (1 - hinge)) if (q == 'drop') == up_ else max(0, (x - hinge) / (1 - hinge))))
            if stepping:      # out: the foot lands before the body sinks. back: the body rises first
                out_ = b['drop'] >= a['drop']; foot = q[:-1] in ('fz', 'fw', 'fy', 'fp', 'fo'); s = float(ease(x / .62) if foot else ease((x - .16) / .84)) if out_ else float(ease((x - .30) / .70) if foot else ease(x / .86))
            if q[:-1] in ('fz', 'fw', 'fy') and abs(b['fy' + q[-1]] - a['fy' + q[-1]]) > .1 and box:      # onto a box: up first, then over it. down: off it first
                up = b['fy' + q[-1]] > a['fy' + q[-1]]; first = (q[:-1] == 'fy') == up; s = float(ease(min(1, x / .66)) if first else ease(max(0, (x - .34) / .66)))
            if q[:-1] in AIM: p[q] = slerp(a[q], b[q], s)
            else: u, y = np.asarray(a[q], float), np.asarray(b[q], float); p[q] = u + (y - u) * s
        for k in 'LR':        # a foot that travels is lifted
            d = way(a, b, k)
            if d > .05:
                g = (p['fz' + k] + 1.8 * p['fw' + k] - a['fz' + k] - 1.8 * a['fw' + k]) / (b['fz' + k] + 1.8 * b['fw' + k] - a['fz' + k] - 1.8 * a['fw' + k] or 1) if abs(b['fz' + k] + 1.8 * b['fw' + k] - a['fz' + k] - 1.8 * a['fw' + k]) > .02 else s0
                p['fy' + k] = p['fy' + k] + min(lift, .16 * d + .02) * np.sin(np.pi * np.clip(g, 0, 1)) ** 1.2
        out.append(p)
    return out

def blend(A, B, t):
    """Between two rotations."""
    if t <= 0: return A
    if t >= 1: return B
    R = B @ A.T; w = np.arccos(np.clip((np.trace(R) - 1) / 2, -1, 1))
    if w < 1e-5: return B
    return rot(unit(V(R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1])), np.degrees(w) * t) @ A

def probe(meshes, step=.035, most=260, near=None):
    """Points all over the things that are held: list of (vertices, triangles)."""
    from gym import spread
    q = np.concatenate([spread(v, i.reshape(-1, 3), step) for v, i in meshes])
    if near is not None: q = q[np.linalg.norm(q * V(1, 0, 0), axis=1) < near]
    return q[np.random.default_rng(1).permutation(len(q))[:most]] if len(q) > most else q

def rep(times=REP): a, b, c, d = times; return [(0, 0), (a, 0), (b, 1), (c, 1), (d, 0), (1, 0)]

class Part:
    """Some vertices of the skin, posed quickly."""
    def __init__(self, rig, verts):
        keep = np.isin(rig.owner, verts); index = np.full(len(rig.spans), -1); index[verts] = np.arange(len(verts))
        self.owner, self.bones, self.bind, self.n = index[rig.owner[keep]], rig.bones[keep], rig.bind[keep], len(verts)
    def pose(self, M):
        out = np.zeros((self.n, 3)); R = M[self.bones]; p = np.einsum('kij,kj->ki', R[:, :, :3], self.bind[:, :3]) + R[:, :, 3] * self.bind[:, 3:]
        for c in range(3): out[:, c] = np.bincount(self.owner, p[:, c], self.n)
        return out

def onto(n, f):
    """Turns the floor into another surface. n: the way out of it, f: where the fingers point."""
    n = unit(np.asarray(n, float)); f = np.asarray(f, float); f = unit(f - n * (f @ n)); return np.stack([np.cross(n, f), n, f], 1)
def laid(p, k, at, T):
    """An open hand that lies flat at `at` on a surface T: what hold() gives."""
    s = -1 if k == 'L' else 1; Q = around(k, V(-s, 0, 0), p['b'])(Z); return at + T @ V(0, p['b'].lay(k, Q, 0, 0)[1], 0), T @ V(-s, 0, 0), T @ Q

def skin_part(b, names, step=3):
    cache = b.__dict__.setdefault('parts', {}); key = (tuple(names), step)
    if key not in cache:
        J = b.rig.joints; own = b.rig.weight.argmax(1); m = np.array([any(J[o].startswith(n) for n in names) for o in range(len(J))])
        cache[key] = Part(b.rig, np.nonzero(m[own])[0][::step])
    return cache[key]

def skull(b, n, S):
    """Where the skin of the head lies on the side n of the middle of the skull, from the joint of the neck."""
    n = unit(n); c = V(0, .19, .055) * S; v = skin_part(b, ('head',), 1).pose(np.tile(np.eye(4)[:3], (len(b.rig.joints), 1, 1))) - b.p['neck'] - c; t = v @ n; return c + n * t[np.linalg.norm(v - t[:, None] * n, axis=1) < .03 * S].max()
def chest_front(b, y):
    """How far the chest stands out in front of the shoulder joints, y above them."""
    q = b.rig.rest; own = b.rig.weight.argmax(1) == b.rig.joints.index('chest'); s = b.p['shoulderR']; m = own & (abs(q[:, 1] - s[1] - y) < .014) & (abs(q[:, 0]) < .10); return q[m, 2].max() - s[2]

def settle(b, spec):
    """fit={key: (point, height)}: the drop of that key is found so that the point is at the height (in m, not scaled).
    A third value of fit is a share for every key: the keys around go down with that one, so that a hand can touch the floor in the middle of a run.
    nudge={key: more drop}: what build.solve adds once it has seen the whole film, where the hands are not quite where this pose alone puts them."""
    fit, nudge = spec['modes'].get('fit'), spec['modes'].get('nudge', {})
    if not fit: return spec
    keys = [dict(k) for k in spec['keys']]
    for j, (name, y, *shares) in fit.items():
        one = {**spec, 'keys': [keys[j]], 'times': [0], 'flow': True, 'modes': {**{k: v for k, v in spec['modes'].items() if k not in ('fit', 'least')}}}; d = keys[j].get('drop', .1)
        for _ in range(8):
            one['keys'][0]['drop'] = d; f = Flow(b, one, 1); M, w, q = f.run(); h = f.point(name, w[0], M[0], w[0]['pose'])[1]
            if abs(h - y) < 5e-4: break
            d += (h - y) / b.h
        more = d + nudge.get(j, 0) - keys[j].get('drop', .1)
        for i, share in enumerate(shares[0]) if shares else [(j, 1)]: keys[i]['drop'] = keys[i].get('drop', .1) + more * share
    return {**spec, 'keys': keys}

def landed(b, spec):
    """A hand of a key that lies on the floor or on a wall gets there, whatever the body: the hips of that key come nearer, or the trunk leans to it. In between, everything goes on smoothly."""
    m = spec['modes']; arm = {k: m.get('arm' + k, m.get('arm', 'fk')) for k in 'LR'}; down = lambda f, k: arm[k] == 'flat' or arm[k] == 'mix' and m.get('palm') and f.get('fl' + k, spread(spec['base']).get('fl' + k, 0)) > .98
    if m.get('alone') or not any(a in ('flat', 'mix') for a in arm.values()): return spec
    keys = [dict(k) for k in spec['keys']]
    for j, key in enumerate(keys):
        if not any(down(spread(key), k) for k in 'LR'): continue
        f = Flow(b, {**spec, 'keys': [key], 'times': [0], 'flow': True, 'modes': {**{k: v for k, v in m.items() if k not in ('fit', 'real', 'own', 'travel', 'wind', 'spin', 'turns', 'poise')}, 'alone': True}}, 1); f.run()
        for name, by in f.came[0].items(): keys[j][name] = by + (V(*key.get(name, spec['base'].get(name, ONE[name]))) if name in ('hip', 'pin') else key.get(name, spec['base'].get(name, ONE[name])))
    return {**spec, 'keys': keys}

def turned(v, axis, a):
    """v turned round an axis, in radians."""
    return v * np.cos(a) + np.cross(axis, v) * np.sin(a) + axis * (axis @ v) * (1 - np.cos(a))

class Flow:
    """One exercise on one body."""
    def __init__(self, b, spec, n):
        if spec['modes'].get('real'):      # these are in metres of the room, whatever the size of the body
            real = lambda k: {q: tuple(x / (b.h / 1.82) for x in v) if isinstance(v, tuple) else v / (b.h if q in ('gw', 'fw', 'drop') else b.h / 1.82) if q in spec['modes']['real'] else v for q, v in k.items()} if any(q in spec['modes']['real'] for q in k) else k
            fixed = lambda k: {q: (real({q: v})[q] if q in spec['modes']['real'] else v) for q, v in k.items()}; spec = {**spec, 'base': fixed(spec['base']), 'keys': [fixed(k) for k in spec['keys']]}
        if 'own' in spec['modes']: spec = {**spec, 'base': {**spec['base'], **spec['modes']['own'](b.h / 1.82)}}      # what depends on the size of the body
        self.heads = {k: spec['base'].get('hd' + k, spec['base'].get('hd')) for k in 'LR'}; spec = {**spec, 'base': {k: v for k, v in spec['base'].items() if k[:2] != 'hd'}}
        spec = landed(b, settle(b, spec))
        if spec['modes'].get('barf') == 'press':      # a negative distance is measured from the skin of the chest
            S = b.h / 1.82; spec = {**spec, 'keys': [{**k, 'bar': (k['bar'][0], (chest_front(b, k['bar'][0] * S) + .0135) / S - k['bar'][1])} if 'bar' in k and k['bar'][1] < 0 else k for k in spec['keys']]}
        self.b, self.spec, self.n = b, spec, n; self.S = b.h / 1.82
        self.P = frames(spec['base'], spec['keys'], spec['times'], n, spec.get('flow'), spec['modes'].get('stepping', False), spec['modes'].get('lift', .09), spec['modes'].get('box', False), spec['modes'].get('wind'), spec['modes'].get('travel'), spec['modes'].get('hinge', 0), spec['modes'].get('apart', False), spec['modes'].get('steps', 0), not spec['modes'].get('palm'))
        for i, p in enumerate(self.P): p.update(t=i / n, b=b, S=self.S)
        if 'spin' in spec['modes']:      # whole turns: spin(t) in degrees on top of `turn`
            for i, p in enumerate(self.P): p['turn'] = p['turn'] + spec['modes']['spin'](i / n)
        g = spec.get('modes', {}); self.arm = {k: 'head' if self.heads[k] else g.get('arm' + k, g.get('arm', 'fk')) for k in 'LR'}; self.leg = {k: g.get('leg' + k, g.get('leg', 'plant')) for k in 'LR'}
        self.root = g.get('root', 'bal'); self.af = g.get('af', 'w'); self.lf = g.get('lf', 'p'); self.load = g.get('load', .0); self.on = g.get('on', ('pelvis', 'thigh', 'chest'))
        self.home, self.last, self.girdle = {}, {}, {}; self.sink, self.pulled = np.zeros(n), np.zeros(n); self.hand = g.get('hand', 'sh'); [self.pivot(k) for k in g.get('turns', '')]; self.clear = np.full(n, -9.); self.barf = g.get('barf', 'w'); self.g = g; self.push = None
        self.close = self.hand == 'sh' and all(m in ('ik', 'mix') for m in self.arm.values()) and min(TALL + {**spec['base'], **q}.get('h' + k, {**spec['base'], **q}.get('h', SIDED['h']))[0] for q in spec['keys'] for k in 'LR') < .11

    def pivot(self, k):
        """A foot that turns on its ball: how the ankle goes round it, as `turned` of every pose. A body that stands on that leg alone goes with it."""
        b, S = self.b, self.S; sd = -1 if k == 'L' else 1; o = 'R' if k == 'L' else 'L'; long = b.ball[2] - b.p['ankleR'][2]; way = lambda fo: V(np.sin(np.radians(sd * fo)), 0, np.cos(np.radians(fo))) * long; first = way(float(self.P[0]['fo' + k]))
        for p in self.P:
            d = first - way(float(p['fo' + k])); p['turned' + k] = d
            w = float(np.clip(p['up' + o], 0, 1)) if self.leg[o] == 'mix' else 0.; p['hip'] = p['hip'] + V(d[0], 0, d[2]) / S * w

    def poised(self, slack, seconds, known=None, rounds=6):
        """The hips go where the body does not fall. What carries it pushes from a point at most `slack` metres beside the outline of what touches the floor; in the air
        nothing pushes. A weight that is speeding up may therefore hang beside its feet, as in a step. known: the way that another form of the exercise has found."""
        b, S, n = self.b, self.S, self.n; J = b.rig.joints; way = np.zeros((n, 2)); I = np.eye(n)
        def go(d):
            for p, (x, z) in zip(self.P, d):
                p['hip'] = p['hip'] + V(x, 0, z) / S
                if self.hand == 'w':
                    for sd, k in SIDES: p['h' + k] = p['h' + k] + V(sd * x, 0, z) / S
        if known is not None: go(known[np.round(np.arange(n) * len(known) / n).astype(int) % len(known)]); return known
        parts = [skin_part(b, ('foot',), 3), skin_part(b, ('shin', 'thigh', 'pelvis', 'chest', 'grip', 'fore'), 9)]
        point = lambda q: b.p['neck'] + V(0, .16, .03) if q == 'top' else b.p[q]; W = [(J.index(j), point(u) + (point(v) - point(u)) * at, m) for j, u, v, at, m in WEIGHT]
        dt = seconds / n; w = max(1, round(.07 / dt)); turn_ = lambda v: (np.roll(v, -w, 0) - 2 * v + np.roll(v, w, 0)) / (w * dt) ** 2; D = turn_(I); D1 = (np.roll(I, -1, 0) - 2 * I + np.roll(I, 1, 0)) / dt ** 2; ker = np.hanning(2 * w + 3)[1:-1]; ker /= ker.sum()
        for _ in range(rounds):
            Ms, Ws, _ = self.run(); C, edges = np.zeros((n, 3)), []
            for i, M in enumerate(Ms):
                q = np.concatenate([x.pose(M) for x in parts]); on = np.logical_or.reduce([(q[:, 1] < y * S + TOUCH) & (q[:, 1] > y * S - (.03 if y else 9)) for y in self.g.get('floors', (0,))]); edges.append(outline(q[on][:, [0, 2]])); c = sum(m * (M[j][:, :3] @ x + M[j][:, 3]) for j, x, m in W)
                C[i] = (c + self.load * (Ws[i]['gripL'] + Ws[i]['gripR']) / 2) / (1 + self.load) if self.load else c
            speeds = turn_(C); k = np.clip(C[:, 1], .1, 2) / np.clip(9.81 + speeds[:, 1], 3, 30); A = I - k[:, None] * D; push = (C - k[:, None] * speeds)[:, [0, 2]]; free = np.array([e is None for e in edges])
            A[free] = -.09 * D[free]; push[free] = -.09 * speeds[free][:, [0, 2]]; solve_ = np.linalg.inv(.72 * A.T @ A + .01 * I + .00004 * D1.T @ D1); d = np.zeros((n, 2))
            for _ in range(60):
                at = push + .85 * A @ d; goal = np.array([V(0, 0, 0)[:2] if e is None else near(p, e, slack) for p, e in zip(at, edges)]); new = solve_ @ (.85 * A.T @ (goal - push)); done = np.abs(new - d).max() < 2e-4; d = new
                if done: break
            if np.abs(d).max() < .004: break
            d = sum(q * np.roll(d, j, 0) for j, q in zip(range(-w, w + 1), ker)); go(d); way += d      # what comes and goes within w poses is not seen by D
        return way

    def reach_to(self, k, sd, h):
        """From the shoulder to the hand, in metres. Two hands that come together in front of the body are as far apart on narrow shoulders
        as on wide ones: what they hold is not smaller, and neither are the hands."""
        x = h[0] * self.S; w = abs(self.b.p['shoulder' + k][0])
        if self.close and abs(w - TALL) > 1e-4:
            d = TALL + h[0]; f = abs(d); x = np.copysign(f if f < .10 else .10 + (f - .10) * (w - .10) / (TALL - .10) if f < TALL else w + (f - TALL) * self.S, d) - w
        return V(sd * x, h[1] * self.S, h[2] * self.S)

    def trunk(self, p, i):
        P = yaw(p['turn']) @ pitch(p['lean']) @ roll(p['pside']) @ yaw(p['pturn'])
        C = P @ yaw(p['twist']) @ roll(p['side']) @ pitch(p['bend'] + .5 * np.sin(2 * np.pi * i / self.n))
        upright = C[1, 1]; share = .35 * np.clip(upright * 1.4, 0, 1)
        # Standing, the head stays a little more level than the chest.
        a = np.degrees(np.arctan2(C[2, 1], max(C[1, 1], 1e-3))) if upright > .1 else 0
        return P, C, C @ yaw(p['look']) @ roll(p['tilt']) @ pitch(p['nod'] - share * a)

    def shift(self, sd, u, C, extra):
        c = C.T @ u; elev = np.degrees(np.arccos(np.clip(-c[1], -1, 1))); up = ease((elev - 50) / 115)
        f = c[2]; s = V(-sd * .020 * up, .040 * up, .012 * max(0, f) * (1 - up) - .024 * max(0, -f))
        return s + V(sd * extra[0], extra[1], extra[2]) * self.S

    def pose(self, i, hips):
        b, p, S = self.b, self.P[i], self.S; P, C, H = self.trunk(p, i); g = lambda n, k: p[n + k]
        out = dict(hips=hips, pelvis=P, chest=C, head=H, feet={}, hands={}, shoulders={}); clear = None
        Yw = yaw(p['turn'])
        for sd, k in SIDES:
            if self.leg[k] == 'plant': out['feet'][k] = self.planted(p, sd, k, Yw)
            elif self.leg[k] == 'mix':
                u = float(np.clip(g('up', k), 0, 1)); out['feet'][k] = self.planted(p, sd, k, Yw) if u < 1e-3 else self.free(p, sd, k, hips, P, Yw)
                if 1e-3 <= u < .999: a0, F0, k0 = self.planted(p, sd, k, Yw); a1, F1, k1 = out['feet'][k]; out['feet'][k] = (a0 + (a1 - a0) * u, blend(F0, F1, u), unit(k0 + (k1 - k0) * u + V(0, 0, 1e-6)))
                if u >= 1e-3: a1, F1, k1 = out['feet'][k]; low = min((a1 + F1 @ (V(x, .004, z) - b.p['ankle' + k] * V(0, 1, 1)))[1] for x in (-.035 * S, .035 * S) for z in (b.toe - .02, b.ball[2], b.heel + .02)); out['feet'][k] = (a1 + V(0, max(0, .003 - low), 0), F1, k1)      # a free foot never goes through the floor
            elif self.leg[k] == 'on':
                at, up_, toes = self.g['step'](k, g('sw', k), p); up_ = unit(up_); toes = unit(toes - up_ * (toes @ up_)); F = np.stack([cross(up_, toes), up_, toes], 1) @ yaw(sd * g('fo', k)) @ pitch(g('fp', k)); kn = g('kn', k)
                out['feet'][k] = (at + F @ (b.p['ankle' + k] * V(0, 1, 1) - V(0, .003, .5 * (b.toe + b.heel))), F, unit(Yw @ V(sd * kn[0], kn[1], kn[2])))
            elif self.leg[k] == 'follow':       # ankle at ft from the hips, the foot follows the shin
                ft, kn = g('ft', k), g('kn', k); hip = hips + P @ (b.p['hip' + k] - b.p['hips']); ankle = hips + Yw @ (V(sd * ft[0], ft[1], ft[2]) * S); pole = unit(Yw @ V(sd * kn[0], kn[1], kn[2]))
                knee, _ = two_bone(hip, ankle, b.thigh, b.shin, pole); t, s = unit(knee - hip), unit(ankle - knee); c = float(np.clip(t @ s, -.9999, .9999)); front = unit(c * t - s); f2 = np.sqrt(1 - c * c) * t + c * front
                out['feet'][k] = (ankle, turn(b.p['ankle' + k] - b.p['knee' + k], Z, s, f2) @ yaw(sd * g('ar', k)) @ pitch(g('ap', k)), pole)
                if 'above' in self.g:
                    F = out['feet'][k][1]; low = min((ankle + F @ (V(0, .004, z) - b.p['ankle' + k] * V(0, 1, 1)))[1] for z in (b.toe, b.heel)); low = min(low - .002, ankle[1] - .030 * S) - self.g['above'] * S
                    if low < 0: out['feet'][k] = (ankle - V(0, low, 0), F, pole)
            elif self.leg[k] in ('ik', 'ikp'):       # foot at ft from the hips
                ft, kn = g('ft', k), g('kn', k); Yf = P if self.leg[k] == 'ikp' else Yw; out['feet'][k] = (hips + Yf @ (V(sd * ft[0], ft[1], ft[2]) * S), Yf @ yaw(sd * g('fo', k)) @ pitch(g('fp', k)), unit(Yf @ V(sd * kn[0], kn[1], kn[2])))
            else: out['feet'][k] = self.free(p, sd, k, hips, P, Yw)
        for _, k in SIDES:
            if self.leg[k] in ('plant', 'mix'): out['feet'][k] = self.supple(k, hips, P, out['feet'][k], float(np.clip(g('up', k), 0, 1)) if self.leg[k] == 'mix' else 0)
        for sd, k in SIDES:
            if clear is None and self.clear[i] > -8: clear = self.clear[i] + self.leg_line(hips, out, self.high[i])
            waist = hips + P @ (b.p['waist'] - b.p['hips']); extra = g('sh', k); mode = self.arm[k]
            A = C if self.af == 'c' else Yw; m = lambda v: unit(A @ V(sd * v[0], v[1], v[2])); el = m(g('el', k)); sh0 = b.p['shoulder' + k] - b.p['waist']
            if mode == 'fk':
                u = m(g('u', k)); s = self.shift(sd, u, C, extra); sh = waist + C @ (sh0 + s); out['shoulders'][k] = s; u, el = self.apart(k, sd, sh, u, el, p, C, waist, A)
                if k in self.g.get('elbs', ''): u = unit(falling(u, (ELBOW + g('fe', k)) * S - sh[1], b.upper))
                if k in self.g.get('fores', ''): u, el, eb = self.floored(u, el, g('eb', k), sh[1], g('fe', k)); tw = g('tw', k); out['hands'][k] = self.fk(k, sd, sh, u, el, eb, tw, g('wr', k) + 10 * np.cos(np.radians(tw)), Y); continue
                if 'above' in self.g:
                    e = np.radians(max(g('eb', k), 3)); el_ = unit(el - u * (el @ u)); d = np.cos(e) * u - np.sin(e) * el_; elbow, wrist = u * b.upper, u * b.upper + d * b.fore
                    Q = self.lifted(u, sd, sh[1], [(elbow, .040 * S), (wrist, .026 * S), (wrist + d * self.hand_long(k), .014 * S)]); u, el = Q @ u, Q @ el
                out['hands'][k] = self.fk(k, sd, sh, u, el, g('eb', k), g('tw', k), g('wr', k)); continue
            u = self.last.get((i, k)); s = (self.shift(sd, u, C, extra) if u is not None else V(0, 0, 0)) + self.girdle.get((i, k), 0); out['shoulders'][k] = s; sh = waist + C @ (sh0 + s)
            if mode == 'on':
                at, th, *Q = self.g['hold'](k, g('sw', k), p); d = at - sh; far = (b.arm + np.linalg.norm(b.grip[k])) * .997; self.miss[i, k] = max(0, length(d) - far); out['hands'][k] = (sh + d * min(1, far / length(d)), (lambda Q: lambda a: Q)(Q[0]) if Q else around(k, unit(th), b, el), el); continue
            if mode == 'hug':      # the open hand lies on a load that goes with the trunk
                a_, n_, f_ = (V(*q) * V(sd, 1, 1) for q in self.g['hug'](k, p)); at, _, Q = laid(p, k, waist + C @ a_, C @ onto(n_, f_)); d = at - sh; far = (b.arm + np.linalg.norm(b.grip[k])) * .99; self.miss[i, k] = max(0, length(d) - far)
                out['hands'][k] = (sh + d * min(1, far / length(d)), (lambda Q: lambda a: Q)(Q), el); continue
            if mode == 'head' and 'crown' in self.g:      # the open hand rests on the head
                n_, f_ = (V(*q) * V(sd, 1, 1) for q in self.g['crown']); at, _, Q = laid(p, k, waist + C @ (b.p['neck'] - b.p['waist']) + H @ skull(b, n_, S), H @ onto(n_, f_)); out['hands'][k] = (at, (lambda Q: lambda a: Q)(Q), el); continue
            if mode == 'head':      # the palm lies on the side of the head, the fingers point back
                Q = H @ around(k, unit(V(0, -.76, -.65)), b)(unit(V(-sd * .30, .62, -.73))); out['hands'][k] = (waist + C @ (b.p['neck'] - b.p['waist']) + H @ (V(*self.heads[k]) * V(sd, 1, 1) * S), (lambda Q: lambda a: Q)(Q), el); continue
            if mode == 'flat':
                h = g('h', k); Q = around(k, V(-sd, 0, 0), b)(V(0, 0, 1)); Q = Yw @ yaw(sd * -g('hy', k)) @ Q; q0 = b.lay(k, Q, 0, 0)[1]
                x = Yw @ V(sd * h[0], 0, h[2]) * S; out['hands'][k] = (V(x[0], q0 + h[1] * S, x[2]), (lambda Q: lambda a: Q)(Q), el); continue
            if mode == 'mix':
                f_ = float(np.clip(g('fl', k), 0, 1)); reach = (b.arm + np.linalg.norm(b.grip[k])) * .982; d = A @ self.reach_to(k, sd, g('h', k)); at = sh + d * min(1, reach / np.linalg.norm(d)); q = around(k, m(g('th', k)), b, el); w_ = g('hw', k); w_ = V(sd * w_[0], w_[1], w_[2]) * S
                if self.g.get('palm'):
                    Q = around(k, V(-sd, 0, 0), b)(V(0, 0, 1)); Q = yaw(sd * -g('hy', k)) @ Q; T = self.g.get('onto', EYE); place = w_; w_ = w_ + T @ V(0, b.lay(k, Q, 0, 0)[1], 0); Q = T @ Q; q = (lambda q, Q, f_: lambda a: blend(q(a), Q, f_))(q, Q, f_)
                if k in self.arcs and 0 < f_ < 1:      # round the shoulder, in front of the body
                    a, c = at - sh, w_ - sh; u, v = unit(a), unit(c); apart = (1 - u @ v) / 2; at = sh + unit(u * (1 - f_) + v * f_ + C @ V(.35 * sd, 0, 1) * 4 * f_ * (1 - f_) * apart ** 2) * (length(a) * (1 - f_) + length(c) * f_)
                else: at = at * (1 - f_) + w_ * f_
                d = at - sh
                if f_ < .999:
                    at = sh + d * min(1, reach / np.linalg.norm(d)); at = V(at[0], max(at[1], min(w_[1], .08 * S)) + (.07 * S * np.sin(np.pi * f_) if self.g.get('travel') else 0), at[2])
                    if f_ > 0 and self.g.get('palm'):      # the hand turns while it leaves the floor or the wall: high enough that no finger goes into it. A box ends beside the hand
                        a = self.along.get(k); a = unit(at - sh) if a is None else a; low = b.lay(k, T.T @ q(a), 0, 0)[1] - (at - place) @ (T @ Y); at = at + T @ V(0, max(0, low) * min(1, f_ / (.5 if place[1] > .03 * S and T is EYE else .1)), 0)
                out['hands'][k] = (at, q, el); continue
            th = m(g('th', k)); reach = (b.arm + np.linalg.norm(b.grip[k])) * .994
            if mode == 'ik':
                def aim(sd, k, sh):
                    h = self.reach_to(k, sd, g('h', k)) if self.hand == 'sh' else V(*g('h', k)) * V(sd, 1, 1) * S; h = h * min(1, self.g.get('far', .988) * reach / np.linalg.norm(h)) if self.hand == 'sh' else h; at = {'sh': lambda: sh + (A @ h), 'w': lambda: Yw @ h, 'hip': lambda: hips + Yw @ h, 'lap': lambda: self.crease(i, hips, P, out, h)}[self.hand](); d = at - sh; at = sh + d * min(1, self.g.get('far', .988) * reach / np.linalg.norm(d)) if self.g.get('soft') else at; return V(at[0], max(at[1], self.g['least']), at[2]) if 'least' in self.g else at
                def other():
                    o = 'R' if k == 'L' else 'L'; uo = self.last.get((i, o)); so = (self.shift(-sd, uo, C, g('sh', o)) if uo is not None else V(0, 0, 0)) + self.girdle.get((i, o), 0); s_ = waist + C @ (b.p['shoulder' + o] - b.p['waist'] + so); return o, s_, aim(-sd, o, s_)
                at = aim(sd, k, sh); ball = self.g.get('round'); shaft = self.g.get('shaft')
                if shaft:      # one handle for both hands: what one of them cannot reach comes nearer
                    o, s_, a_ = other(); first = k == shaft[0]; t_ = unit(A @ (V(sd if first else -sd, 1, 1) * p['th' + shaft[0]])) * shaft[1] * S; at = at if first else a_ - t_; at = at if self.push is None else at + self.push[i].mean(0); far = self.g.get('far', .988) * reach
                    for _ in range(4):
                        for c, d_ in ((at, sh), (at + (-t_ if first else t_), s_)): v_ = c - d_; at = at - v_ * max(0, 1 - far / np.linalg.norm(v_))
                    th = unit(t_)
                if ball:      # both palms on a ball between the hands: they lie on its skin, and the fingers follow the forearm round it
                    mid = (at + other()[2]) / 2; out_ = at - mid
                    if np.linalg.norm(out_) > .03:
                        Q0 = around(k, V(-sd, 0, 0), b)(Z); n_ = unit(out_); at = mid + n_ * max(np.linalg.norm(out_), ball + b.lay(k, Q0, 0, 0)[1] - .006)
                        F_ = self.g.get('fingers'); F_ = None if F_ is None else unit(A @ V(*F_))
                        out['hands'][k] = (at, (lambda n_, Q0, F_: lambda a: onto(n_, F_ if F_ is not None else a if abs(unit(a) @ n_) < .97 else V(0, 1, .3)) @ Q0)(n_, Q0, F_), el); continue
            else:
                half = p['gw'] * b.h; mid = waist + C @ (V(0, *(sh0 + s)[1:]))
                if mode == 'bar':
                    y, z = p['bar'] * S; at = {'w': V(0, y, z), 'sh': mid + V(0, y, z), 'c': waist + C @ V(0, y, z), 'press': mid + C @ V(0, y, z), 'back': waist + C @ (self.rack(-1) + V(0, y, z)), 'front': waist + C @ (self.rack(1) + V(0, y, z)), 'front2': waist + C @ self.rack(1) + V(0, y, z), 'back2': waist + C @ self.rack(-1) + V(0, y, z), 'hips': hips + P @ (V(0, 0, self.lap()) + V(0, y, z))}[self.barf] + (C if self.g.get('across') == 'c' else Yw) @ V(sd * half, 0, 0)
                    if self.g.get('zbar'):      # on rails: straight up from the lowest point
                        q = self.P[self.n // 2]; low = mid + C @ V(0, *(q['bar'] * S)); far = np.linalg.norm(at - mid - Yw @ V(sd * half, 0, 0) - (low - mid)); self.low0 = low if not i else self.low0; at = self.low0 + far * unit(V(0, 1, self.g.get('rail', 0))) + Yw @ V(sd * half, 0, 0)
                    elif self.g.get('rail') and 'zpin' not in self.g and (self.root == 'fix' or self.barf in ('sh', 'front2', 'back2')):
                        if not i: self.rail0 = at[1]
                        at = at + V(0, 0, self.g['rail'] * (at[1] - self.rail0))
                    if self.g.get('shy') and clear is not None: at = V(at[0], at[1], max(at[2], clear))
                    if self.barf in ('press', 'sh', 'front2', 'back2'): d = at - sh; d1 = d * V(0, 1, 1); far = np.sqrt(max(.01, (.985 * reach) ** 2 - d[0] ** 2)); at = at - d1 * max(0, 1 - far / max(.01, np.linalg.norm(d1)))
                else:
                    dz = p['bz'] * S if clear is None else max((p['bz'] - .20) * S, clear - mid[2]); dx = half - abs(sh[0]); reach *= 1 - .11 * (dx / reach) ** 2; at = V(sd * half, sh[1] - np.sqrt(max(.01, reach ** 2 - dx ** 2 - dz ** 2)), mid[2] + dz)
            q = around(k, th, b, el); way = None
            if mode == 'bar' and self.barf in ('front', 'press'):      # a folded arm: the hand follows the forearm of an elbow that points at el
                d = np.linalg.norm(at - sh) / S; m_ = 1 - float(ease((d - .33) / .20)); fixed = unit(at - sh - el * b.upper)
                if m_ > 0 and self.barf == 'front': way = (lambda m_, fixed: lambda a: unit(a * (1 - m_) + fixed * m_))(m_, fixed); q = (lambda q, way: lambda a: q(way(a)))(q, way)
            if mode == 'bar' and p['hook'] > .001: q, el = self.hooked(way, around(k, th, b, el), at, sh, el, k, float(p['hook']))
            out['hands'][k] = (at, q, el)
        if (self.push is not None or self.wide is not None) and not self.g.get('shaft'):      # keep hands and weights out of the body
            aside = sum(q[i] for q in (self.push, self.wide) if q is not None)
            for j, k in enumerate('LR'):
                v = aside[j] if not self.g.get('round') else aside.mean(0)      # a ball goes aside with both hands
                if self.arm[k] == 'flat' or not v.any(): continue
                at, q, el = out['hands'][k]; sh = waist + C @ (b.p['shoulder' + k] - b.p['waist'] + out['shoulders'][k]); g_ = q(unit(at - sh)) @ b.grip[k]; d0 = np.linalg.norm(at - g_ - sh); d = at + v - g_ - sh; d1 = np.linalg.norm(d)
                out['hands'][k] = (sh + d / d1 * np.clip(d1, min(d0, .38 * b.arm), max(d0, .990 * b.arm)) + g_, q, el)
                if 'least' in self.g and self.arm[k] == 'ik': at = out['hands'][k][0]; out['hands'][k] = (V(at[0], max(at[1], self.g['least']), at[2]), q, el)
        return out

    def supple(self, k, hips, P, foot, u):
        """An ankle bends only so far: then the heel leaves the floor, or the toes of a foot in the air give way. u: how much the leg is in the air."""
        b = self.b; ankle, F, pole = foot; hip = hips + P @ (b.p['hip' + k] - b.p['hips']); free = 55 - 15 * u; goal = None; ball = V(0, 0, b.ball[2]) - b.p['ankle' + k] * V(0, 1, 1)
        for _ in range(12):
            shin = unit(two_bone(hip, ankle, b.thigh, b.shin, pole)[0] - ankle); bent = 90 - np.degrees(np.arccos(np.clip((F @ Z) @ shin, -1, 1)))
            if goal is None:
                if bent <= free: return foot
                goal = free + 5 * (1 - np.exp((free - bent) / 5))
            if abs(bent - goal) < .1: break
            old, F = F, F @ pitch(bent - goal); ankle = ankle + (old - F) @ ball * (1 - u)
        return ankle, F, pole

    def planted(self, p, sd, k, Yw):
        """A foot on the floor, or at a place of the room: ankle, foot, knee direction."""
        b, S = self.b, self.S; g = lambda n, k: p[n + k]
        F = Yw @ yaw(sd * g('fo', k)) @ pitch(g('fp', k)); x = sd * g('fw', k) * b.h
        key = (k, round(float(g('fo', k)), 2), round(float(g('fp', k)), 2), round(float(p['turn']), 2), g('fp', k) >= 0); c = b.__dict__.setdefault('stands', {})
        if key not in c:
            a = b.stand(k, F, 0, 0)
            if self.g.get('ball'): a = V(0, -(F @ (V(0, 0, b.ball[2]) - b.p['ankle' + k] * V(0, 1, 1)))[1], 0)      # on the edge of a step
            ball = F @ V(0, 0, (b.ball[2] if g('fp', k) >= 0 else b.heel + .02) - b.p['ankle' + k][2]); c[key] = (a[1], ball)
        y, ball = c[key]; flat = V(0, 0, (b.ball[2] if g('fp', k) >= 0 else b.heel + .02) - b.p['ankleR'][2]); base = Yw @ (V(x, 0, b.p['ankleR'][2] + g('fz', k) * S))
        turnf = Yw @ yaw(sd * g('fo', k)) @ flat; ankle = V(base[0], y + g('fy', k) * S, base[2]) + (turnf - ball + (Yw @ p['turned' + k] if 'turned' + k in p else 0)) * V(1, 0, 1)     # the heel rises about the ball of the foot
        kn = g('kn', k); return ankle, F, unit(Yw @ V(sd * kn[0], kn[1], kn[2]))

    def free(self, p, sd, k, hips, P, Yw):
        """A leg in the air, by its angles."""
        b, S = self.b, self.S; g = lambda n, k: p[n + k]
        R = P if self.lf == 'p' else Yw; hf, ha, hr, kb = (np.radians(g(n, k)) for n in ('hf', 'ha', 'hr', 'kb'))
        t = V(sd * np.sin(ha), -np.cos(hf) * np.cos(ha), np.sin(hf) * np.cos(ha)); front = pitch(-g('hf', k)) @ V(sd * np.sin(hr), 0, np.cos(hr)); front = unit(front - t * (front @ t))
        kb = max(kb, .035); s = np.cos(kb) * t - np.sin(kb) * front; f2 = np.sin(kb) * t + np.cos(kb) * front
        t, s, front, f2 = R @ t, R @ s, R @ front, R @ f2
        hip = hips + P @ (b.p['hip' + k] - b.p['hips'])
        if 'above' in self.g and self.root != 'pin' and 'foot' not in self.on:
            F0 = turn(b.p['ankle' + k] - b.p['knee' + k], Z, s, f2) @ yaw(sd * g('ar', k)) @ pitch(g('ap', k)); knee, ankle = t * b.thigh, t * b.thigh + s * b.shin
            Q = self.lifted(t, sd, hip[1], [(knee, .046 * S), (ankle, .030 * S)] + [(ankle + F0 @ (V(0, .004, z) - b.p['ankle' + k] * V(0, 1, 1)), .002) for z in (b.toe, b.heel)]); t, s, front, f2 = Q @ t, Q @ s, Q @ front, Q @ f2
        F = turn(b.p['ankle' + k] - b.p['knee' + k], Z, s, f2) @ yaw(sd * g('ar', k)) @ pitch(g('ap', k))
        if kb > 2.4: d = t * b.thigh + s * b.shin; front = unit(t * b.thigh - d * (t @ d * b.thigh / (d @ d)))      # a shin longer than the thigh: the front of a folded knee no longer says on which side it is
        ankle = hip + t * b.thigh + s * b.shin
        if 'raised' not in self.g and 'foot' not in self.on and not self.stood(k):      # a foot that swings past the floor is lifted over it; a body that stands on it comes up instead
            sole = [V(x, .004, z) for x in (-.035 * S, .035 * S) for z in (b.toe - .02, b.ball[2], b.heel + .02)] + [V(0, y * S, z * S) for y, z in ((.082, .03), (.054, .10), (.032, .16))]      # and the top of the foot
            ankle = ankle + V(0, max(0, -min((ankle + F @ (q - b.p['ankle' + k] * V(0, 1, 1)))[1] for q in sole)), 0)
        return ankle, F, front

    def stood(self, k):
        """Whether the whole body is placed by this leg: lifting its foot would move the body."""
        at = self.g.get('at') if self.root == 'pin' else None
        return at in ('feet', 'balls', 'tips', 'knees', 'ankle' + k, 'ball' + k, 'tip' + k, 'knee' + k)

    def leg_line(self, hips, pose, y):
        """How far forward the middle of the legs is at the height y."""
        z = []
        for k in 'LR':
            hip = hips + pose['pelvis'] @ (self.b.p['hip' + k] - self.b.p['hips']); an, _, pole = pose['feet'][k]; kn = two_bone(hip, an, self.b.thigh, self.b.shin, pole)[0]; z.append(np.interp(y, [an[1], max(kn[1], an[1] + .01), max(hip[1], kn[1] + .02)], [an[2], kn[2], hip[2]]))
        return sum(z) / 2

    def fk(self, k, sd, sh, u, el, eb, tw, wr, up=None):
        b = self.b; el = unit(el - u * (el @ u)); e = np.radians(max(eb, 3)); d = np.cos(e) * u - np.sin(e) * el; f = -np.sin(e) * u - np.cos(e) * el
        fa = b.p['wrist' + k] - b.p['elbow' + k]; a = unit(fa); F0 = turn(fa, Z, d, f if up is None else unit(up - d * (up @ d)))
        Q = F0 @ rot(a, tw * sd) @ rot(cross(a, Z), wr); wrist = sh + u * b.upper + d * b.fore
        return wrist + Q @ b.grip[k], (lambda Q: lambda axis: Q)(Q), el

    def crossing(self):
        """Two free arms that go well past the middle of the body somewhere: they are meant to cross."""
        if 'cross' not in self.__dict__:
            b = self.b; sh = b.p['shoulderR']; one = np.eye(3); far = lambda p: self.fk('R', 1, sh + self.shift(1, unit(p['uR']), one, p['shR']), unit(p['uR']), unit(p['elR']), p['ebR'], p['twR'], p['wrR'])[0][0] + TALL * self.S - abs(sh[0]); self.cross = min(map(far, self.P)) < -.04
        return self.cross

    def apart(self, k, sd, sh, u, el, p, C, waist, A):
        """Two free hands that meet in front of the body only touch: the forearms turn out round bent elbows, and the whole arms open for the rest."""
        other = max([abs(p[n + 'L'] - p[n + 'R']) / big for n, big in (('eb', 60), ('tw', 90), ('wr', 60))] + [float(np.linalg.norm(np.subtract(p[n + 'L'], p[n + 'R']))) / big for n, big in (('u', 1), ('el', 1), ('sh', .1))])      # how different the arms are: two that do not do the same are left alone
        if other >= .3 or self.arm['L'] != self.arm['R'] or self.crossing(): return u, el
        b = self.b; o = 'R' if k == 'L' else 'L'; done = self.__dict__.setdefault('parted', {})      # the same pose comes back with every run
        key = (k, *(np.round(v, 7).tobytes() for v in (u, el, A, C, sh - waist, p['u' + o], p['el' + o], p['sh' + o])), *(p[q + x] for q in ('eb', 'tw', 'wr') for x in 'LR'))
        if key not in done: done[key] = self.part_hands(k, sd, sh, u, el, p, C, waist, A, o, float(ease(1 - other / .3)))
        return done[key]

    def way_out(self):
        """By which side the forearms turn out round bent elbows, 1 or -1 for the right one: the same in the whole film, where the hands come apart with the smaller turns."""
        if 'opens' not in self.__dict__:
            b, one = self.b, np.eye(3); sh = b.p['shoulderR']; self.opens = min((1, -1), key=lambda way: sum(self.part_hands('R', 1, sh + self.shift(1, unit(p['uR']), one, p['shR']), unit(p['uR']), unit(p['elR']), p, one, b.p['waist'], one, 'L', 1, way) for p in self.P))
        return self.opens

    def part_hands(self, k, sd, sh, u, el, p, C, waist, A, o, part, ask=0):
        """Where the upper arm and the elbow look then. ask: only how far the forearms have to turn by that side, and 1 more if it is not enough."""
        b = self.b; c = b.__dict__.setdefault('hand_skins', {}); far = lambda v: unit(A @ V(-sd * v[0], v[1], v[2])); u2 = far(p['u' + o]); mine = (u, unit(el - u * (el @ u))); el = far(p['el' + o])
        other = (u2, unit(el - u2 * (el @ u2))); sh2 = waist + C @ (b.p['shoulder' + o] - b.p['waist'] + self.shift(-sd, u2, C, p['sh' + o])); out = unit(sh - sh2)
        for x in 'LR':
            if x not in c: q = b.rig.rest; c[x] = (q[b.rig.weight.argmax(1) == b.rig.joints.index('grip' + x)] - b.p['wrist' + x] - b.grip[x])[::7]
        def hand(x, side, at, arm): at, Q, _ = self.fk(x, side, at, *arm, p['eb' + x], p['tw' + x], p['wr' + x]); return at, (at + c[x] @ Q(None).T) @ out
        room = lambda arms: hand(k, sd, sh, arms[0])[1].min() - hand(o, -sd, sh2, arms[1])[1].max() - (0 if b.rig.open else .06)      # a handle is wider than the fist
        def least(f, z):      # the smallest turn that is enough, z at most
            if room(f(z)) < 0: return z
            a = 0
            for _ in range(12): h = (a + z) / 2; a, z = (a, h) if room(f(h)) > 0 else (h, z)
            return z
        arms = (mine, other); bent = float(ease((p['eb' + k] - 40) / 50))
        if room(arms) >= 0: return 0 if ask else arms[0]
        if bent:
            spin = lambda a: tuple((v, turned(e, v, w * a)) for (v, e), w in zip((mine, other), (1, -1))); way = ask or sd * self.way_out(); a = least(lambda a: spin(way * a), .7)
            if ask: return a + (room(spin(way * a)) < -1e-3)
            arms = spin(way * bent * a * part)
        if ask: return 0
        if room(arms) < -1e-4:
            ax = [unit(cross(hand(x, s_, h_, arm)[0] - h_, out * w)) for x, s_, h_, arm, w in ((k, sd, sh, arms[0], 1), (o, -sd, sh2, arms[1], -1))]; still = arms; lift = lambda a: tuple((turned(v, q, a), turned(e, q, a)) for (v, e), q in zip(still, ax)); arms = lift(least(lift, .5) * part)
        return arms[0]

    def hand_long(self, k):
        """From the wrist to the end of the fingers, or of the fist."""
        b = self.b; c = b.__dict__.setdefault('hand_longs', {})
        if k not in c:
            q = b.rig.rest; own = b.rig.weight.argmax(1) == b.rig.joints.index('grip' + k); a = unit(b.p['wrist' + k] - b.p['elbow' + k]); c[k] = float(((q[own] - b.p['wrist' + k]) @ a).max())
        return c[k]

    def lifted(self, u, sd, y, points):
        """The smallest turn towards the ceiling that keeps the points (from the joint at height y, least height) of a free limb above the floor."""
        need = self.g['above'] * self.S; room = lambda Q: min(y + (Q @ q)[1] - need - r for q, r in points); ok = lambda Q: room(Q) >= 0
        if ok(np.eye(3)): return np.eye(3)
        ax = cross(u, Y); ax = unit(ax) if np.linalg.norm(ax) > .05 else V(0, 0, sd); a = next((a for a in range(4, 121, 4) if ok(rot(ax, a))), None)
        if a is None: return rot(ax, max(range(0, 121, 2), key=lambda a: round(room(rot(ax, a)), 4)))      # the joint itself is too low: the best there is
        lo, hi = a - 4, a
        for _ in range(8):
            if ok(rot(ax, (lo + hi) / 2)): hi = (lo + hi) / 2
            else: lo = (lo + hi) / 2
        return rot(ax, hi)

    def floored(self, u, el, eb, y, up):
        """The arm of a shoulder at height y whose elbow and wrist lie on the floor (or `up` above it). Both keep the way along the floor that they had."""
        b, S = self.b, self.S; e = np.radians(max(eb, 3)); el = unit(el - u * (el @ u)); d = np.cos(e) * u - np.sin(e) * el
        arm = falling(u, (ELBOW + up) * S - y, b.upper); fore = falling(d, (WRIST + up) * S - y - arm[1], b.fore); u, d = unit(arm), unit(fore); c = float(np.clip(u @ d, -.9995, .9995))
        return u, unit((c * u - d) / np.sqrt(1 - c * c)), float(np.degrees(np.arccos(c)))

    def rack(self, side):
        """Where a bar lies on the upper back (-1) or the front of the shoulders (1), from the waist."""
        b = self.b; c = b.__dict__.setdefault('racks', {})
        if side not in c:
            q = b.rig.rest; y = (.805 if side < 0 else .800) * b.h; m = (abs(q[:, 1] - y) < .015) & (abs(q[:, 0]) < .11 * b.h) & (abs(q[:, 0]) > (.0 if side < 0 else .06 * b.h)); z = q[m, 2]
            c[side] = V(0, y, (z.min() - .013) if side < 0 else (z.max() + .013)) - b.p['waist']
        return c[side]

    def lap(self):
        q = self.b.rig.rest; m = (abs(q[:, 1] - self.b.p['hips'][1] - .02) < .03) & (abs(q[:, 0]) < .12); return q[m, 2].max() - self.b.p['hips'][2] + .015

    def crease(self, i, hips, P, out, h):
        """Where something lies between belly and thighs. h: how far out to the side, up, and from the front of the body to its middle."""
        b = self.b; up = [P @ Z]
        for k in 'LR':
            hip = hips + P @ (b.p['hip' + k] - b.p['hips']); an, _, pole = out['feet'][k][:3]; u = unit(two_bone(hip, an, b.thigh, b.shin, pole)[0] - hip); q = pole - u * (pole @ u); up.append(unit(q) / 2)
        n = unit(sum(up) * V(0, 1, 1)); self.ways[i] = n; return hips + n * (self.lap() + h[2]) / max(.6, n @ up[0]) + V(h[0], h[1], 0)

    def down(self, k, i): return self.leg[k] == 'plant' or self.leg[k] == 'mix' and self.P[i]['up' + k] < .02
    def lies(self, k, i): return self.arm[k] == 'flat' or self.arm[k] == 'mix' and self.g.get('palm') and self.P[i]['fl' + k] > .9995
    def fixed(self, k, i):
        """How much the place of this hand is one of the room or of the trunk, 0 to 1. A place that is measured from the shoulder goes along with it: reaching for it is no use."""
        mode = self.arm[k]; return 0. if mode in ('fk', 'hang') or mode == 'ik' and self.hand == 'sh' or mode == 'bar' and self.barf in ('sh', 'press', 'front2', 'back2') else float(np.clip(self.P[i]['fl' + k], 0, 1)) if mode == 'mix' else 1.
    def foot_mid(self, pose, i):
        b = self.b; f = V(0, 0, .5 * (b.toe + b.heel) - .01 - b.p['ankleR'][2]); q = [pose['feet'][k][0] + pose['feet'][k][1] @ f for k in 'LR' if self.down(k, i) and k in self.g.get('stand', 'LR')]
        return np.mean(q, 0) if q else V(0, 0, 0)

    def point(self, name, w, M, pose):
        b = self.b
        if callable(name): return name(self, w, M, pose)
        if name == 'hands': return (w['gripL'] + w['gripR']) / 2
        if name == 'elbows': return (w['elbowL'] + w['elbowR']) / 2
        if name == 'knees': return (w['kneeL'] + w['kneeR']) / 2
        if name == 'feet': return (w['ankleL'] + w['ankleR']) / 2
        if name == 'shoulders': return (w['shoulderL'] + w['shoulderR']) / 2
        if name == 'tips': return sum(pose['feet'][k][0] + pose['feet'][k][1] @ (V(0, .004, b.toe) - b.p['ankle' + k] * V(0, 1, 1)) for k in 'LR') / 2
        if name in ('ballL', 'ballR'): k = name[-1]; return pose['feet'][k][0] + pose['feet'][k][1] @ (V(0, .004, b.ball[2]) - b.p['ankle' + k] * V(0, 1, 1))
        if name == 'balls': return sum(pose['feet'][k][0] + pose['feet'][k][1] @ (V(0, .004, b.ball[2]) - b.p['ankle' + k] * V(0, 1, 1)) for k in 'LR') / 2
        if name in ('tipL', 'tipR'): k = name[-1]; return pose['feet'][k][0] + pose['feet'][k][1] @ (V(0, .004, b.toe) - b.p['ankle' + k] * V(0, 1, 1))
        if name == 'back': return w['waist'] + pose['chest'] @ (V(0, .775 * b.h, -.075 * b.h) - b.p['waist'])      # between the shoulder blades
        return w[name]

    along = {}      # where the forearms pointed in the last look at this pose
    shied = False      # whether the way of the bar round the legs is known already
    def run(self):
        b, S, n = self.b, self.S, self.n; self.miss = {}; self.ways = {}; self.came = {}; swing = getattr(self, 'swing', None); Ms, Ws, bars = [None] * n, [None] * n, [None] * n; hips = b.p['hips'].copy(); L = (b.thigh + b.shin) * self.g.get('give', .9985)
        rounds = 7 if self.g.get('shy') or 'hang' in self.arm.values() and not self.g.get('free') else 1; self.high = [0.] * n
        was = 9.
        for r in range(rounds):
            for i, p in enumerate(self.P):
                known = i in self.home; along = dict(self.home[i - 1 if i else n - 1][1]) if i or n - 1 in self.home else {}      # where the last look at this pose ended, the next one starts. along: where the forearms point, first as in the pose before
                if known and self.root in ('bal', 'balx', 'pin', 'rest') and 'zpin' not in self.g: hips = self.home[i][0]      # with the hands on rails there is a second answer, deep down: always from the pose before
                if self.root == 'fix': hips = V(*p['hip']) * S
                if self.root == 'sit' and not r and (not i or self.g.get('glide')): hips = V(*p['hip']) * (S if self.g.get('glide') else 1)
                elif self.root == 'high': hips = V(p['hip'][0] * S, b.p['hips'][1] - p['drop'] * b.h - self.sink[i], b.p['hips'][2] + p['hip'][2] * S)
                elif self.root in ('bal', 'balx'): hips = V(hips[0] if self.root == 'balx' else p['hip'][0] * S, b.p['hips'][1] - p['drop'] * b.h - self.sink[i], hips[2])
                low, flat, tall, tried = False, self.g.get('onto', EYE) @ Y, hips[1] + self.sink[i], None; self.came[i] = {}
                for it in range(40):
                    self.along = along; pose = self.pose(i, hips); step = V(0, 0, 0)
                    if self.root in ('bal', 'balx', 'high'):      # never higher than the legs allow
                        for k in 'LR':
                            if self.down(k, i) and k in self.g.get('stand', 'LR'):
                                hip = hips + pose['pelvis'] @ (b.p['hip' + k] - b.p['hips']); d = hip - pose['feet'][k][0]; far = np.hypot(d[0], d[2]); y = np.sqrt(max(.01, L * L - far * far))
                                if d[1] > y: hips = hips - V(0, d[1] - y, 0); pose = self.pose(i, hips)
                    if swing is not None: pose['swing'] = {k: float(swing[k][i]) for k in 'LR'}
                    for (what, k), way in self.held.items(): at, q, _ = pose[what][k]; pose[what][k] = at, q, way[i]; pose.get('swing', {}).pop(k if what == 'hands' else '', 0)
                    for k, Q in self.palms.items(): at, _, el = pose['hands'][k]; pose['hands'][k] = at, (lambda Q: lambda a: Q)(Q[i]), el
                    pose['along'] = along; M, w = b.solve(pose)
                    turned_ = 0
                    for k in 'LR': u = unit(w['elbow' + k] - w['shoulder' + k]); turned_ = max(turned_, length(u - self.last[i, k])) if (i, k) in self.last else 1; self.last[i, k] = u; along[k] = unit(w['wrist' + k] - w['elbow' + k])
                    if self.root in ('bal', 'balx'):
                        e = b.com(w, [(self.load / 2, w['gripL']), (self.load / 2, w['gripR'])]) - self.foot_mid(pose, i) - V(p['hip'][0], 0, p['hip'][2]) * S; step = V(-1.1 * e[0] if self.root == 'balx' else 0, 0, -1.1 * e[2])
                    elif self.root == 'pin':
                        q = self.point(self.g['at'], w, M, pose) - V(*p['pin']) * S; step = -q * V(*self.g.get('axes', (1, 1, 1)))
                        if 'lays' in self.g: high = skin_part(b, self.g['lays'], 2).pose(M)[:, 1].min(); p['pside'] -= np.degrees(high / (w['elbowL'][0] - p['pin'][0] * S))
                    elif self.root == 'sit' and not (i and self.g.get('still', True)):
                        sw = (p['swL'] + p['swR']) / 2; step = V(0, 0, 0)
                        for name, f, *axis in self.g['sit']:
                            if axis: a = V(*axis[0]); step = step + a * ((f(sw, p) - self.point(name, w, M, pose) - step) @ a)
                            else:
                                c, a, *box = f(sw, p); tube = self.g.get('tube', 0); q = skin_part(b, name, 2 if tube else 4).pose(M)
                                if box:      # only the skin that is over the pad
                                    if 'thigh' in name and not self.g.get('glide'): q = q[np.linalg.norm(q - w['hips'], axis=1) < .21 * S]      # the seat carries the buttocks, not the knees
                                    m = (np.abs((q - c) @ box[0]) < box[2]) & (np.abs((q - c) @ box[1]) < box[3]); q = q[m] if m.sum() > 12 else q
                                high = (q - c) @ a + (tube - np.sqrt(tube ** 2 - ((q - c) @ box[1]).clip(-tube, tube) ** 2) if tube else 0)      # the skin beside the middle of a roller may be lower
                                step = step - a * (np.partition(high, 3)[3] + step @ a + self.g.get('press', .010))
                        if 'dips' in self.g:
                            e = w['elbow' + self.g['dips']]; high = e[1] - ELBOW * S; d = e - w['hips']
                            if abs(d[2]) > abs(d[0]): p['lean'] += np.degrees(high / d[2])
                            else: p['pside'] -= np.degrees(high / d[0])
                    if 'zpin' in self.g:
                        q = self.point(self.g['zpin'], w, M, pose); step[2] = self.g.get('zat', p['pin'][2]) * S - q[2]      # zat: where the hands go up and down, if `pin` is the place of something else
                        if self.g.get('rail'):
                            if not i: self.rail0 = q[1]
                            step[2] += self.g['rail'] * (q[1] - self.rail0)
                    if self.root == 'rest' or 'rest' in self.g:
                        low = skin_part(b, self.on, 4).pose(M)[:, 1].min() - p['floor'] * S + .004; step = step + V(0, -low, 0)
                        if self.root == 'rest':
                            if self.g.get('at'): q = self.point(self.g['at'], w, M, pose) - V(*p['pin']) * S; step = step - q * V(1, 0, 1)
                            else: step[0] += p['hip'][0] * S - hips[0]; step[2] += p['hip'][2] * S - hips[2]
                    more = abs(high) if 'lays' in self.g or 'dips' in self.g else 0
                    if self.root == 'fix' and it < 30:      # and the hips give way a little to a foot that stays down
                        for k in 'LR':
                            q = pose['feet'][k][0] - w['ankle' + k]
                            if self.down(k, i) and np.linalg.norm(q) > 6e-4: step = step + q * .7
                    if (still := np.abs(step).max() < 2e-3) or self.root == 'fix':      # the last centimetres of a reach come from the shoulder blade
                        short = {}; h = .008 * S
                        for k in 'LR':
                            if not (share := self.fixed(k, i)): continue
                            q = pose['hands'][k][0] - w['grip' + k]; old = self.girdle.get((i, k), V(0, 0, 0)); d = w['wrist' + k] + q - w['shoulder' + k] + pose['chest'] @ old; far = length(d); x = far - b.arm * .9995 + h      # it starts a little before the arm is straight: an elbow that locks slows down first
                            new = pose['chest'].T @ d * (share * min(.030 * S, 0 if x <= 0 else x * x / (4 * h) if x < 2 * h else x - h) / far); by = length(new - old)
                            if by > 6e-4: more = max(more, by); self.girdle[i, k] = new
                            if self.lies(k, i) and length(old) > .029 * S: short[k] = -q @ flat
                        if still and short and max(short.values()) > 1e-3:      # and then the body comes nearer, until the hand lies on the floor or on the wall
                            k = max(short, key=short.get); more = short[k]
                            if self.root == 'fix': name, by = 'hip', -flat * short[k] / S; step = step + by * S; low = True
                            elif self.g.get('at') == 'shoulders': name, by = 'pin', -flat * short[k] / S
                            elif self.root in ('bal', 'balx'): name, by = 'drop', short[k] / b.h
                            elif self.root in ('pin', 'sit') and 'onto' not in self.g:
                                d = w['shoulder' + k] - (self.point(self.g['at'], w, M, pose) if self.root == 'pin' else hips); a = 0 if abs(d[0]) > abs(d[2]) else 2; name, by = 'lean' if a else 'pside', np.degrees(short[k] / d[a]) * (1 if a else -1)
                            else: name = more = 0
                            if name and tried and tried[0] == name and short[k] > .92 * tried[1]: p[name] = p[name] - tried[2]; self.came[i][name] -= tried[2]; tried = name, 0, 0; name = more = 0      # turned like this, the hand comes no nearer: as before
                            if name:
                                tried = name, short[k], by
                                self.came[i][name] = self.came[i].get(name, 0) + by
                                if name != 'hip': p[name] = by + (V(*p[name]) if name == 'pin' else p[name])
                    if np.abs(step).max() < 4e-4 and (it > 0 or turned_ < .012) and more < 5e-4: break
                    hips = hips + step
                    if self.root == 'fix' and 'rest' not in self.g and it > (9 if low else 2): break
                self.home[i] = hips, along; self.pulled[i] = tall - hips[1]; Ms[i], Ws[i] = M, w; w['pose'] = pose; w['p'] = p; w['slack'] = max([w['slack']] + [self.miss.get((i, k), 0) for k in 'LR']); bars[i] = (w['gripL'] + w['gripR']) / 2
            if r < rounds - 1:
                part = skin_part(b, ('thigh', 'shin', 'pelvis'), 1); front = np.full(n, -9.); bad = 0
                for i in range(n):
                    q = part.pose(Ms[i]); m = np.abs(q[:, 1] - bars[i][1]) < .03; self.high[i] = bars[i][1]
                    if m.any(): z = q[m, 2].max() + .017; bad = max(bad, z - bars[i][2]); front[i] = z - self.leg_line(Ws[i]['hips'], Ws[i]['pose'], bars[i][1])
                if (r or self.shied) and (bad < .003 or bad > .9 * was): break      # near enough, or nothing more to win
                was = bad
                w0 = max(1, n // 24); top = np.array([max(front[(i + j) % n] for j in range(-w0, w0 + 1)) for i in range(n)]); ok = top > -8
                if not ok.any(): break
                top[~ok] = np.interp(np.nonzero(~ok)[0], np.nonzero(ok)[0], top[ok], period=n); ker = np.hanning(2 * w0 + 3)[1:-1]; ker /= ker.sum()
                self.clear = np.array([sum(ker[j + w0] * top[(i + j) % n] for j in range(-w0, w0 + 1)) for i in range(n)]); self.shied = True
        Ms = np.array(Ms); self.untwist(Ms, Ws); return Ms, Ws, np.array(bars)

    def sinking(self, seconds):
        """Legs that are too short for a long step pull the hips down all at once. Here the hips go down a little before that and come up a little after it. True if something was changed."""
        n = self.n; need = self.pulled.copy(); y = -self.b.h * np.array([p['drop'] for p in self.P]); jerk = lambda q: np.abs(np.roll(q, 1) + np.roll(q, -1) - 2 * q).max() / (seconds / n) ** 2; limit = max(6., 1.2 * jerk(y))
        if self.root not in ('bal', 'balx', 'high') or need.max() < .004 or jerk(y - need) <= limit: return False
        for w0 in range(1, max(3, n // 5) + 1):
            ker = np.hanning(2 * w0 + 3)[1:-1]; ker /= ker.sum(); top = np.max([np.roll(need, j) for j in range(-w0, w0 + 1)], 0); self.sink = sum(ker[j + w0] * np.roll(top, j) for j in range(-w0, w0 + 1))
            if jerk(y - self.sink) <= limit: break
        return True

    around_ = {}      # hands that go once round with what they hold, in every loop: 1 or -1
    def untwist(self, Ms, Ws):
        """A forearm that is turned a little further than half round is not turned the other way all of a sudden: every pose goes on from the one before, on the side nearest to a thumb that points up."""
        b, n = self.b, self.n; J = b.rig.joints; self.around_ = {}
        for sd, k in SIDES:
            T = np.array([w['twist' + k] for w in Ws]); U = np.degrees(np.unwrap(np.radians(T))); once = round((U[-1] + (T[0] - U[-1] + 180) % 360 - 180 - U[0]) / 360); easy = lambda U: U - 360 * np.round((U.mean() - 90) / 360); U = skin = easy(U); a = unit(b.p['wrist' + k] - b.p['elbow' + k])
            if once and n > 9:      # the hand goes on, and the skin of the forearm turns back where that shows least
                x = np.arange(n)[None] - np.arange(0, n, max(1, n // 40))[:, None]; whole = np.floor(x / n + .5); self.around_[k] = once
                skin = min((easy(U - 360 * once * f) for f in whole + ease((x - whole * n) / max(3, n // 3) + .5)), key=lambda q: (np.maximum(0, np.abs(q - 90) - 110) ** 2).sum() + 40 * (np.diff(np.append(q, q[0])) ** 2).max())
            for i in np.nonzero(np.abs(U - T) + np.abs(skin - T) > 1)[0]:
                Ws[i]['twist' + k] = U[i]
                for q, share in enumerate((.12, .5, .85)): j = J.index(f'fore{q}{k}'); Ms[i, j, :, :3] = Ms[i, j, :, :3] @ rot(a, sd * (skin[i] - T[i]) * share); Ms[i, j, :, 3] = Ws[i]['elbow' + k] - Ms[i, j, :, :3] @ b.p['elbow' + k]

    def hooked(self, plain, q, at, sh, el, k, much):
        """A bar on the front of the shoulders: the elbow stands in front of it and the hand lies back under it, as far as the wrist must bend for that.
        A wrist bends 88 degrees at most: then the elbow comes down. The bar runs from side to side, so that the hand only turns in the plane of the side view."""
        b = self.b; fore = b.fore; a0 = V(0, 0, 1); g0 = q(a0) @ b.grip[k]; size = math.hypot(g0[1], g0[2]); own = math.atan2(g0[1], g0[2]); gx = float(g0[0]); rel = (at - sh).tolist(); up = b.upper; x, y, z = (el / np.linalg.norm(el)).tolist()
        def lay(u):      # u: how far the elbow has come down from where it was asked for
            ex, ey, ez = x, y * (1 - u) - u, z * (1 - u); n = up / math.sqrt(ex * ex + ey * ey + ez * ez); dx, dy, dz = rel[0] - ex * n, rel[1] - ey * n, rel[2] - ez * n; far = math.hypot(dy, dz)
            c = (far * far + size * size + (dx - gx) ** 2 - fore * fore) / (2 * size * far); t = math.atan2(dy, dz) + math.acos(max(-1., min(1., c))); gy, gz = size * math.sin(t), size * math.cos(t)
            fx, fy, fz = dx - gx, dy - gy, dz - gz; cos = (gx * fx + gy * fy + gz * fz) / math.sqrt((gx * gx + size * size) * (fx * fx + fy * fy + fz * fz)); return t - own, math.degrees(math.acos(max(-1., min(1., cos)))), V(ex, ey, ez)
        t, bend, way = lay(0.)
        if bend > 88:
            lo, hi = 0., .98
            for _ in range(9): mid = (lo + hi) / 2; lo, hi = (mid, hi) if lay(mid)[1] > 88 else (lo, mid)
            t, bend, way = lay(hi)
        lies = V(0, math.sin(t), math.cos(t))
        return (lambda a: q(lies)) if much > .999 else (lambda a: q(unit((plain(a) if plain else a) * (1 - much) + lies * much))), unit(el * (1 - much) + unit(way) * much)

    def ease(self, Ws):
        """Turns the elbows about the line from shoulder to hand where the wrist would be bent hard or the forearm turned too far. False if all is well."""
        b, n = self.b, self.n; G = np.arange(-90, 91, 15); out = {k: np.zeros(n) for k in 'LR'}; some = False
        if self.g.get('stiff'): return False
        costs = {}
        for k in 'LR':
            if self.arm[k] in ('fk', 'head') or self.arm[k] == 'mix' and not self.g.get('palm'): continue
            lies = self.arm[k] in ('flat', 'mix'); hard = lambda bend, tw: (max(0, -20 - tw, tw - 200) / 15) ** 2 if lies else (max(0, bend - 40) / 15) ** 2 + (max(0, -5 - tw, tw - 185) / 15) ** 2      # a hand that lies on the floor is meant to be bent
            plain = [b.arm_at(k, w['shoulder' + k], w['pose']['hands'][k][0], w['pose']['hands'][k][1], unit(w['pose']['hands'][k][2])) for w in Ws]
            if (lies or not self.even) and all(hard(bend, tw) < .599 for _, bend, tw in plain): continue
            cost = np.zeros((n, len(G)))
            for i, w in enumerate(Ws):
                grip, Q, pole = w['pose']['hands'][k]; sh = w['shoulder' + k]; ax = unit(grip - sh); trunk = [w['waist'], w['neck']]; line = trunk[1] - trunk[0]
                near = lambda e: np.linalg.norm(e - trunk[0] - line * np.clip((e - trunk[0]) @ line / (line @ line), 0, 1)); e0 = None
                for j in np.argsort(np.abs(G)):
                    e, bend, tw = b.arm_at(k, sh, grip, Q, rot(ax, G[j]) @ unit(pole)); e0 = near(e) if e0 is None else e0
                    cost[i, j] = hard(bend, tw) + (G[j] / 60) ** 2 + (max(0, min(e0, .20 * self.S) - near(e)) / .03) ** 2
            for i, w in enumerate(Ws): lies_ = min(1, 2 * float(w['p']['hook'])); cost[i] = cost[i] * (1 - lies_) + lies_ * (G / 10) ** 2      # a wrist that lies back under a bar is meant to
            costs[k] = cost
        if self.even and len(costs) == 2: costs = {'L': (costs['L'] + costs['R'][:, ::-1]) / 2}      # one answer for both sides
        for k, cost in costs.items():
            zero = len(G) // 2
            if (cost[:, zero] < .6).all(): continue
            jump = .5 * ((G[:, None] - G[None]) / 15.) ** 2 * n / 40; best = np.zeros(len(G)); back = []
            for i in range(2 * n): t = best[:, None] + jump; back.append(t.argmin(0)); best = t.min(0) + cost[i % n]; best -= best.min()
            j = int(best.argmin()); path = np.zeros(2 * n, int)
            for i in range(2 * n - 1, -1, -1): path[i] = j; j = back[i][j]
            a = G[path[n // 2: n // 2 + n]].astype(float); a = np.roll(a, n // 2); w0 = max(2, n // 9); ker = np.hanning(2 * w0 + 3)[1:-1]; ker /= ker.sum(); out[k] = np.convolve(np.concatenate([a[-w0:], a, a[:w0]]), ker, 'valid'); some = True
        if self.even: out['R'] = -out['L']
        self.swing = out; return some

    wide, arcs = None, ''      # arcs: hands on their way to or from the floor that go round the shoulder
    def wider(self, Ws):
        """A hand on its way from above the head to the floor would go straight through its shoulder, or closer to it than an elbow can fold: it goes round. False if none does."""
        n, S = self.n, self.S; out = np.zeros((n, 2, 3)); arcs = self.arcs
        if self.g.get('shaft') or self.g.get('round'): return False
        for j, (sd, k) in enumerate(SIDES):
            if self.arm[k] not in ('ik', 'mix'): continue
            D = np.array([w['wrist' + k] - w['shoulder' + k] for w in Ws]); far = np.linalg.norm(D, axis=1)
            if self.arm[k] == 'mix' and k not in self.arcs and min([q for q, p in zip(far, self.P) if .02 < p['fl' + k] < .98] + [9]) < .20 * S: self.arcs = self.arcs + k; continue
            free = np.array([1 - min(1, max(0, float(p['fl' + k]) / .9)) if self.arm[k] == 'mix' else 1 for p in self.P]); left = far.copy()
            while left.min() < .165 * S:
                c = int(left.argmin()); a = z = 0
                while a < n // 2 and far[c - a - 1] < .21 * S: a += 1
                while z < n // 2 and far[(c + z + 1) % n] < .21 * S: z += 1
                left[[(c + i) % n for i in range(-a, z + 1)]] = 9
                if a + z > n // 6: continue      # it stays there: the elbow is meant to be folded like this
                v = D[(c + 1) % n] - D[c - 1]; v = v / max(np.linalg.norm(v), 1e-6); go = D[c] + .06 * S * (Ws[c]['pose']['chest'] @ V(.7 * sd, -.25, .65)); go = unit(go - v * (go @ v)); more = max(2, n // 14)
                w = np.zeros(n)
                for i in range(-a - more, z + more + 1): w[(c + i) % n] = np.cos(.5 * np.pi * i / ((a if i < 0 else z) + more + 1)) ** 2
                by = 0.
                while by < .26 * S and min(np.linalg.norm(D[(c + i) % n] + go * by * w[(c + i) % n]) for i in range(-a, z + 1)) < .21 * S: by += .01 * S
                out[:, j] += (w * free * by)[:, None] * go
        self.wide = out if out.any() else None; return self.wide is not None or self.arcs != arcs

    held, palms = {}, {}      # (hands or feet, side): where the elbow or the knee points in every pose, and side: how the hand is turned, once steady() has looked at the whole film
    def sunk(self, M, pts, r=.17, way=False):
        """How deep points are inside the trunk, the head or the legs, in metres, and less than 0 outside. The fold of the shoulder does not count. way: and which way is out."""
        b = self.b; own, out = b.own[b.body_at], b.outward[b.body_at]; q = skin_part(b, ('pelvis', 'chest', 'neck', 'head', 'thigh', 'shin'), 6).pose(M); at = np.nonzero(((q > pts.min(0) - r) & (q < pts.max(0) + r)).all(1))[0]; far, nor = np.full(len(pts), -r), np.zeros((len(pts), 3))
        if len(at) > 5:      # five neighbours are asked: next to a fold of the skin, one alone may look the wrong way
            n = q[at]; d = (pts ** 2).sum(1)[:, None] + (n ** 2).sum(1) - 2 * pts @ n.T; i = np.argpartition(d, 4, axis=1)[:, :5]; v = n[i] - pts[:, None]; long = np.linalg.norm(v, axis=2); first = (np.arange(len(pts)), long.argmin(1)); ways = np.einsum('pkij,pkj->pki', M[own[at[i]]][..., :3], out[at[i]])
            inner = (((v * ways).sum(2) > .35 * long) & (b.soft[at[i]] < .5)).sum(1) > 2; long, nor = long[first], ways[first]; far = np.where(long > r, -r, np.where(inner, long, -long))
        return (far, nor) if way else far

    ARM = np.concatenate([np.linspace(.6, 1, 4)[:, None] * [1, 0], np.linspace(.18, .9, 5)[:, None] * [0, 1] + [1, 0]])      # points along the lower half of the upper arm and the forearm
    def crossed(self, Ms, Ws):
        """How far the hands have to go so that no arm runs through the trunk on its way to them, whichever way the elbow looks, and how deep the worst one is now."""
        b, n = self.b, self.n; need = np.zeros((n, 2, 3)); worst = 0.
        if self.g.get('touch') or self.g.get('exact') or self.g.get('rests') or self.g.get('between') or self.hand == 'lap': return need, worst
        for j, k in enumerate('LR'):
            if self.arm[k] in ('flat', 'on', 'head', 'hug') or k in self.g.get('fores', '') + self.g.get('elbs', ''): continue
            for i, w in enumerate(Ws):
                a, e, c = (w[q + k] for q in ('shoulder', 'elbow', 'wrist')); p = a + (e - a) * self.ARM[:, :1] + (c - e) * self.ARM[:, 1:]; d, nor = self.sunk(Ms[i], p, way=True); m = d.argmax(); worst = max(worst, d[m] * (1 if self.arm[k] != 'mix' or float(self.P[i]['fl' + k]) < .5 else 0))
                if d[m] > .004: line = c - a; t = (p[m] - a) @ line / (line @ line); need[i, j] = nor[m] * (d[m] + .02) / max(t, .35) * (1 - min(1, max(0, float(self.P[i]['fl' + k]))) if self.arm[k] == 'mix' else 1)
        if self.pair(Ws, *self.grasp) or self.joined_hands(Ws): need[:] = np.where((np.linalg.norm(need[:, :1], axis=2) >= np.linalg.norm(need[:, 1:], axis=2))[..., None], need[:, :1], need[:, 1:])
        if self.even: far = np.linalg.norm(need, axis=2).sum(0); need = need if far[0] >= far[1] else need[:, ::-1] * V(-1, 1, 1); need[:, 1] = need[:, 0] * V(-1, 1, 1)
        w0 = max(2, n // 12); ker = np.hanning(2 * w0 + 3)[1:-1]; ker /= ker.sum(); size = np.linalg.norm(need, axis=2); top = np.max([np.roll(size, j, 0) for j in range(-w0, w0 + 1)], 0); soft = lambda q: sum(ker[j + w0] * np.roll(q, j, 0) for j in range(-w0, w0 + 1)); way = soft(need); return soft(top)[..., None] * way / np.maximum(np.linalg.norm(way, axis=2, keepdims=True), 1e-4 + .3 * size.max()), worst

    def joined_hands(self, Ws):
        """Do the hands stay as far apart as they are, all the time? Then they hold one thing."""
        d = np.array([np.linalg.norm(w['gripL'] - w['gripR']) for w in Ws]); return np.ptp(d) < .03

    def tidy(self, live, seconds):
        """What is left to do when hands and weights are out of the body: elbows, knees and wrists turn smoothly, arms go round the trunk, and where an arm cannot, its hand makes way."""
        if self.sinking(seconds): live = self.run()
        best = None; push = self.push
        for r in range(4):
            if self.steady(live[0], live[1], seconds): live = self.run()
            need, worst = self.crossed(live[0], live[1])
            if best is None or worst < best[0] - .003: best = worst, live
            if worst < .008 or r == 3: break
            push = need if push is None else push + need; big = np.linalg.norm(push, axis=2, keepdims=True); push = push * np.minimum(1, .30 * self.S / np.maximum(big, 1e-9)); self.push = self.grounded(push.copy(), live[0], live[2], None, ()); self.held, self.palms = {}, {}; live = self.run()
        return best[1]

    def round_the_body(self, Ms, A, C, line, u, f):
        """The way of an elbow that stays out of the trunk, the head and the legs, as angles on top of the asked way u, about the line from the shoulder to the wrist. None if it does already.
        f: the asked way in a frame that goes along with the line."""
        b, n = self.b, self.n; far = np.linalg.norm(C - A, axis=1); x = (b.upper ** 2 - b.fore ** 2 + far ** 2) / (2 * far); r = np.sqrt(np.maximum(0, b.upper ** 2 - x ** 2)); share = self.ARM
        def arm(i, ways): e = A[i] + line[i] * x[i] + ways * r[i]; return (A[i] + (e - A[i])[:, None] * share[None, :, :1] + (C[i] - e)[:, None] * share[None, :, 1:]).reshape(-1, 3)
        now = np.array([self.sunk(Ms[i], arm(i, u[i][None])).max() for i in range(n)])
        if now.max() < .005: return None      # the middle of the arm: flesh gives way that much
        G = np.arange(-180, 180, 15.); side = np.cross(line, u); cost = np.zeros((n, len(G))); K = np.degrees(f); wrap = lambda q: (q + 180) % 360 - 180
        for i in range(n):
            off = wrap(G - K[i]); cost[i] = (off / 60) ** 2      # as little as it takes
            if max(now[(i + j) % n] for j in range(-3, 4)) > -.03: q = np.radians(off)[:, None]; d = self.sunk(Ms[i], arm(i, np.cos(q) * u[i] + np.sin(q) * side[i])).reshape(len(G), -1).max(1); cost[i] += (np.maximum(0, d + .014) / .012) ** 2
        jump = .35 * (wrap(G[:, None] - G[None]) / 15.) ** 2 * n / 40; best = np.zeros(len(G)); back = []
        for i in range(2 * n): t = best[:, None] + jump; back.append(t.argmin(0)); best = t.min(0) + cost[i % n]; best -= best.min()
        j = int(best.argmin()); path = np.zeros(2 * n, int)
        for i in range(2 * n - 1, -1, -1): path[i] = j; j = back[i][j]
        g = np.unwrap(np.radians(G[path[n // 2: n // 2 + n]])); g = np.roll(g, n // 2); g[: n // 2] += 2 * np.pi * np.round((g[n // 2] - g[n // 2 - 1]) / (2 * np.pi)) if n > 1 else 0
        w0 = max(1, n // 30); ker = np.hanning(2 * w0 + 3)[1:-1]; ker /= ker.sum(); g = sum(ker[j + w0] * np.roll(g, j) for j in range(-w0, w0 + 1)); return g - f

    def steady(self, Ms, Ws, seconds):
        """An elbow asked to look somewhere turns over at once when the line from the shoulder to the hand passes through that direction. So does a knee, and a hand whose thumb is asked to
        point along the forearm. Here such a turn takes its time: slowly where the hand goes slowly, quicker in a throw. And an elbow goes round the body, never through it.
        True if something was changed."""
        b, n = self.b, self.n; J = b.rig.joints; dt = seconds / n; found, palms = {}, {}; same = self.even or self.level(); after = lambda q: np.roll(q, -1, 0)
        def calm(T, W, r, speed, fixed=None, limits=(.4, .7, 12, 12), first=None):
            """A line T of angles, in radians, that ends W further in every loop: the least smoothing that keeps a point r beside the axis from flying off."""
            f = T - W * np.arange(n) / n + (0 if first is None else first); best = None; q = (r + after(r)) / 2; way = np.max([np.roll(speed, i) for i in (-1, 0, 1)], 0); v0, v1, a0, a1 = limits
            def over(g): s_ = np.diff(np.concatenate([g, g[:1]])) + W / n; return max((np.abs(s_) * q / dt - v0 - v1 * way).max() / 2, ((np.abs(s_ - np.roll(s_, 1)) * r) / dt ** 2 - np.minimum(a0 + a1 * way ** 2, 650 * r)).max() / 50)      # and never there and back at once, in a throw either
            if over(f) <= 0: return first
            for w0 in range(1, max(3, n // 6) + 1):
                ker = np.hanning(2 * w0 + 3)[1:-1]; ker /= ker.sum(); g = sum(ker[j + w0] * np.roll(f, j) for j in range(-w0, w0 + 1)); g = g if fixed is None else g * (1 - fixed) + f * fixed; left = over(g)
                if best is None or left < best[0] - 1e-4: best = left, g - f
                if left <= 0: break
            return best[1] + (0 if first is None else first)
        def transport(line, u, good):
            """How far u turns about the line, from the first pose on and once round, besides what the line itself does. good: the side by which it goes when it turns nearly half round."""
            step = np.zeros(n)
            for i in range(n):
                j = (i + 1) % n; x = np.cross(line[i], line[j]); v = rot(unit(x), np.degrees(np.arccos(np.clip(line[i] @ line[j], -1, 1)))) @ u[i] if np.linalg.norm(x) > 1e-6 else u[i]
                step[i] = np.arctan2(np.cross(v, u[j]) @ line[j], v @ u[j])
                if abs(step[i]) > 2 and rot(line[j], np.degrees(step[i] / 2)) @ v @ good(i) < 0: step[i] -= np.copysign(2 * np.pi, step[i])
            while abs(step.sum()) > np.pi * 1.2: i = np.abs(step).argmax(); step[i] -= np.copysign(2 * np.pi, step.sum())      # never once round
            return np.concatenate([[0], np.cumsum(step)])
        for what, a, m, c, bone in (('hands', 'shoulder', 'elbow', 'wrist', 'upper'), ('feet', 'hip', 'knee', 'ankle', 'thigh')):
            for sd, k in SIDES[:1] if same else SIDES:
                if what == 'hands' and (self.arm[k] == 'head' or k in self.g.get('fores', '') + self.g.get('elbs', '')): continue
                A, B, C = (np.array([w[q + k] for w in Ws]) for q in (a, m, c)); line = C - A; line /= np.linalg.norm(line, axis=1)[:, None]; R = Ms[:, J.index(bone + k), :, :3]; speed = np.linalg.norm(after(C - A) - (C - A), axis=1) / dt
                rest = b.p[m + k] - b.p[a + k]; f = Z - unit(rest) * (Z @ unit(rest)); u = R @ unit(f) * (-1 if what == 'hands' else 1); u = u - line * (u * line).sum(1)[:, None]; e = B - A; e = e - line * (e * line).sum(1)[:, None]; r = np.linalg.norm(e, axis=1).clip(.05)
                u = np.where((np.linalg.norm(u, axis=1) < .5)[:, None] & (r > .10)[:, None], e, u); u /= np.linalg.norm(u, axis=1)[:, None]      # the front of the bone tells it, even of a straight leg; in a leg that is folded all the way it points along the line, and the knee itself tells it
                T = transport(line, u, lambda i: Ws[i]['pose']['chest'] @ V(sd, -.3, -.3) if what == 'hands' else Ws[i]['pose']['pelvis'] @ V(.3 * sd, .5, 1))      # elbows go by the outside, knees by the front
                first = self.round_the_body(Ms, A, C, line, u, T[:-1] - T[-1] * np.arange(n) / n) if what == 'hands' and not self.g.get('touch') else None
                by = first if what == 'hands' and self.arm[k] == 'fk' and first is None else calm(T[:-1], T[-1], r, speed, first=first)
                if by is not None: found[what, k] = np.array([rot(line[i], np.degrees(by[i])) @ u[i] for i in range(n)])
                if what == 'hands' and self.arm[k] in ('ik', 'mix') and not self.g.get('shaft') and not self.g.get('round'):      # a forearm never turns by the back of the hand: from 0 (palm up) to 180 it goes by 90
                    down = np.array([min(1, max(0, float(p['fl' + k]) / .9)) for p in self.P]) if self.arm[k] == 'mix' else None; T = np.radians([w['twist' + k] for w in Ws]); by = calm(T, 2 * np.pi * self.around_.get(k, 0), np.full(n, .05), speed, down, (.6, .17, 8, 2))
                    if by is not None: palms[k] = np.array([rot(unit(w['wrist' + k] - w['elbow' + k]), np.degrees(by[i]) * (-1 if k == 'L' else 1)) @ Ms[i, J.index('grip' + k), :, :3] @ b.p['gripR' + k].T for i, w in enumerate(Ws)])
                if what == 'hands' and (self.arm[k] == 'on' or self.arm[k] == 'ik' and self.g.get('shaft')):      # the knuckles go round a handle that points along the forearm for a moment
                    Q = Ms[:, J.index('grip' + k), :, :3]; line, u = Q[:, :, 0], Q[:, :, 1]
                    T = transport(line, u, lambda i: unit(Ws[i]['pose']['hands'][k][2])); by = calm(T[:-1], T[-1], np.full(n, .09), speed)
                    if by is not None: palms[k] = np.array([rot(line[i], np.degrees(by[i])) @ Q[i] @ b.p['gripR' + k].T for i in range(n)])
                if what == 'hands' and self.arm[k] == 'ik' and self.g.get('round') and not self.g.get('fingers'):      # on a ball, fingers that go on from the forearm turn over at once when it points straight at the ball
                    grips = np.array([[w['gripL'], w['gripR']] for w in Ws]); out_ = grips[:, 'LR'.index(k)] - grips.mean(1); line = out_ / np.linalg.norm(out_, axis=1)[:, None]; Q = Ms[:, J.index('grip' + k), :, :3] @ b.p['gripR' + k].T; u = Q @ b.p['gripR' + k][:, 1]; u = u - line * (u * line).sum(1)[:, None]; u /= np.linalg.norm(u, axis=1)[:, None]
                    T = transport(line, u, lambda i: V(0, 1, 0) + Ws[i]['pose']['chest'] @ Z); by = calm(T[:-1], T[-1], np.full(n, .09), speed)
                    if by is not None: palms[k] = np.array([rot(line[i], np.degrees(by[i])) @ Q[i] for i in range(n)])
        if same: F_ = np.diag([-1., 1, 1]); found.update({(what, 'R'): v * V(-1, 1, 1) for (what, _), v in list(found.items())}); palms.update({'R': F_ @ v @ F_ for v in [*palms.values()]})
        self.held, self.palms = found, palms; return bool(found or palms)

    grasp = False, ()      # whether both hands hold one thing, and which hands hold something: what clear_run() was told
    even = False      # True: whatever is corrected on one side is corrected on the other side too
    def level(self):
        """Is the movement written the same for the left and for the right side?"""
        same = lambda p: all(np.allclose(p[k], p[k[:-1] + 'R']) for k in p if k[-1] == 'L' and k[:-1] + 'R' in p) and not any(p[k] for k in ('side', 'twist', 'pside', 'pturn', 'turn', 'look', 'tilt')) and not p['hip'][0]
        return self.arm['L'] == self.arm['R'] and self.leg['L'] == self.leg['R'] and all(map(same, self.P))

    @staticmethod
    def uneven(Ws):
        """How far the left arm is from the mirror image of the right one."""
        return max(np.linalg.norm(w[j + 'L'] * V(-1, 1, 1) - w[j + 'R']) for w in Ws for j in ('elbow', 'grip'))

    def pair(self, Ws, two, held):
        """Do both hands hold the same thing? Then they move together."""
        if two and not held or self.g.get('round') or self.g.get('shaft'): return True
        if not hasattr(self, 'joined'): self.joined = self.arm['L'] == self.arm['R'] == 'ik' and all(np.allclose(p['hL'], p['hR']) for p in self.P) and min(np.linalg.norm(w['gripL'] - w['gripR']) for w in Ws) < .17
        return self.joined

    def room(self, Ms, bars, prop, held):
        """How far what the hands hold is above the floor: what goes out of the body does not go into the floor."""
        out = np.full((self.n, 2), 9.); J = self.b.rig.joints
        if prop is not None:
            for j, k in enumerate('LR'):
                if k in held or not held: out[:, j] = [max(0, (prop @ M[J.index('grip' + k)][1, :3]).min() + M[J.index('grip' + k)][1, 3] if held else prop[:, 1].min() + bar[1]) for M, bar in zip(Ms, bars)]
        return out

    def grounded(self, need, Ms, bars, prop, held):
        """What goes out of the body does not go into the floor, and a forearm that lies there stays on it."""
        need[:, :, 1] = np.maximum(need[:, :, 1], -self.room(Ms, bars, prop, held))
        for j, k in enumerate('LR'):
            if k in self.g.get('fores', ''): need[:, j, 1] = 0
            if self.arm[k] == 'mix' and self.g.get('palm'): need[:, j] *= np.array([1 - min(1, max(0, float(p['fl' + k]))) for p in self.P])[:, None]      # and a hand that lies there does not slide
        return need

    def clear_run(self, prop=None, held=(), two=False, more=None):
        """clear_near, and where that leaves something inside the body, clear_far. more(Ms, Ws, bars) gives what else hangs on the hands."""
        self.grasp = two, held; Ms, Ws, bars = self.clear_near(prop, held, two); free = [k for k in 'LR' if self.arm[k] not in ('flat', 'on', 'head', 'hug')]
        if not free or self.g.get('touch') or self.g.get('exact') or self.g.get('rests') or self.g.get('between'): return Ms, Ws, bars
        old = self.push; best = Ms, Ws, bars; left = self.exits(*best, prop, held, two, more)[0].max()
        if left < .012: return best
        for start in ((None,) if old is None else (None, old)):      # from the beginning, and on top of what the first way found
            self.push = start; now = self.run() if start is None else (Ms, Ws, bars); way = None
            for r in range(6):
                deep, D, W, way = self.exits(*now, prop, held, two, more, way); m = deep.max()
                if m < left - .002: left, best = m, now
                if m < .006: break
                w0 = max(2, round(self.n / 16)) if not self.g.get('fast') else max(1, round(self.n / 26)); top = np.max([np.roll(D, j, 0) for j in range(-w0, w0 + 1)], 0); ker = np.hanning(2 * w0 + 3)[1:-1]; ker /= ker.sum(); soft = lambda q: sum(ker[j + w0] * np.roll(q, j, 0) for j in range(-w0, w0 + 1)); W = soft(W); W = W / np.maximum(np.linalg.norm(W, axis=2, keepdims=True), .5); need = soft(top)[..., None] * W      # a way that turns over turns gently
                need = self.grounded(need, now[0], now[2], prop, held)
                self.push = need if self.push is None else self.push + need; big = np.linalg.norm(self.push, axis=2, keepdims=True); self.push = self.push * np.minimum(1, .24 * self.S / np.maximum(big, 1e-9)); now = self.run()
            if left < .012: break
        return best

    def arm_skin(self, k):
        """Hand and forearm, without the elbow."""
        b = self.b; J = b.rig.joints; key = 'arm_skin' + k
        if key not in b.__dict__:
            own = b.rig.weight.argmax(1); q = b.rig.rest; e = b.p['elbow' + k]; m = np.isin(own, [j for j, n in enumerate(J) if n == 'grip' + k or n.startswith('fore') and n.endswith(k)]) & (np.linalg.norm(q - e, axis=1) > .07); setattr(b, key, Part(b.rig, np.nonzero(m)[0][::47]))
        return getattr(b, key)

    @staticmethod
    def nearest(pts, q, r=.14):
        """The point of the skin nearest to each point, looked for only where one can be closer than r. None if there is no skin there."""
        c = np.nonzero(((q > pts.min(0) - r) & (q < pts.max(0) + r)).all(1))[0]
        if not len(c): return None
        n = q[c]; return c[((pts ** 2).sum(1)[:, None] + (n ** 2).sum(1) - 2 * pts @ n.T).argmin(1)]

    def exits(self, Ms, Ws, bars, prop, held, two, more, way=None):
        """For every key and hand: how deep something is inside the body, how far it has to go to get out, and which way.
        The way is chosen once for the whole movement (way: which one of the list), so nothing jumps from one side of a leg to the other."""
        b, n = self.b, self.n; J = b.rig.joints; body = skin_part(b, ('pelvis', 'chest', 'neck', 'head', 'thigh', 'shin'), 6); own, out = b.own[b.body_at], b.outward[b.body_at]; rng = max(1, n // 24); keys = list(range(0, n, rng)); both = self.pair(Ws, two, held)
        extra = more(Ms, Ws, bars, keys) if more else {}; deep, D, W, jobs = np.zeros((n, 2)), np.zeros((n, 2)), np.zeros((n, 2, 3)), []; dirs = {}
        for i in keys:
            M = Ms[i]; C = Ws[i]['pose']['chest']; w = Ws[i]; q = nor = None; mid = (w['shoulderL'] + w['shoulderR']) / 2; line = unit(mid - w['hips']); f = C @ Z; f = unit(f * V(0, 1, 1)) if abs(f[0]) < .9 else f; down = -C @ Y
            for j, k in enumerate('LR'):
                if self.arm[k] in ('flat', 'on', 'head'): continue
                x = X * (-1 if k == 'L' else 1); g = w['grip' + k] - w['hips']; rad = g - line * max(0, g @ line); rad = unit(rad) if np.linalg.norm(rad) > .02 else f
                if self.arm[k] == 'hang' and not self.g.get('free'): d = [Z]
                elif self.hand == 'lap': d = [self.ways[i]]
                elif both: d = [f, unit(f + .5 * down), unit(f - .5 * down), Z, unit(Z + .5 * Y), unit(Z - .6 * Y)]
                else: d = [x, unit(x + f), unit(.5 * x + f), f, rad, unit(x + Z), unit(x - f), unit(f + .5 * down), unit(x + .5 * down)]
                dirs[i, j] = d = np.array(d); pts = [extra[i][j]] if i in extra else []
                if prop is not None and (k in held or not held): pts.append(prop @ M[J.index('grip' + k)][:, :3].T + M[J.index('grip' + k)][:, 3] if held else prop + bars[i])
                arm = self.arm_skin(k); pts.append(arm.pose(M)); give = np.concatenate([np.zeros(sum(map(len, pts[:-1]))), np.full(arm.n, .016)]); pts = np.concatenate(pts)      # an arm may rest on the body
                if q is None: q = body.pose(M); nor = np.einsum('kij,kj->ki', M[own][:, :, :3], out)
                at = self.nearest(pts, q)
                if at is None: continue
                v = q[at] - pts; far = np.linalg.norm(v, axis=1); along = (v * nor[at]).sum(1); along = along - give; m = (along > .55 * far - give) & (far < .14) & (b.soft[at] < .5) & (along > .006)
                if self.arm[k] == 'fk' and self.P[0]['eb' + k] > 125 and self.P[0]['u' + k][1] > .3: m &= ~b.skull[at]
                if not m.any(): continue
                deep[i:i + rng, j] = along[m].max() - .004; P = pts[m]; P = P[:: max(1, len(P) // 24)]; R = q[None] - P[:, None]; t = np.einsum('pqc,dc->dpq', R, d); side = (R ** 2).sum(2)[None] - t ** 2; jobs.append((i, j, np.maximum(0, np.where((side < .024 ** 2) & (t > 0), t, 0).max(2) - give[m][:: max(1, m.sum() // 24)][:len(P)]).max(1)))
        hands = ((0, 1),) if both or self.even else ((0,), (1,)); way = dict(way or {})
        for js in hands:
            mine = [go for _, j, go in jobs if j in js]
            if mine and js[0] not in way:
                cost = np.max(mine, 0); like = [1, 1, 1.05, 1.02, 1.1, 1.05] if both else [1, 1, 1, 1, 1, 1, 1.4, 1.1, 1.1]; best = int((cost * like[:len(cost)]).argmin()); way.update({j: best for j in js})
        for i, j, go in jobs: D[i:i + rng, j] = go[way[j]] + .006
        for (i, j), d in dirs.items(): W[i:i + rng, j] = d[way.get(j, 0)]
        if both or self.even: D[:] = D.max(1, keepdims=True)
        if both: W[:, 1] = W[:, 0]
        return deep, D, W, way

    def clear_near(self, prop=None, held=(), two=False):
        """Runs, then moves hands and weights that ended up inside the body to its surface, and runs again."""
        b, n = self.b, self.n; Ms, Ws, bars = self.run()
        for _ in range(2):
            if self.wider(Ws): Ms, Ws, bars = self.run()
        if self.ease(Ws): Ms, Ws, bars = self.run()
        J = b.rig.joints; body = skin_part(b, ('pelvis', 'chest', 'neck', 'head', 'thigh', 'shin'), 6); hand = {k: skin_part(b, ('grip' + k, 'fore1' + k), 47) for k in 'LR'}
        if not hasattr(b, 'outward'):
            q, t = b.rig.rest, b.rig.tri; f = np.cross(q[t[:, 1]] - q[t[:, 0]], q[t[:, 2]] - q[t[:, 0]]); m = np.zeros_like(q); [np.add.at(m, t[:, c], f) for c in range(3)]; b.outward = m / np.maximum(np.linalg.norm(m, axis=1), 1e-12)[:, None]; b.own = b.rig.weight.argmax(1)
            own = b.own; keep = np.array([any(J[o].startswith(x) for x in ('pelvis', 'chest', 'neck', 'head', 'thigh', 'shin')) for o in range(len(J))]); b.body_at = np.nonzero(keep[own])[0][::6]; c = q[b.body_at]; raw = b.outward.copy()
            for i, v in enumerate(b.body_at): near = b.body_at[(np.abs(c - c[i]).max(1) < .035) & (own[b.body_at] == own[v])]; m = raw[near].sum(0); b.outward[v] = m / max(np.linalg.norm(m), 1e-9)      # the creases between muscles face every way
            up = [J.index('upper' + k) for k in 'LR']; b.soft = np.where((b.rig.weight[b.body_at][:, up].sum(1) > .04) | (np.minimum(*[np.linalg.norm(q[b.body_at] - b.p['shoulder' + k], axis=1) for k in 'LR']) < .085), 1., 0.)     # the shoulder gives way to the arm
        b.skull = np.isin(b.own[b.body_at], [o for o, x in enumerate(J) if x.startswith(('head', 'neck'))]); behind = {k: self.arm[k] == 'fk' and self.P[0]['eb' + k] > 125 and self.P[0]['u' + k][1] > .3 for k in 'LR'}      # hands on the head stay there
        own, out = b.own[b.body_at], b.outward[b.body_at]; both = self.pair(Ws, two, held); rng = max(1, n // 36)
        leg = np.array([(-1 if J[o].endswith('L') else 1) if J[o].startswith(('thigh', 'shin')) else 0 for o in own])      # between: hands that pass between the legs are never sent to the outside of a thigh
        for r in range(7 if both else 4):
            need = np.zeros((n, 2, 3))
            for i in range(0, n, rng):
                M = Ms[i]; q = body.pose(M); nor = np.einsum('kij,kj->ki', M[own][:, :, :3], out); inner = np.nonzero(nor[:, 0] * leg <= 0)[0] if self.g.get('between') else None
                for j, k in enumerate('LR'):
                    if self.arm[k] in ('flat', 'on', 'head'): continue
                    pts = hand[k].pose(M); slack = np.full(len(pts), .005)
                    if prop is not None and (k in held or not held) and not self.g.get('rests'): w = prop @ M[J.index('grip' + k)][:, :3].T + M[J.index('grip' + k)][:, 3] if held else prop + bars[i]; pts = np.concatenate([pts, w]); slack = np.concatenate([slack, np.full(len(w), .004)])
                    at = self.nearest(pts, q if inner is None else q[inner])
                    if at is None: continue
                    if inner is not None: at = inner[at]
                    v = q[at] - pts; far = np.linalg.norm(v, axis=1); along = (v * nor[at]).sum(1); deep = np.where((along > .55 * far) & (far < .13) & (b.soft[at] < .5) & ~(behind[k] & b.skull[at]), along - slack, 0); m = deep.argmax()
                    if deep[m] > 0: need[i:i + rng, j] = nor[at[m]] * (deep[m] + .002) if self.arm[k] != 'hang' or self.g.get('free') else V(0, 0, deep[m] + .002)
                if both and need[i].any() and 'hang' not in self.arm.values():
                    v = need[i][np.linalg.norm(need[i], axis=1).argmax()].copy(); deep = np.linalg.norm(v); v[0] = 0; front = Ws[i]['pose']['chest'] @ Z; front = unit(V(0, front[1], front[2])); front = unit(V(0, max(front[1], -.3), front[2])); v = self.ways[i] * deep if self.hand == 'lap' else unit(.6 * v + deep * front) * max(deep, .02) if v @ front > -.3 * deep else v; need[i:i + rng] = v
            if self.even and not both: far = np.linalg.norm(need, axis=2).sum(0); need = need if far[0] >= far[1] else need[:, ::-1] * V(-1, 1, 1); need[:, 1] = need[:, 0] * V(-1, 1, 1)
            worst = np.linalg.norm(need, axis=2).max(1)
            if worst.max() < .005: break
            if self.hand == 'w' and not self.g.get('shaft'):
                for j, k in enumerate('LR'):
                    if self.arm[k] == 'ik': need[:, j] = need[np.linalg.norm(need[:, j], axis=1).argmax(), j]
            w0 = max(2, round(n / 15)) if not self.g.get('fast') else max(1, round(n / 26)); ker = np.hanning(2 * w0 + 3)[1:-1]; ker /= ker.sum(); need = sum(ker[j + w0] * np.roll(need, j, 0) for j in range(-w0, w0 + 1)) * 1.15
            need = self.grounded(need, Ms, bars, prop, held)
            self.push = need if self.push is None else self.push + need; big = np.linalg.norm(self.push, axis=2, keepdims=True); self.push = self.push * np.minimum(1, (.20 if both else .12) * self.S / np.maximum(big, 1e-9)); Ms, Ws, bars = self.run()
        return Ms, Ws, bars

