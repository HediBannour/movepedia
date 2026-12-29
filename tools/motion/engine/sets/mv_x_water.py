"""In the water: drills, floating, and movements standing in a pool, written for Movepedia."""
from lib import *
from extra import *
from things import *
from route import mix
from gear import STEEL
from mistakes import M, add, each, num
from sets.mv_a_yoga import SHRUG
from sets.r_cardio import BACK_, FREE_, SWB, SWK, YW, arm, both, cos, crawl, cycle, gait, kick, lanes, mix, sin, swim
from sets.mv_w_locomotion import floor_goes
from sets.mv_x_glides import way

HEADUP = M('head', 'Head is lifted', 'neck', 'side', add(1, 1, nod=-34)); SINKH = M('sink', 'Hips and legs sink', 'hips', 'side', add(1, 1, lean=-13, hf=6, hip=(0, -.05, 0))); KNEEK = M('knees', 'Kicking from the knees', 'knees', 'side', each(lambda k, x: k.update(kbL=2.6 * num(k['kbL']) + 14, kbR=2.6 * num(k['kbR']) + 14)))
FLATB = M('flat', 'Body stays flat, no roll', 'torso', 'front', each(lambda k, x: k.update(pturn=0, twist=0)))
LONG_ = dict(u=(.05, 1, .05), eb=5, tw=170)      # one arm stretched out in front
def fold_arm(p, table, on=.5):
    """One arm swims in its half of the loop and waits in front for the other half."""
    p = p % 1; return arm(p / on, table) if p < on else arm(0, table)
def half_roll(p, r=24): return {'pturn': .55 * r, 'twist': .7 * r}
def catch_up(p):
    a, b = fold_arm(p + .5, FREE_), fold_arm(p, FREE_); w = lambda q: np.sin(np.pi * min(1, (q % 1) / .5)) if q % 1 < .5 else 0.; r = 22 * (w(p + .5) - w(p)) * -1; return {**both(a, b), **kick(p, 3, 11), 'lean': 88, **half_roll(p, r), 'look': -.8 * r}
swim('Catch-Up Drill', catch_up, 3.0, 'la fd.8 tr.6 ub.7 co.6 q.5 g.4', wrong=[HEADUP, SINKH, KNEEK])
swim('Fist Drill', crawl, 2.1, 'la fd.8 tr.7 fa.5 ub.7 co.6', rig='grip', wrong=[HEADUP, SINKH, FLATB])
def one_arm(p): r = -22 * cos(p + .06); return {**both(LONG_, arm(p, FREE_)), **kick(p, 2, 11), 'lean': 88, **half_roll(p, .8 * r), 'look': -.8 * r - 34 * max(0, cos(p + .62)) ** 3}
swim('Single-Arm Freestyle', one_arm, 2.1, 'la fd.8 tr.6 ub.7 co.6 ob.5 q.4', wrong=[HEADUP, SINKH, FLATB])
swim('Double-Arm Backstroke', lambda p: {**arm(p, BACK_), **kick(p, 3, 11, 4), 'lean': -86, 'bend': -5 * cos(p)}, 2.3, 'la rd.8 ub.8 fd.6 co.6 q.5', dict(nod=8, elL=(1, -.1, 0), elR=(1, -.1, 0)), wrong=[M('sit', 'Hips drop as if sitting', 'hips', 'side', add(1, 1, hf=24, hip=(0, -.06, 0), lean=8)), KNEEK, HEADUP])
swim('Backstroke Kick', lambda p: {**kick(p, 2, 12, 5), 'lean': -87}, 1.15, 'q hf.9 g.6 co.6 ca.4', dict(u=(.06, 1, -.02), eb=6, tw=90, nod=6, elL=(1, -.1, 0), elR=(1, -.1, 0)), N=16, wrong=[M('sit', 'Hips drop as if sitting', 'hips', 'side', add(1, 1, hf=24, hip=(0, -.06, 0), lean=8)), KNEEK])
def dolphin(p, amp=1.): return {'lean': 88 - 5 * amp * cos(p - .10), 'bend': -9 * amp * cos(p - .28), 'nod': -10 - 4 * amp * cos(p), 'hf': 5 + 15 * amp * cos(p - .52), 'kb': 20 + 18 * amp * cos(p - .78), 'ap': 34, 'hip': (0, YW - .05 + .045 * amp * cos(p - .30), 0)}
swim('Dolphin Kick Drill', dolphin, .95, 'co q.8 lb.7 g.7 hf.7 h.5', dict(ha=-1.5, u=(-.06, 1, .10), eb=5, tw=172), N=16, wrong=[M('knees', 'Kicking from the knees', 'knees', 'side', add(1, 1, kb=34)), M('stiff', 'Back stays stiff', 'back', 'side', each(lambda k, x: k.update(bend=0, lean=88))), HEADUP])
swim('Swim Streamline Glide', lambda p: {'lean': 89 + 1.2 * cos(p), 'hf': 1 + 1.5 * cos(p - .2), 'kb': 4, 'ap': 36, 'hip': (0, YW - .16 + .015 * cos(p), .10 * sin(p))}, 3.2, 'co la.6 lb.5 g.5 ca.3', dict(uL=(-.06, 1, .10), uR=(-.06, 1, .05), eb=4, tw=172, nod=8, ha=1), N=10, wrong=[HEADUP, M('open', 'Arms apart', 'shoulders', 'high', add(1, 1, u=(.45, 0, 0))), SINKH])
swim('Breaststroke Kick', lambda p: {**{k: v for k, v in dict(hf=way(p, [(0, 4), (.34, 58), (.52, 34), (.68, 4)]), kb=way(p, [(0, 5), (.36, 122), (.52, 64), (.68, 5)]), ha=way(p, [(0, -1.5), (.36, 24), (.54, 36), (.70, -1)]), hr=way(p, [(0, 0), (.38, -18), (.68, 0)]), ap=way(p, [(0, 36), (.34, -8), (.55, 4), (.72, 36)])).items()}, 'lean': 87}, 2.0, 'ad q.9 g.8 h.6 ca.5 co.4', dict(u=(-.10, 1, .12), eb=8, tw=175, nod=-34), N=20, gear=lanes('board'), wrong=[M('sciss', 'Knees open wider than the feet', 'knees', 'back', add(1, 1, hr=34, ha=14)), M('point', 'Feet stay pointed', 'feet', 'back', add(1, 1, ap=44)), HEADUP])
def side_kick(p): return {**kick(p, 2, 13), 'lean': 90, 'turn': 0, 'pturn': 74, 'twist': 4, 'look': -14, 'side': 0}
swim('Side Kick Drill', side_kick, 1.2, 'ob hf.8 q.8 g.7 ab.6 co.7', dict(uL=(.05, 1, .05), uR=(.16, -1, .10), ebL=5, ebR=6, twL=170, twR=90, nod=-4), N=16, wrong=[KNEEK, HEADUP, M('flat', 'Body rolls onto the front', 'torso', 'front', add(1, 1, pturn=-46))])
def sidestroke(p):
    top = dict(u=[(.10, -1, .06), (.10, -.2, 1), (.06, .30, 1), (.10, -.45, .85)], eb=[6, 70, 60, 40], tw=[90, 120, 130, 110]); T = [0, .30, .46, .66]
    pick = lambda name: way(p, [(t, float(v)) for t, v in zip(T, top[name])]); vec = lambda j: way(p, [(t, u[j]) for t, u in zip(T, top['u'])]); under = [(0, (.05, 1, .05), 5, 170), (.30, (.14, .15, 1), 70, 160), (.46, (.06, -.10, 1), 118, 150), (.66, (.05, .75, .55), 60, 160), (.80, (.05, 1, .05), 6, 170)]
    s = way(p, [(0, 0), (.28, .55), (.46, 1), (.64, .1), (.80, 0)])
    return {**both({**arm(p, under), 'hf': mix(2, -26, s), 'kb': mix(4, 62, s), 'ap': 34}, dict(u=(vec(0), vec(1), vec(2)), eb=pick('eb'), tw=pick('tw'), hf=mix(2, 58, s), kb=mix(4, 64, s), ap=mix(34, 4, s))), 'pturn': 78, 'lean': 90, 'look': -20}
swim('Sidestroke', sidestroke, 2.7, 'la ob.8 ad.7 q.7 h.7 g.6 ub.5', dict(nod=-6, ha=1), wrong=[HEADUP, M('flat', 'Body rolls onto the front', 'torso', 'front', add(1, 1, pturn=-46)), M('small', 'Legs open too little', 'hips', 'side', each(lambda k, x: k.update(hfL=.4 * num(k['hfL']), hfR=.4 * num(k['hfR']))))])
swim('Back Float', lambda p: {'hip': (0, YW - .07 + .012 * cos(p), 0), 'hf': 3 + 1.5 * cos(p), 'bend': -6 - 2 * cos(p)}, 4.2, 'co lb.4 g.3', dict(lean=-88, nod=10, u=(1, .25, -.10), elL=(0, -1, 0), elR=(0, -1, 0), eb=14, tw=20, ha=17, kb=8, ap=26), N=10, wrong=[M('sit', 'Hips drop as if sitting', 'hips', 'side', add(1, 1, hf=30, hip=(0, -.10, 0), lean=16)), M('head', 'Head is lifted', 'neck', 'side', add(1, 1, nod=36))])
def scull(p): a = sin(p); return dict(hip=(0, YW - .06 + .006 * cos(2 * p), 0), u=(.30 + .16 * a, -1, -.12), eb=20 - 6 * a, tw=mix(60, 124, .5 + .5 * cos(p)), hf=3, bend=-4)
swim('Back Sculling', scull, 1.1, 'fa ub.6 la.6 tr.6 co.5 rd.4', dict(lean=-88, nod=10, elL=(1, 0, 0), elR=(1, 0, 0), kb=5, ap=34), N=12, wrong=[M('sit', 'Hips drop as if sitting', 'hips', 'side', add(1, 1, hf=30, hip=(0, -.10, 0), lean=16)), M('big', 'Arms press instead of sweeping', 'elbows', 'side', each(lambda k, x: k.update(u=(.5, -1, -.4), eb=4)))])
# --- upright in deep water
def pool(top, wall=None, goes=None):
    """The water stands at `top`. wall: distance of the edge in front, or behind when it is negative."""
    def g_(g):
        S = g.S; g.water = top * S
        if wall: s = np.sign(wall); g.box([0, (top + .14) * S / 2, wall * S + s * .16], [1.7, (top + .14) * S, .32], 0xBFD8E6, .015); g.box([0, (top + .15) * S, wall * S + s * .13], [1.7, .05, .40], 0xEFF3F5, .015)
        if goes: floor_goes(goes)(g)
    return g_
UP_ = dict(root='fix', leg='fk', arm='fk', af='w', lf='w', rig='palm', camera=(.8, .18, 1), above=.02)
def upright(name, m, f, sec, base, top, N=16, gear=None, **kw): cycle(name, m, f, sec, N=N, base=base, **{**UP_, 'gear': gear or pool(top), **kw})
def tread(p):
    leg = lambda q: dict(hf=62 + 22 * cos(q), ha=26 + 8 * sin(q), hr=16 - 16 * cos(q), kb=78 + 34 * sin(q), ap=8 + 14 * cos(q)); a = sin(2 * p); return {**both(leg(p), leg(p + .5)), 'u': (.75, -.62, .62), 'eb': 58, 'el': (.7, -.5, -.6), 'u': (.72 + .20 * a, -.70, .62 - .12 * a), 'tw': mix(150, 205, .5 + .5 * cos(2 * p)), 'hip': (0, 1.02 + .012 * cos(2 * p), 0)}
upright('Treading Water', 'q ad.8 h.7 fd.6 co.6 sd.5 fa.4', tread, 1.5, dict(lean=8, nod=-6), 1.60, wrong=[M('head', 'Chin lifts and head tips back', 'neck', 'side', add(1, 1, nod=-30)), M('climb', 'Hands push down', 'shoulders', 'front', each(lambda k, x: k.update(u=(.5, -1, .4 if x % 2 else .1), eb=20))), M('lean', 'Body tips forwards', 'torso', 'side', add(1, 1, lean=26))])
def deep_run(p):
    leg = lambda q: dict(hf=way(q, [(0, 68), (.30, 6), (.52, -22), (.80, 50)]), kb=way(q, [(0, 82), (.18, 40), (.40, 10), (.62, 74), (.84, 104)]), ap=way(q, [(0, 0), (.40, 26), (.70, 20)])); a = lambda q: dict(u=(.28, -1, float(np.tan(np.radians(8 + 42 * cos(q))))), eb=86 + 8 * cos(q)); return {**both({**leg(p), **a(p + .5)}, {**leg(p + .5), **a(p)}), 'twist': 7 * cos(p), 'pturn': -5 * cos(p), 'hip': (0, 1.00 + .012 * cos(2 * p), 0)}
def belt_(g): g.lay; [g.wrap(lambda i, s=s: g.at('waist', i) + g.M[i][g.J.index('pelvis')][:, :3] @ V(s * .150 * g.S, .02, .0), lambda i, s=s: g.at('waist', i) + g.M[i][g.J.index('pelvis')][:, :3] @ V(0, .02, z * g.S), lambda i, s=s: g.M[i][g.J.index('pelvis')][:, :3] @ V(s, 0, .4 * np.sign(z)), .085, 0xE0813C, 6) for s in (-1, 1) for z in (.13, -.13)]
upright('Deep Water Running', 'q h.9 hf.8 g.8 fd.5 co.6', deep_run, 1.35, dict(lean=9, el=(.35, 0, -1), tw=80), 1.56, camera=(1, .14, .55), gear=all_(pool(1.56), belt_), wrong=[M('lean', 'Body tips forwards', 'torso', 'side', add(1, 1, lean=26)), M('small', 'Knees stay low', 'hips', 'side', each(lambda k, x: k.update(hfL=min(num(k['hfL']), 26), hfR=min(num(k['hfR']), 26)))), M('paddle', 'Paddling with cupped hands', 'shoulders', 'front', each(lambda k, x: k.update(u=(.7, -1, .5), eb=40)))])
def vertical(p): w = lambda q: dict(hf=2 + 8 * sin(q), kb=10 + 8 * sin(q - .22), ap=36); return {**both(w(p), w(p + .5)), 'hip': (0, 1.16 + .006 * cos(2 * p), 0)}      # high enough for long legs: nothing turns them away from the floor
upright('Vertical Kicking', 'q hf.9 g.7 h.6 co.7 ca.4', vertical, .70, dict(lean=2, hR=(-.27, -.145, .150), hL=(-.26, -.03, .240), th=(-.2, .9, .2), el=(.5, -1, .2), ha=2), 1.70, N=12, arm='ik', camera=(1, .14, .55), wrong=[KNEEK, M('lean', 'Body tips forwards', 'torso', 'side', add(1, 1, lean=26)), M('bike', 'Legs pedal instead of kicking', 'knees', 'side', each(lambda k, x: k.update(hfL=26 + 1.6 * num(k['hfL']), hfR=26 + 1.6 * num(k['hfR']), kbL=60, kbR=60)))])
def ski_water(p): c = cos(p); return dict(hfR=6 + 34 * c, hfL=6 - 34 * c, kb=8, ap=14, uR=(.16, -1, -.75 * c + .05), uL=(.16, -1, .75 * c + .05), eb=12, twist=-6 * c, pturn=5 * c, hip=(0, 1.02 + .02 * cos(2 * p), 0))
upright('Aqua Cross-Country Ski', 'q g.8 h.8 hf.7 co.6 fd.5 la.5 tr.4', ski_water, 1.6, dict(lean=5, el=(.4, 0, -1), tw=60), 1.42, camera=(1, .14, .55), wrong=[M('knees', 'Knees bend', 'knees', 'side', add(1, 1, kb=48)), M('lean', 'Body tips forwards', 'torso', 'side', add(1, 1, lean=24)), M('small', 'Legs open too little', 'hips', 'side', each(lambda k, x: k.update(hfL=6 + .4 * (num(k['hfL']) - 6), hfR=6 + .4 * (num(k['hfR']) - 6))))])
# --- standing on the floor of the pool
def aqua_jack(p):
    w = .5 - .5 * cos(p); air = .5 - .5 * cos(2 * p); return dict(fw=mix(.050, .185, w), fy=.10 * air, fp=6 + 22 * air, drop=-.10 * air / 1.82 + .030 + .020 * (1 - air), u=(mix(.18, 1, w), mix(-1, -.12, w), .10), eb=12)
cycle('Aqua Jumping Jacks', 'ab sd.8 ad.7 ca.6 q.5 la.5', aqua_jack, 1.7, N=16, base=dict(fo=8, kn=(.25, 0, 1), el=(0, -.2, -1), tw=88), rig='palm', gear=pool(1.30), camera=(.45, .18, 1), wrong=[M('small', 'Arms stay by the sides', 'shoulders', 'front', each(lambda k, x: k.update(u=(.25, -1, .1)))), M('knees', 'Knees cave in', 'knees', 'front', add(1, 1, kn=(-.8, 0, .2)))])
WADE = gait(L=.24, B=.26, duty=.60, lift=.15, kick=.02, heel=36, toe=-10, lean=7, bounce=.008, low=.030, arms=30, eb=24, twist=9, amid=6)
cycle('Water Walking', 'q g.8 h.7 ca.7 co.6 la.4', WADE, 1.9, N=20, base=dict(fw=.040, fo=5, kn=(.1, .15, 1), el=(.35, 0, -1), tw=70), rig='palm', gear=pool(1.22, goes=(0, .83)), camera=(1, .18, .7), wrong=[M('lean', 'Body tips forwards', 'torso', 'side', add(1, 1, lean=22)), M('toes', 'Walking on tiptoe', 'feet', 'side', each(lambda k, x: k.update(fpL=max(22, num(k['fpL'])), fpR=max(22, num(k['fpR']))))), M('arms', 'Arms float', 'shoulders', 'side', each(lambda k, x: k.update(u=(.8, -.3, .3), eb=30)))])
STG = dict(fzR=.26, fzL=-.24, fw=.065, foL=18, foR=4, fpL=14, kn=(.15, 0, 1), drop=.060)
ex('Water Arm Press', 'ch rd.8 ub.7 fd.7 tr.4 co.4', [dict(u=(1, -.10, .28), eb=16), dict(u=(-.13, -.12, 1), eb=14)], 2.8, REP, dict(**STG, el=(.4, -1, 0), tw=88, lean=5), root='bal', rig='palm', gear=pool(1.42), camera=(.6, .2, 1), wrong=[SHRUG, M('swing', 'Torso swings', 'torso', 'side', add(1, 0, lean=14)), M('straight', 'Elbows lock', 'elbows', 'high', each(lambda k, x: k.update(eb=0)))])
ex('Aqua Noodle Push-Down', 'la tr.9 co.6 ub.5', [dict(h=(-.02, .11, .622)), dict(h=(-.02, -.575, .18))], 2.8, REP, dict(**STG, th=(-1, 0, 0), el=(.6, -.4, -.7), lean=6), root='bal', arm='ik', rig='grip', gear=all_(pool(1.30), lambda g: [g.move(0, .068, .068, 0xE0813C, lambda i, a=a: g.mid(i) + V(-.62 + .124 * a, -.02 * ((a - 5) / 5) ** 2 * -4, .0), lambda i, a=a: g.mid(i) + V(-.62 + .124 * (a + 1), -.02 * ((a - 4) / 5) ** 2 * -4, .0)) for a in range(10)]), camera=(1, .2, .7), wrong=[SHRUG, M('bend', 'Torso bends over', 'torso', 'side', add(1, 0, lean=26, bend=12)), M('elbows', 'Elbows flare out', 'elbows', 'home', add(1, .4, el=(.8, .8, 0)))])
# --- at the edge
def edge_kick(p): return {**kick(p, 2, 14), 'hip': (0, YW - .05, 0)}
cycle('Pool Edge Kick', 'q g.8 h.7 hf.7 ca.5 co.5', edge_kick, 1.1, N=16, base={**SWB, 'lean': 86, 'nod': -30, 'h': (.02, .50, .12), 'th': (-1, 0, 0), 'el': (.8, -.6, 0)}, **{**SWK, 'arm': 'ik', 'soft': True, 'rig': 'grip', 'camera': (1, .28, .45), 'gear': lambda g: (setattr(g, 'water', YW - .03), g.box([0, YW / 2 + .03, 1.42], [1.7, YW + .06, .32], 0xBFD8E6, .015), g.box([0, YW + .085, 1.40], [1.7, .05, .40], 0xEFF3F5, .015), g.tube([-.62, YW + .03, 1.12], [.62, YW + .03, 1.12], .018, STEEL), [g.tube([s * .5, YW + .03, 1.12], [s * .5, YW + .03, 1.28], .014, STEEL) for s in (-1, 1)])}, wrong=[KNEEK, HEADUP, SINKH])
