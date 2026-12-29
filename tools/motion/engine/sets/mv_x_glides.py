"""Skates, skis, boards, paddles, wheels, hands on the floor: movements that glide or roll, written for Movepedia."""
from lib import *
from extra import *
from things import *
from route import mix, soft
from gear import BLUE, DARK, PAD, RUBBER, STEEL, WOOD
from mistakes import M, TEMPO, add, each, half, num, put
from sets.mv_a_yoga import NECK, SHRUG
from sets.mv_d_gymnastics import HSB, HSM, BANANA, BENT, SHI
from sets.m_core import matf
from sets.r_cardio import GB, SAD, CR, bike, both, cos, cycle, foot, sin, track
from sets.mv_w_locomotion import LOOKF, FOLDED, KNEEIN, STIFFL, floor_goes, limb

def way(q, pts):
    """A round smooth curve through (moment, value) that never overshoots."""
    q = q % 1; n = len(pts); T = [t for t, _ in pts]; Y_ = [v for _, v in pts]; at = lambda j: (T[j % n] + j // n, Y_[j % n]); j = max([k for k in range(n) if T[k] <= q + 1e-9] or [-1])
    def slope(k): (a, u), (b, v), (c, w) = at(k - 1), at(k), at(k + 1); d, e = (v - u) / (b - a), (w - v) / (c - b); return 0. if d * e <= 0 else 2 * d * e / (d + e)
    (a, u), (b, v) = at(j), at(j + 1); h = b - a; s = (q - a) / h; m0, m1 = slope(j), slope(j + 1); return float((1 + 2 * s) * (1 - s) ** 2 * u + s * (1 - s) ** 2 * h * m0 + s * s * (3 - 2 * s) * v + s * s * (s - 1) * h * m1)
TALLS = M('tall', 'Standing too tall', 'knees', 'side', add(1, 1, drop=-.045)); BACKW = M('back', 'Weight on the heels', 'torso', 'side', add(1, 1, lean=-20, hip=(0, 0, -.07)))
# --- skates: the leg pushes out to the side, the other one glides
def skating(w, back, lean, drop, h, swing, eb=(54, 26), sway=.075, lift=.09, roll_=24, amid=8):
    def leg(q): return dict(fw=way(q, [(0, .0), (.22, .045), (.40, .115), (.60, w), (.80, .46 * w), (.95, .02)]) / 1.82, fz=way(q, [(0, .12), (.30, .06), (.60, -back), (.76, -back * 1.35), (.94, .08)]), fy=way(q, [(0, 0), (.48, 0), (.62, .023), (.78, lift), (.95, .01)]), fo=way(q, [(0, 2), (.30, 5), (.60, 27), (.80, 14), (.95, 3)]), fp=way(q, [(0, 0), (.48, 0), (.62, 10), (.76, 26), (.95, 0)]), sw=way(q, [(0, -4), (.25, 0), (.60, roll_), (.80, roll_ * .5), (.95, -2)]))
    a = lambda q: dict(u=(.26, -1, float(np.tan(np.radians(amid + swing * cos(q - .58))))), eb=eb[0] + eb[1] * cos(q - .58))
    return lambda p: {**both({**leg(p + .5), **a(p + .5)}, {**leg(p), **a(p)}), 'hip': (sway * sin(p), 0, -.03), 'drop': drop - h / 1.82 - .012 * cos(2 * p), 'lean': lean, 'pside': -3 * sin(p), 'side': -3 * sin(p), 'twist': -6 * cos(p - .58), 'pturn': 3 * cos(p - .58)}
SKB = dict(kn=(.14, .1, 1), el=(.35, 0, -1), tw=80, nod=-10); SKC = dict(leg='on', rig='palm', camera=(.8, .16, 1)); NARROW = M('narrow', 'Pushing straight back', 'feet', 'back', each(lambda k, x: k.update(fwL=min(num(k['fwL']), .05), fwR=min(num(k['fwR']), .05))))
cycle('Inline Skating', 'g q.9 ab.8 ad.6 ca.5 co.4 lb.4', skating(.40, .22, 30, .115, .102, 34), 1.9, N=20, base=SKB, step=edge(.102), gear=all_(under_feet('skate-inline'), helmet, floor_goes((0, 2.4))), wrong=[TALLS, NARROW, FOLDED], **SKC)
cycle('Ice Skating Stride', 'g q.9 ab.9 ad.7 lb.5 co.5', skating(.50, .20, 50, .190, .078, 52, (40, 22), .10, .07, 30, 4), 2.0, N=20, base={**SKB, 'nod': -24}, step=edge(.078), gear=all_(sheet(ICE), under_feet('skate-ice'), floor_goes((0, 3.0))), wrong=[TALLS, NARROW, FOLDED], **SKC)
# --- skis
def nordic(p):
    leg = lambda q: dict(fz=way(q, [(0, .30), (.20, .22), (.34, .02), (.50, -.42), (.62, -.52), (.80, -.10)]), fy=way(q, [(0, 0), (.48, 0), (.62, .055), (.80, .012), (.92, 0)]) + .017, fp=way(q, [(0, 0), (.30, 2), (.48, 36), (.60, 46), (.78, 14), (.93, 0)]), fw=.055)
    a = lambda q: dict(u=(.24, -1, float(np.tan(np.radians(way(q, [(0, 56), (.22, 26), (.40, -22), (.52, -44), (.76, 14)]))))), eb=way(q, [(0, 58), (.20, 70), (.38, 30), (.52, 6), (.76, 40)]))
    return {**both({**leg(p), **a(p + .5)}, {**leg(p + .5), **a(p)}), 'drop': .058 + .014 * cos(2 * p - .1), 'lean': 20 + 3 * cos(2 * p), 'twist': 8 * cos(p), 'pturn': -5 * cos(p), 'pside': 1.5 * sin(p), 'hip': (0, 0, .03)}
def ski_poles(tip, long=1.42, start=(.02, -1.0), plant=.52, wide=1.5):
    """Poles that bite the snow behind the hand, then swing forward."""
    def g_(g):
        for k, q in (('L', .5), ('R', 0.)):
            def end(i, k=k, q=q): p = (i / (g.n - 1) + q) % 1; h = g.grip(k, i); z = mix(start[0], start[1], p / plant) if p < plant else mix(start[1], start[0], soft((p - plant) / (1 - plant))); y = .0 if p < plant else .16 * np.sin(np.pi * (p - plant) / (1 - plant)); t = V(h[0] * wide, y + .01, z * g.S); d = unit(t - h); return h + d * min(long * .97, np.linalg.norm(t - h))
            up = lambda i, k=k, t=end: g.grip(k, i) + unit(g.grip(k, i) - t(i)) * .08; g.rod(end, up, .008, RED); g.rod(lambda i, k=k: g.grip(k, i) - unit(g.grip(k, i) - end(i, k)) * .03, up, .016, RUBBER); g.move(0, .075, .075, DARK, lambda i, t=end, k=k: mix(t(i), g.grip(k, i), .045), lambda i, t=end, k=k: mix(t(i), g.grip(k, i), .053))
    return g_
STRAIGHTK = M('stiff', 'Knees stay stiff', 'knees', 'side', add(1, 1, drop=-.05))
cycle('Cross-Country Skiing', 'q g.9 tr.8 la.8 ca.7 h.6 co.6 fd.4', nordic, 1.7, N=24, base=dict(fo=1, kn=(.08, .1, 1), el=(.3, 0, -1), tw=88, nod=-6), rig='grip', gear=all_(sheet(SNOW, 1.6, 3.2, [(s * .10, .062) for s in (-1, 1)]), toe_skis(), ski_poles(0, wide=1.6)), camera=(1, .16, .45), wrong=[STRAIGHTK, FOLDED, LOOKF])
def carving(p):
    s, c = sin(p), cos(p); lo = .13 - .040 * cos(2 * p + .5); a = 27 * s
    return dict(hip=(.20 * s, 0, -.03), drop=lo - .017 / 1.82, lean=26, pside=-11 * s, side=15 * s, turn=11 * c, twist=-13 * c, fwR=(.105 - .10 * s) / 1.82, fwL=(.105 + .10 * s) / 1.82, fzR=.055 * s, fzL=-.055 * s, foR=17 * c, foL=-17 * c, swR=-a, swL=a)
def turning_poles(g):
    for s, k, at in ((-1, 'L', .0), (1, 'R', .5)):
        def end(i, s=s, k=k, at=at): h = g.grip(k, i); w = max(0., 1 - abs(((i / (g.n - 1) - at + .5) % 1) - .5) / .13); w = soft(w); d = unit(V(s * .10, -1, mix(-.62, .20, w))); return h + d * min(1.10, (h[1] - .012) / max(-d[1], .1))
        up = lambda i, k=k, t=end: g.grip(k, i) + unit(g.grip(k, i) - t(i)) * .07; g.rod(end, up, .008, 0x2F6FA8); g.rod(lambda i, k=k, t=end: g.grip(k, i) - unit(g.grip(k, i) - t(i)) * .04, up, .017, RUBBER); g.move(0, .08, .08, DARK, lambda i, t=end, k=k: mix(t(i), g.grip(k, i), .05), lambda i, t=end, k=k: mix(t(i), g.grip(k, i), .058))
cycle('Alpine Ski Turn', 'q g.9 ad.7 h.6 co.7 ob.6 ca.4', carving, 3.0, N=24, base=dict(kn=(.10, .1, 1), h=(.13, -.32, .40), th=(-.2, .9, .35), el=(.7, -.7, -.3), nod=-8), leg='on', step=edge(.017, .045), arm='ik', soft=True, rig='grip', camera=(.5, .16, 1), gear=all_(sheet(SNOW, 2.0, 2.8), under_feet('ski-alpine'), helmet, turning_poles, floor_goes((0, 3.0))), wrong=[BACKW, TALLS, M('lean', 'Whole body leans into the turn', 'torso', 'front', each(lambda k, x: k.update(side=-.2 * num(k['side']), pside=2.0 * num(k['pside']))))])
# --- skateboard: one foot stays on, the other pushes
def push_board(p):
    k = foot(p, .16, .44, .40, .17, .0, 46, 0); return {**{n + 'L': v for n, v in k.items()}, 'hip': (.030, 0, .02), 'drop': .050 + .014 * cos(p - .2), 'lean': 19 + 4 * cos(p - .2), 'pside': 1.5 * sin(p), 'twist': 7 * cos(p), 'uL': (.30, -1, float(np.tan(np.radians(4 - 26 * cos(p))))), 'uR': (.34, -1, float(np.tan(np.radians(4 + 26 * cos(p)))))}
def skateboard(g): g.carry('skateboard', lambda i: (np.eye(3), V(.030 * g.S, .079, .02)))
cycle('Skateboard Push', 'q g.9 ca.7 h.6 co.5 ti.4', push_board, 1.35, N=20, base=dict(fwR=.030 / 1.82, foR=7, fzR=.10, fyR=.093, fwL=.095, foL=4, kn=(.12, .1, 1), el=(.5, 0, -1), eb=34, tw=80, nod=-8), rig='palm', gear=all_(skateboard, helmet, floor_goes((0, 1.5))), camera=(-1, .16, .55), wrong=[STRAIGHTK, FOLDED, LOOKF])
# --- on the water: a board, a boat, a paddle. The hands are placed along the shaft
def blade(g, grip_top, grip_low, long, wide=.18, deep=.40, color=RED):
    """A paddle through two hands: its blade is `long` below the upper hand."""
    d = lambda i: unit(grip_low(i) - grip_top(i)); at = lambda f: (lambda i: grip_top(i) + d(i) * f); g.rod(at(-.04), at(long - deep * .6), .0145, DARK); [g.move(1, wide * w, .012, color, at(long - deep * (1 - a)), at(long - deep * (1 - b))) for w, a, b in ((.55, 0, .12), (.86, .12, .30), (1, .30, .84), (.80, .84, .95), (.5, .95, 1))]
def hands(top, low, sides='LR'):
    """Both hands on a shaft from the point top to the point low: as ik targets."""
    a, b = V(*top), V(*low); d = unit(b - a); out = {}
    for k, p, t in ((sides[0], a, V(0, 0, -1)), (sides[1], b, -d)): s = 1 if k == 'R' else -1; out['h' + k] = (s * p[0], p[1], p[2]); out['th' + k] = (s * t[0], t[1], t[2])
    return out
DEEP = .36
def sup(top, blade_, f=.52, **k): a, b = V(*top) + V(0, DEEP, 0), V(*blade_) + V(0, DEEP, 0); return {**hands(a, a + (b - a) * f), **k}
SUPB = .125
def board_(g):
    plank(g.mesh, [(y + DEEP, z, w) for y, z, w in ((.150, -1.50, .22), (.085, -1.42, .52), (.062, -1.10, .82), (.062, -.40, 1), (.062, .40, 1), (.062, 1.00, .82), (.085, 1.36, .46), (.125, 1.55, .14))], .74, .12, 0xE9EEF0, 18); g.box([0, DEEP + SUPB - .002, 0], [.46, .008, 1.05], 0x3E86C4, .003); g.water = DEEP + .085
    blade(g, lambda i: g.grip('L', i), lambda i: g.grip('R', i), 1.86); g.rod(lambda i: g.grip('L', i) - V(.055, 0, 0), lambda i: g.grip('L', i) + V(.055, 0, 0), .015, DARK)
STROKE = [sup((.13, 1.62, .50), (.46, .30, 1.10), lean=20, twist=-18, drop=.055), sup((.20, 1.50, .52), (.47, -.12, .92), lean=30, twist=-22, drop=.085), sup((.22, 1.42, .36), (.47, -.26, .50), lean=26, twist=-6, drop=.085), sup((.16, 1.42, .18), (.48, -.14, .12), .46, lean=14, twist=8, drop=.06), sup((.04, 1.40, .14), (.86, .16, .02), lean=9, twist=4, drop=.042), sup((.02, 1.52, .30), (.88, .34, .62), lean=10, twist=-10, drop=.045)]
ex('Stand-Up Paddle Stroke', 'la co.9 ob.8 ub.7 sd.6 tr.6 q.5 g.4', [{**k, 'drop': k['drop'] - (DEEP + SUPB) / 1.82} for k in STROKE], 2.2, [0, .16, .32, .50, .66, .84], dict(fw=.115, fo=5, fy=DEEP + SUPB, kn=(.25, .1, 1), el=(.6, -.7, -.5), nod=-4), flow=True, root='high', arm='ik', hand='w', soft=True, rig='grip', gear=board_, camera=(.85, .22, .75), wrong=[M('arms', 'Only the arms pull', 'torso', 'home', each(lambda k, x: k.update(twist=0, lean=8))), M('round', 'Back rounds', 'back', 'side', add(1, 1, bend=24, lean=8)), STRAIGHTK])
def boat(g):
    S = g.S; hull(g.mesh, 2.0, .60, .16, .165, 0xE0813C, DEEP + .20); torus(g.mesh, V(0, DEEP + .350, .02), [0, 1, 0], .235, .014, DARK, 40, 8); g.water = DEEP + .16; g.box([0, DEEP + .415, -.20], [.36, .22, .05], DARK, .02)
    d = lambda i: unit(g.grip('R', i) - g.grip('L', i)); at = lambda f: (lambda i: g.mid(i) + d(i) * f); g.rod(at(-1.02), at(1.02), .0145, DARK)
    for s in (-1, 1): [g.move(1, .17 * w, .012, 0x3E86C4, at(s * a), at(s * b)) for w, a, b in ((.6, .72, .78), (1, .78, 1.06), (.75, 1.06, 1.12))]
def dip(mid, d, w=.35, **k): m, d = V(*mid) + V(0, DEEP, 0), unit(V(*d)); a, b = m - d * w, m + d * w; return dict(hL=(-a[0], a[1], a[2]), hR=tuple(b), thL=(-d[0], d[1], d[2]), thR=tuple(-d), **k)
KAY = [dip((-.02, .98, .46), (.72, -.52, .52), twist=-30, lean=12), dip((0, .92, .44), (.74, -.62, .28), twist=-26, lean=12), dip((.02, .90, .36), (.86, -.60, -.05), twist=-4, lean=8), dip((.03, .94, .30), (.88, -.42, -.36), twist=16, lean=6), dip((.01, 1.02, .34), (.92, .02, -.20), twist=20, lean=8)]
from flow import mirror
KAY = [{**k, **{h: (k[h][0], k[h][1] - .09, k[h][2] + .04) for h in ('hL', 'hR')}} for k in KAY]      # the shaft stays under the chin
ex('Kayaking Stroke', 'la ob.9 co.8 ub.8 bi.6 fa.5 rd.5', KAY + [mirror(k) for k in KAY], 2.6, None, dict(hip=(0, DEEP + .170, 0), fw=.055, fz=.97, fy=DEEP + .09, fp=-20, fo=0, kn=(0, 1, .1), el=(.6, -.8, -.3), nod=-6), flow=True, root='fix', arm='ik', hand='w', soft=True, rig='grip', gear=boat, camera=(.75, .28, .85), wrong=[M('arms', 'Only the arms pull', 'torso', 'home', each(lambda k, x: k.update(twist=0))), M('round', 'Back rounds', 'back', 'side', add(1, 1, bend=26, lean=-6)), SHRUG])
# --- a hoop, a small trampoline
def hoop(g):
    r = .49 - .165 * g.S
    def at(i): a = 2 * np.pi * i / (g.n - 1); d = V(np.sin(a), 0, np.cos(a)); return roll(4 * np.sin(a)) @ pitch(-4 * np.cos(a)), g.at('waist', i) * V(1, 1, 1) + V(0, -.045, .01) - d * r
    g.carry('hula-hoop', at)
cycle('Hula Hoop', 'co ob.8 g.5 lb.5 ab.4', lambda p: dict(hip=(.052 * sin(p), 0, .052 * cos(p)), pside=-5 * sin(p), side=6 * sin(p), lean=-5 * cos(p) + 2, bend=5 * cos(p)), .95, N=12, base=dict(fw=.105, fo=8, kn=(.2, 0, 1), drop=.018, u=(1, -.18, .30), el=(.2, -1, -.2), eb=118, tw=60), rig='palm', gear=hoop, camera=(.7, .26, 1), wrong=[M('big', 'Circles are too big', 'hips', 'front', each(lambda k, x: k.update(hip=tuple(2.1 * num(k['hip']))))), M('arms', 'Arms drop into the hoop', 'shoulders', 'front', each(lambda k, x: k.update(u=(.3, -1, .15), eb=30))), LOOKF])
BED = .235
def tramp(g):
    torus(g.mesh, [0, BED, 0], [0, 1, 0], .52, .018, STEEL, 48, 10); [g.tube([.50 * np.cos(a), BED, .50 * np.sin(a)], [.53 * np.cos(a), 0, .53 * np.sin(a)], .013, STEEL) for a in np.linspace(0, 2 * np.pi, 7)[:-1] + .5]; torus(g.mesh, [0, BED + .004, 0], [0, 1, 0], .485, .030, 0x3E86C4, 48, 8)
    low = lambda i: min(BED - .004, min(g.sole(k, i)[1] for k in 'LR') - .004)
    # the cloth: round strands close to each other (a flat band would turn on its own axis and stand up like a blade)
    for a in np.linspace(0, 2 * np.pi, 73)[:-1]: d = V(np.cos(a), 0, np.sin(a)); g.rod(lambda i, d=d: d * .20 + V(0, low(i) - .012, 0), lambda i, d=d: d * .475 + V(0, BED - .008, 0), .016, DARK)
    g.move(0, .43, .43, DARK, lambda i: V(0, low(i) - .004, 0), lambda i: V(0, low(i), 0))
def bounce(p):
    air = np.sin(np.pi * (p - .46) / .54) if p > .46 else 0.; press = np.sin(np.pi * p / .46) if p < .46 else 0.; y = BED + .115 * air - .085 * press; return dict(fy=y, fp=30 * air ** .7 + 4 * (1 - air), drop=-(y - .0) / 1.82 + .035 + .050 * press + .010 * air, uL=(.24, -1, .55 - .5 * air), uR=(.24, -1, .55 - .5 * air), eb=84 - 14 * air, lean=5 + 4 * press)
cycle('Rebounder Bounce', 'ca q.8 g.5 co.5', bounce, .85, N=14, base=dict(fw=.060, fo=6, kn=(.12, 0, 1), el=(.4, 0, -1), tw=80), rig='palm', gear=tramp, camera=(1, .22, .7), wrong=[STIFFL, M('high', 'Bouncing too high', 'feet', 'side', each(lambda k, x: k.update(fy=num(k['fy']) + 1.3 * max(0, float(num(k['fy'])) - BED), drop=num(k['drop']) - 1.3 * max(0, float(num(k['fy'])) - BED) / 1.82))), LOOKF])
# --- wheels
def road(name, sec, lean, bars, hip, wheel=.335):
    bike(name, sec, lean, bars, hip, 'q g.8 h.7 ca.7 hf.5 co.4 lb.3')
    def g_(g):
        S = g.S; bb = V(0, .335 * S, .13 * S); back, front = V(0, wheel, bb[2] - .42), V(0, wheel, bb[2] + .60); saddle = V(0, (hip[0] - .090) * S, hip[1] * S - .055); C = 0x2F6FA8; bar = V(0, bars[1] * S - .030, bars[2] * S); head = V(0, bar[1] - .045, bar[2] - .09); low = V(0, wheel + .36, front[2] - .115)
        for h in (back, front): torus(g.mesh, h, [1, 0, 0], wheel - .014, .0135, RUBBER, 56, 8); torus(g.mesh, h, [1, 0, 0], wheel - .034, .009, STEEL, 56, 6); g.tube(h - V(.05, 0, 0), h + V(.05, 0, 0), .014, STEEL); [g.rod(lambda i, h=h, a=a: h + V(0, np.cos(a + 2 * np.pi * i / (g.n - 1)), np.sin(a + 2 * np.pi * i / (g.n - 1))) * (wheel - .036), lambda i, h=h, a=a: h - V(0, np.cos(a + 2 * np.pi * i / (g.n - 1)), np.sin(a + 2 * np.pi * i / (g.n - 1))) * (wheel - .036), .0016) for a in np.linspace(0, np.pi, 7)[:-1]]
        seat = saddle - V(0, .05, .0); g.tube(bb, low, .021, C); g.tube(low, head, .021, C); g.tube(low + V(0, .06, -.02), seat - (seat - bb) * .16, .018, C); g.tube(bb, seat, .018, C); [(g.tube(bb + V(s * .02, 0, 0), back + V(s * .045, 0, 0), .010, C), g.tube(seat - (seat - bb) * .16, back + V(s * .045, 0, 0), .009, C), g.tube(low + V(s * .03, -.01, .01), front + V(s * .045, 0, 0), .011, DARK)) for s in (-1, 1)]
        g.box(saddle + V(0, 0, .0), [.14, .045, .12], DARK, .020); g.box(saddle + V(0, .002, .10), [.040, .040, .19], DARK, .018); g.tube(head, V(0, bar[1], bar[2] - .055), .014, DARK); x = bars[0] * S; g.tube([-x, bar[1], bar[2] - .055], [x, bar[1], bar[2] - .055], .015, DARK)
        for s in (-1, 1): g.tube([s * x, bar[1], bar[2] - .06], [s * x, bar[1] + .028, bar[2] + .055], .017, RUBBER); g.tube([s * x, bar[1] + .02, bar[2] + .05], [s * x, bar[1] - .085, bar[2] + .035], .011, DARK); g.tube([s * x, bar[1] - .085, bar[2] + .035], [s * x, bar[1] - .125, bar[2] - .06], .013, DARK)
        g.fix(0, .19, .19, STEEL, bb - V(.030, 0, 0), bb - V(.026, 0, 0)); g.fix(0, .07, .07, STEEL, back - V(.034, 0, 0), back - V(.030, 0, 0)); [g.tube(bb + V(-.028, s * .092, 0), back + V(-.032, s * .034, 0), .0035, DARK) for s in (-1, 1)]
        for s, k, q in ((-1, 'L', 0.), (1, 'R', .5)):
            pd = lambda i, q=q, s=s: bb + V(s * .055, CR * S * cos(i / (g.n - 1) + q), CR * S * sin(i / (g.n - 1) + q)); g.move(1, .026, .016, DARK, lambda i, s=s: bb + V(s * .055, 0, 0), pd); ft = lambda i, z, k=k: g.sole(k, i, .014, .045 + z); g.rod(pd, lambda i, p=pd, w=ft: V(w(i, 0)[0], p(i)[1], p(i)[2]), .008, STEEL); g.move(1, .085, .018, DARK, lambda i, w=ft: w(i, -.045), lambda i, w=ft: w(i, .045))
        helmet(g); floor_goes((0, 2.4))(g)
    ALL[-1].update(gear=g_)
road('Outdoor Cycling', .80, 38, (.205, 1.05, .52), SAD)
def cranked(p):
    y, z, r = 1.10, .465, .135; a = lambda q: (.165, y + r * cos(q), z + r * sin(q)); return dict(hR=a(p), hL=a(p + .5), twist=-6 * sin(p), lean=2)
def ergometer(g):
    S = g.S; c = V(0, 1.10 * S, .465 * S); g.box([0, .03, .56], [.60, .06, .86]); g.beam([0, .05, .82], [0, c[1] - .02, c[2] + .30], .10, .07); g.beam([0, c[1], c[2] + .34], c + V(0, 0, .06), .09, .11, DARK); g.fix(0, .30, .30, SHELL, c - V(.045, 0, 0), c + V(.045, 0, 0)); g.box(c + V(0, .24, .20), [.24, .15, .03], DARK, .012); g.box(c + V(0, .245, .183), [.16, .09, .008], 0x6FA8C9, .003); g.beam(c + V(0, .02, .20), c + V(0, .20, .21), .04)
    for s, k, q in ((-1, 'L', .5), (1, 'R', 0.)): e = lambda i, q=q, s=s: c + V(s * .075, .135 * S * cos(i / (g.n - 1) + q), .135 * S * sin(i / (g.n - 1) + q)); g.move(1, .030, .018, STEEL, lambda i, s=s: c + V(s * .075, 0, 0), e); g.rod(e, lambda i, k=k, s=s, e=e: V(g.grip(k, i)[0] + s * .055, e(i)[1], e(i)[2]), .015, RUBBER)
    h = g.at('hips', 0); g.box([0, h[1] - .150, h[2] + .03], [.44, .06, .42], PAD, .025); g.box([0, h[1] + .27, h[2] - .185], [.40, .46, .06], PAD, .025); g.beam([0, .05, h[2]], [0, h[1] - .17, h[2]], .07); g.box([0, .025, h[2]], [.50, .05, .46]); g.beam([0, h[1] - .16, h[2] - .18], [0, h[1] + .20, h[2] - .22], .05)
cycle('Hand Bike', 'sd fd.7 bi.7 tr.7 ub.7 la.6 co.4', cranked, 1.1, N=14, base=dict(hip=(0, .560, -.02), fw=.090, fo=8, fz=.42, fy=.033, kn=(.15, .5, 1), th=(-1, 0, 0), el=(.7, -1, -.2), nod=0), root='fix', arm='ik', hand='w', soft=True, rig='grip', gear=ergometer, camera=(1, .16, .55), wrong=[SHRUG, M('round', 'Back rounds', 'back', 'side', add(1, 1, bend=24, lean=6)), M('swing', 'Torso rocks from side to side', 'torso', 'front', each(lambda k, x: k.update(side=2.2 * num(k['twist']))))])
# --- on the hands
def hand_walk(p):
    q = {}
    for s, ph in (('R', 0.), ('L', .5)): z, y = limb(p + ph, .10, .58, .055); q['h' + s] = (.17, y, z)
    a = 2.2 * cos(2 * p); return {**q, 'hip': (.030 * cos(p - .04), 1.132, .035 + .006 * cos(2 * p)), 'lean': 183, 'side': -2.5 * cos(p - .04), 'pside': 1.5 * cos(p - .04), 'hfL': -178 + a + 6 * sin(p), 'hfR': -178 + a - 6 * sin(p), 'kb': 5}
cycle('Handstand Walk', 'fd tp.8 tr.8 co.8 fa.6', hand_walk, 1.5, N=16, base={**HSB, 'nod': -18}, **{**HSM, 'gear': floor_goes((0, .345)), 'camera': (1, .12, .5)}, wrong=[BANANA, BENT, M('legs', 'Legs come apart and swing', 'hips', 'side', each(lambda k, x: k.update(hfL=num(k['hfL']) + 26, hfR=num(k['hfR']) - 20, kb=24)))])
# a wheel to one side, then back: the hips turn once round
def wheel_over():
    f = lambda x: x / 1.82; UPA = dict(h=(.17, .56, .04), th=(0, 0, 1)); UPW = {**UPA}
    stand = dict(hip=(-1.06, .945, 0), pside=0, fwR=f(-.90), fwL=f(1.22), foR=20, foL=8, **UPW)
    step_ = dict(hip=(-.86, .90, 0), pside=-10, fwR=f(-.42), fyR=.10, fwL=f(1.20), foR=60, fpL=20, **UPW)
    lunge = dict(hip=(-.56, .84, 0), pside=-38, side=-8, fwR=f(-.30), foR=78, fwL=f(1.16), fpL=46, **UPW)
    first = dict(hip=(-.24, .885, 0), pside=-96, side=-6, fwR=f(-.30), foR=78, upL=1, haL=44, flR=1, hwR=(.24, 0, .03), hL=(.17, .56, .04), fpR=12, hfR=0)
    over = dict(hip=(.40, 1.120, 0), pside=-181, upL=1, upR=1, ha=52, flR=1, flL=1, hwR=(.24, 0, .03), hwL=(-.66, 0, .03))
    down = dict(hip=(1.00, .885, 0), pside=-262, side=6, upR=1, haR=44, fwL=f(-1.20), foL=0, fpL=10, flL=1, hwL=(-.66, 0, .03), hR=(.17, .56, .04))
    rise = dict(hip=(1.36, .835, 0), pside=-322, side=6, fwL=f(-1.20), foL=10, fwR=f(1.86), upR=.0, fyR=.0, fpR=8, foR=16, **UPW)
    end = dict(hip=(1.58, .945, 0), pside=-360, fwL=f(-1.42), fwR=f(1.74), foL=8, foR=20, **UPW)
    return [stand, step_, lunge, first, over, down, rise, end]
W_ = wheel_over(); shift_ = lambda k, d: {**k, 'hip': (k['hip'][0] + d, *k['hip'][1:]), **{n: (v[0] + (d if n[-1] == 'R' else -d), *v[1:]) for n, v in k.items() if n[:-1] == 'hw'}, **{n: v + (d if n[-1] == 'R' else -d) / 1.82 for n, v in k.items() if n[:-1] == 'fw'}}
W_ = [shift_(k, -.26) for k in W_]; BACK_W = [{**mirror(k), 'pside': -k['pside'] - 360} for k in W_]
CW = dict(h=(.17, .56, .04), kb=3, ap=34, ha=4, el=(1, 0, -.1), th=(0, 0, 1), kn=(.1, 0, 1), hy=0, nod=-6)
ex('Cartwheel', 'fd co.9 tr.7 ob.8 ad.7 g.6 ab.6 ca.4', W_ + BACK_W, 6.0, [0, .06, .12, .18, .245, .31, .37, .43, .50, .56, .62, .68, .745, .81, .87, .93], CW, flow=True, root='fix', leg='mix', lf='p', arm='mix', palm=True, af='c', rig='palm-flat', fast=120, camera=(.05, .14, 1), gear=lambda g: g.box([0, .006, 0], [4.2, .012, 1.0], BLUE, .005), wrong=[M('knees', 'Knees bend', 'knees', 'front', add(1, 1, kb=50)), BENT, M('pike', 'Hips stay behind the hands', 'hips', 'side', each(lambda k, x: k.update(lean=26) if 60 < abs(num(k['pside'])) < 300 else None))])
