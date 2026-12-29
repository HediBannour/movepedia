"""Skis, skates, boards, helmets, hulls: rigid things that go with a foot, a head or the water. Written for Movepedia."""
import numpy as np
import lib, shapes
from body import V, X, Y, Z, unit, pitch, yaw, roll
from gear import DARK, FRAME, RUBBER, STEEL, STRAP, WOOD
from shapes import Mesh, ball, beam, rounded_box, torus, tube

def loft(mesh, rings, color, caps=True):
    """A smooth skin through closed rings of the same number of points."""
    R = np.asarray(rings, float); n, k = R.shape[:2]; P = R.reshape(-1, 3); a = np.arange(n - 1)[:, None] * k + np.arange(k); b = np.arange(n - 1)[:, None] * k + (np.arange(k) + 1) % k
    tri = np.concatenate([np.stack([a, b, a + k], -1).reshape(-1, 3), np.stack([b, b + k, a + k], -1).reshape(-1, 3)])
    if caps: P = np.concatenate([P, R[0].mean(0)[None], R[-1].mean(0)[None]]); j = np.arange(k); j1 = (j + 1) % k; tri = np.concatenate([tri, np.stack([j1, j, np.full(k, n * k)], 1), np.stack([(n - 1) * k + j, (n - 1) * k + j1, np.full(k, n * k + 1)], 1)])
    f = np.cross(P[tri[:, 1]] - P[tri[:, 0]], P[tri[:, 2]] - P[tri[:, 0]]); c = P.mean(0)
    if ((P[tri].mean(1) - c) * f).sum() < 0: tri = tri[:, ::-1]; f = -f
    N = np.zeros_like(P); [np.add.at(N, tri[:, q], f) for q in range(3)]; mesh.add(P, N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12), tri, color)
def plank(mesh, line, w, t, color, k=12):
    """A thin board along (height, z, share of the width) points: skis, decks, surfboards."""
    a = np.linspace(0, 2 * np.pi, k, endpoint=False); s = lambda q: np.sign(q) * abs(q) ** .45
    loft(mesh, [[[s(np.cos(q)) * w / 2 * max(u, .02), y + s(np.sin(q)) * t / 2, z] for q in a] for y, z, u in line], color)
def hull(mesh, half, wide, deep, deck, color, y=0., k=20, n=17, blunt=.62):
    """A boat: two sharp ends, a round bottom and a deck."""
    a = np.linspace(0, 2 * np.pi, k, endpoint=False); z = np.sin(np.linspace(-np.pi / 2, np.pi / 2, n)) * half; u = np.maximum(1 - (z / half) ** 2, .0004) ** blunt
    loft(mesh, [[[np.cos(q) * wide / 2 * w, y + (np.sin(q) * (deck if np.sin(q) > 0 else deep)) * (.45 + .55 * w) + .10 * (1 - w) * 1., d] for q in a] for d, w in zip(z, u)], color)

RED, SHELL, SNOW, ICE = 0xC2553F, 0x2F353B, 0xEDF2F5, 0xDCEAF1
def boot(m, y=0., color=SHELL): rounded_box(m, [0, y + .046, .008], [.126, .096, .322], .040, color)
def _ski(long, w, tip, tail, color, shell):
    def f(m):
        plank(m, [(-.004 + tail * .02, -tail, .5), (-.008, -tail + .05, .92), (-.008, -.10, .82), (-.008, .20, .80), (-.008, tip - .22, 1), (.002, tip - .10, .92), (.030, tip - .03, .62), (.052, tip, .16)], w, .014, color)
        if shell: boot(m); rounded_box(m, [0, .012, .175], [.080, .032, .05], .01, STEEL); rounded_box(m, [0, .018, -.170], [.075, .046, .06], .01, STEEL)
        else: rounded_box(m, [0, .002, .070], [.052, .010, .07], .004, DARK)
    return lambda: shapes.make(f)
def _inline(m):
    boot(m); rounded_box(m, [0, -.012, .0], [.082, .024, .285], .008, STEEL)
    for s in (-1, 1): rounded_box(m, [s * .017, -.042, .0], [.006, .046, .262], .002, STEEL)
    for z in (-.118, -.040, .038, .116): tube(m, [-.012, -.064, z], [.012, -.064, z], .038, 0xE7ECEF); tube(m, [-.014, -.064, z], [.014, -.064, z], .016, RED)
def _ice(m):
    boot(m); [tube(m, [0, -.040, z], [0, .0, z], .011, STEEL) for z in (-.105, .085)]; rounded_box(m, [0, -.050, .005], [.010, .020, .345], .003, STEEL)
    plank(m, [(-.050, -.18, .5), (-.064, -.165, 1), (-.064, .150, 1), (-.055, .178, .9), (-.040, .190, .5)], .0045, .022, 0xF4F7F8, 8)
def _skateboard(m):
    plank(m, [(.050, -.415, .30), (.044, -.395, .82), (.008, -.305, 1), (0, -.26, 1), (0, .26, 1), (.008, .305, 1), (.044, .395, .82), (.050, .415, .30)], .205, .013, WOOD, 14); plank(m, [(.057, -.41, .28), (.051, -.39, .79), (.0145, -.302, .97), (.007, -.26, .97), (.007, .26, .97), (.0145, .302, .97), (.051, .39, .79), (.057, .41, .28)], .200, .004, DARK, 14)
    for z in (-.215, .215): beam(m, [0, -.045, z], [0, -.006, z], .055, .075, STEEL); tube(m, [-.085, -.052, z], [.085, -.052, z], .009, STEEL); [tube(m, [s * .100 - .016, -.052, z], [s * .100 + .016, -.052, z], .027, 0xE9DFC8) for s in (-1, 1)]
def _helmet(m):
    a = np.linspace(0, 2 * np.pi, 28, endpoint=False); T = np.radians(np.linspace(0, 104, 12)); loft(m, [[[np.sin(t) * np.cos(q) * .100, np.cos(t) * .118, np.sin(t) * np.sin(q) * .126] for q in a] for t in np.maximum(T, .03)], RED, caps=False); loft(m, [[[r * np.cos(q) * .102, np.cos(T[-1]) * .118 + y, r * np.sin(q) * .128] for q in a] for r, y in ((.97, .014), (1.03, .010), (1.03, -.010), (.97, -.010))], DARK, caps=False)
lib.HELD.update({'ski-alpine': _ski(1.7, .078, .88, .78, 0x2F6FA8, True), 'ski-nordic': _ski(1.95, .050, 1.02, .92, RED, False), 'skate-inline': lambda: shapes.make(_inline), 'skate-ice': lambda: shapes.make(_ice), 'skateboard': lambda: shapes.make(_skateboard), 'helmet': lambda: shapes.make(_helmet),
                 'hula-hoop': lambda: shapes.make(lambda m: torus(m, [0, 0, 0], [0, 1, 0], .49, .0125, RED, 64, 10))})
SOLE = {'skate-inline': .102, 'skate-ice': .078, 'ski-alpine': .017, 'ski-nordic': .017}      # height of the foot above the ground

def edge(h=0., half=0.):
    """For leg='on': the sole h above the ground, the foot leaning inwards by sw degrees on the edge of what is under it, half its width."""
    def step(k, r, p):
        sd = 1 if k == 'R' else -1; S = p['S']; a = np.radians(r); q = np.radians(sd * p['fo' + k]); on, side = V(np.sin(q), 0, np.cos(q)), V(np.cos(q), 0, -np.sin(q)); up = V(0, np.cos(a), 0) - sd * np.sin(a) * side      # it leans around the way in which it glides, which stays level
        return V(sd * p['fw' + k] * 1.82 * S, abs(np.sin(a)) * half + p['fy' + k] * S, p['fz' + k] * S) + up * h, up, on * np.cos(q) - np.cross(up, on) * np.sin(q)
    return step
def under_feet(name, sides='LR', cuff=.62, color=SHELL):
    """Skates or skis that turn with the foot, and the top of the boot round the shin."""
    def g_(g):
        for k in sides:
            g.carry(name, lambda i, k=k: (g.M[i][g.J.index('foot' + k)][:, :3], g.sole(k, i)))
            if cuff: g.move(0, .128, .128, color, lambda i, k=k: g.limb(k, 1.0, 0, i), lambda i, k=k: g.limb(k, cuff, -.004, i)); g.move(0, .134, .134, STRAP, lambda i, k=k: g.limb(k, cuff + .10, -.004, i), lambda i, k=k: g.limb(k, cuff + .16, -.004, i))
    return g_
def toe_skis(name='ski-nordic', give=.22):
    """Skis that are held by the toes: they stay nearly flat while the heel comes up."""
    def g_(g):
        for k in 'LR':
            def way(i, k=k): F = g.M[i][g.J.index('foot' + k)][:, :3]; f = F @ Z; up = float(np.degrees(np.arcsin(np.clip(-f[1], -1, 1)))); flat = unit(V(f[0], 0, f[2])); a = np.arctan2(flat[0], flat[2]); toe = g.sole(k, i, 0, .078); most = np.degrees(np.arcsin(np.clip((toe[1] - .015) / .85, 0, 1))); R = yaw(np.degrees(a)) @ pitch(min(give * max(0, up), most)); return R, toe - R @ V(0, 0, .070)      # its tip stays on the snow
            g.carry(name, way); g.move(0, .118, .118, SHELL, lambda i, k=k: g.limb(k, 1.0, 0, i), lambda i, k=k: g.limb(k, .80, -.004, i))
    return g_
def helmet(g): g.carry('helmet', lambda i: (g.M[i][g.J.index('head')][:, :3], g.bone('head', g.b.p['neck'] + V(0, .205, .052) * g.S, i)))
def sheet(color=SNOW, wide=1.8, long=2.8, tracks=()):
    def g_(g): g.box([0, -.002, 0], [wide, .008, long], color, .003); [g.box([x, .0022, 0], [w, .002, long], 0xC9D6DE, .0008) for x, w in tracks]
    return g_
def all_(*things): return lambda g: [t(g) for t in things if t]
