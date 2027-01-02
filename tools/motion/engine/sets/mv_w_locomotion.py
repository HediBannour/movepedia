"""Changes of direction, side steps, ladders, walks, skips, crawls and sports that travel over the ground, written for Movepedia."""
from lib import *
from flow import ONTO_FRONT, skin_part
from extra import *
from route import SPOT, both_, cones, ladder, lines, mix, route, soft
from gear import BLUE, DARK, FRAME, PAD, RUBBER, STEEL, STRAP, WOOD
from mistakes import M, TEMPO, add, each, half, num, put
from sets.mv_a_yoga import NECK, SHRUG
from sets.mv_g_squats import BARRE
from sets.r_cardio import GB, RUNM, WALK, WALKM, WB, both, cos, cycle, foot, gait, sin, track
from sets.mv_v_dance import dance

# --- ways over the floor. L is the right foot of the person
LOOKF = NECK(30, 'Looking at the feet'); TALL = M('tall', 'Standing too tall', 'hips', 'side', add(1, 1, drop=-.050)); LONGS = M('long', 'Steps are too long', 'feet', 'side', each(lambda k, x: k.update(fzL=num(k['fzL']) * 1.35, fzR=num(k['fzR']) * 1.35)))
FOLDED = M('back', 'Back rounds', 'back', 'side', add(1, 1, lean=16, bend=22, nod=-16)); KNEEIN = M('knees', 'Knees cave in', 'knees', 'front', add(1, 1, kn=(-.75, 0, .2))); STIFFL = M('stiff', 'Landing on stiff legs', 'knees', 'side', add(1, 1, drop=-.036)); FLATF = M('heavy', 'Landing on the whole foot', 'feet', 'side', each(lambda k, x: k.update(fpL=num(k['fpL']) * .3 - 5, fpR=num(k['fpR']) * .3 - 5)))
def bend_(k, w, **d):
    """Moves a pose towards other values by the share w."""
    from flow import spread
    for n, v in spread(d).items(): a = np.asarray(k.get(n, k.get(n[:-1], v)), float); q = a + (np.asarray(v, float) - a) * w; k[n] = tuple(unit(q)) if n[:-1] in ('u', 'el', 'kn') else float(q) if q.ndim == 0 else tuple(q)
    return k
near = lambda t, at, w: max(0., np.cos(np.pi * min(1, abs((t - at + .5) % 1 - .5) / w) / 2)) ** 2
def touches(*ts, w=.12, deep=.19):
    """The hand on the outside reaches for the line at the moments (t, side)."""
    def also(t, k):
        for at, s in ts: q = near(t, at, w); k['drop'] += deep * q; k['lean'] += 56 * q; k['nod'] = k.get('nod', 0) - 20 * q; k['side'] = k.get('side', 0) + (12 if s == 'L' else -12) * q; bend_(k, q, **{'u' + s: (.36, -1, .10), 'eb' + s: 6})
        return k
    return also
def on_line(m, *ts, w=.12):
    """fit for the same moments, with m keys: the fingers of that hand are on the floor one picture later, when it is lowest, whatever the length of the arms.
    The fingers of our bodies are half closed: they end 4.5 cm higher than those of the plain hand. The film (15 pictures a second) needs one picture right at each of these moments."""
    return {(round(at * m) + 1) % m: ((lambda s: lambda f, w_, M, pose: V(0, skin_part(f.b, ('grip' + s,)).pose(M)[:, 1].min(), 0))(s), -.042, [near(i / m, at, w) for i in range(m)]) for at, s in ts}
back_forth = lambda x: [(0, -x, 0, 0), (.10, -.72 * x, 0, 90), (.40, .72 * x, 0, 90), (.5, x, 0, 0), (.60, .72 * x, 0, -90), (.90, -.72 * x, 0, -90), (1, -x, 0, 0)]
CUTM = 'q g.9 ad.7 ca.7 h.7'; CUT = dict(duty=.40, lift=.24, low=.050, lean=8, reach=.36, tilt=.8, camera=(.12, .22, 1))
route('Shuttle Run', CUTM + ' co.5', 3.2, back_forth(1.45), 10, long={0: .62, 5: .62}, also=touches((0, 'L'), (.5, 'R')), fit=on_line(60, (0, 'L'), (.5, 'R')), things=both_(lines([((-1.81, -.55), (-1.81, .55)), ((1.81, -.55), (1.81, .55))]), cones([(-1.81, -.75), (1.81, -.75)])), wrong=[TALL, FOLDED, KNEEIN], **CUT)
route('Pro-Agility Drill', CUTM, 56 / 15, [(0, 0, 0, 90), (.17, 1.25, 0, 90), (.25, 1.7, 0, 0), (.33, 1.25, 0, -90), (.67, -1.25, 0, -90), (.75, -1.7, 0, 0), (.83, -1.25, 0, 90), (1, 0, 0, 90)], 12, first='R', long={3: .62, 9: .62}, place=lambda j, s: (0, 0), also=touches((.25, 'L'), (.75, 'R')), fit=on_line(72, (.25, 'L'), (.75, 'R')), things=both_(lines([((x, -.5), (x, .5)) for x in (-2.06, 0, 2.06)]), cones([(x, -.72) for x in (-2.06, 0, 2.06)])), wrong=[TALL, FOLDED, KNEEIN], **CUT)
AG = dict(duty=.42, lift=.20, low=.045, lean=9, dip=.04, camera=(.42, .30, 1)); T_ = [(0, 0, 0), (.20, 0, 1.9), (.36, 1.15, 1.9), (.64, -1.15, 1.9), (.80, 0, 1.9), (1, 0, 0)]
route('T-Drill', 'q g.8 ab.8 ad.8 ca.7', 4.8, T_, 18, soften=.075, reach=.34, long={0: .60}, things=cones([(0, -.35), (.0, 2.35), (1.6, 2.05), (-1.6, 2.05)]), wrong=[TALL, M('turn', 'Turning the hips to run sideways', 'hips', 'front', add(1, 1, turn=38)), LOOKF], **AG)
route('Box Drill', 'q g.8 ab.8 ad.8 ca.7 hf.5', 5.4, [(0, -.95, -.95), (.24, -.95, .95), (.5, .95, .95), (.76, .95, -.95), (1, -.95, -.95)], 16, soften=.09, things=cones([(x, z) for x in (-1.35, 1.35) for z in (-1.35, 1.35)]), wrong=[TALL, M('turn', 'Turning the hips to run sideways', 'hips', 'front', add(1, 1, turn=38)), LOOKF], **AG)
def curve(f, n=240):
    P = np.array([f(j / n) for j in range(n + 1)]); d = np.gradient(np.concatenate([P[-3:-1], P, P[1:3]]), axis=0)[2:-2]; h = np.degrees(np.unwrap(np.arctan2(d[:, 0], d[:, 1]))); return [(j / n, *P[j], h[j]) for j in range(n + 1)]
route('Zigzag Run', 'q g.9 ad.8 ab.8 ca.7', 1.9, [(0, -.62, 0, 8), (.25, 0, .65, 38), (.5, .62, 1.3, -8), (.75, 0, 1.95, -38), (1, -.62, 2.6, 8)], 6, long={0: .56, 3: .56}, things=cones([(-1.18, 0), (1.18, 1.3)], far=2.3, repeat=(-1, 2, 0, 2.6)), wrong=[TALL, KNEEIN, LOOKF], **{**AG, 'reach': .32})
route('Figure-Eight Run', 'q ca.8 ab.8 ad.7 g.7', 4.8, curve(lambda t: (1.45 * np.sin(2 * np.pi * t), .80 * np.sin(4 * np.pi * t))), 14, soften=.012, reach=.20, things=cones([(-.98, 0), (.98, 0)]), wrong=[TALL, M('upright', 'No lean into the turn', 'torso', 'front', put(1, 1, pside=0, side=0)), LOOKF], **{**AG, 'camera': (.3, .42, 1)})
SH = dict(duty=.52, lift=.055, low=.075, bounce=.006, lean=20, hold=1, kick=0, camera=(.14, .18, 1), tilt=.45, reach=.12, off=16, land=4)
CROSSF = M('cross', 'Feet cross', 'feet', 'front', each(lambda k, x: k.update(fwL=num(k['fwL']) - .06, fwR=num(k['fwR']) - .06)))
route('Lateral Shuffle', 'ab q.9 ad.8 g.7 ca.5', 3.3, [(0, -1.05, 0), (.5, 1.05, 0), (1, -1.05, 0)], 14, wrong=[TALL, CROSSF, FOLDED], things=lines([((-1.5, -.4), (-1.5, .4)), ((1.5, -.4), (1.5, .4))]), **SH)
def wings(t, k): q = .5 + .5 * np.cos(2 * np.pi * (t - .72)); return bend_(k, 1, u=(1, -.75 + .85 * q, .05), eb=16, el=(0, -.4, -1), tw=150)
route('Side Gallop', 'ca ab.9 ad.7 q.7 g.5', .74, [(0, 0, 0), (1, .92, 0)], [(0, 'R', .30, 0), (.40, 'L', .19, 0)], duty=.42, lift=.13, low=.022, bounce=.0, lean=2, kick=0, also=lambda t, k: {**wings(t, k), 'drop': .028 + .045 * np.cos(2 * np.pi * (t - .20))}, camera=(.14, .16, 1), off=38, land=16, wrong=[CROSSF, STIFFL, M('forward', 'Torso leans forward', 'torso', 'side', add(1, 1, lean=18, nod=-8))])
ARMO = dict(u=(1, -.12, .12), eb=14, el=(0, -.4, -1), tw=150)
def grapes(high=0):
    def also(t, k): q = np.sin(2 * np.pi * (t + .0)); k.update(pturn=42 * q, twist=-34 * q, lean=3, side=0, pside=0); return bend_(k, 1, **ARMO)
    return also
CAR = dict(steps=4, first='R', place=lambda j, s: (.05, 0) if s == 'R' else (-.15, .21 if j == 1 else -.21), bows={0: .16, 1: .17, 2: -.16, 3: -.17}, duty=.50, bounce=.008, spread=0, crouch=0, kick=0, camera=(.14, .20, 1), also=grapes(), off=14, land=14)
STIFFH = M('hips', 'Hips do not turn', 'hips', 'front', put(1, 1, pturn=0, twist=0))
route('Carioca', 'ab ad.9 ob.7 ca.7 hf.6 q.5', 1.30, [(0, 0, 0), (1, 1.2, 0)], lift=.10, low=.05, lifts={0: .03, 2: .03}, wrong=[STIFFH, FLATF, LOOKF], **CAR)
route('High-Knee Carioca', 'hf ab.9 ad.8 ob.7 ca.7 q.5', 1.44, [(0, 0, 0), (1, 1., 0)], lift=.12, low=.03, lifts={0: .03, 1: .46, 2: .03}, wrong=[STIFFH, FLATF, M('low', 'Knee stays low', 'knees', 'front', each(lambda k, x: k.update(fyL=num(k['fyL']) * .45)))], **CAR)
route('Backward Running', 'q ca.9 g.6 hf.5 h.4', .68, [(0, 0, 0), (1, 0, -1.55)], 2, duty=.36, lift=.24, low=.050, bounce=.014, lean=13, arms=36, camera=(1, .16, .7), wrong=[M('back', 'Torso leans back', 'torso', 'side', add(1, 1, lean=-24)), LONGS, STIFFL])
def side_wall(x=.58): return lambda g, at: g.box([x * g.S + .02, .95, 0], [.04, 1.9, 1.7], WALL, .008)
WALKB = dict(duty=.62, lift=.07, kick=0, bounce=-.008, low=.012, lean=0, arms=16, eb=16, amid=0, twist=3)
route('Backward Walk', 'q ca.8 ti.6 g.6 h.5', 1.5, [(0, 0, 0), (1, 0, -.86)], 2, **WALKB, camera=(-.8, .16, .8), things=side_wall(), also=lambda t, k: bend_(k, 1, **arm_to((.24, -.34, .16), (.2, -1, -.6), 'R', tw=95)), wrong=[M('forward', 'Torso leans forward', 'torso', 'side', add(1, 1, lean=16, nod=-8)), LONGS, LOOKF])
# --- agility ladder
LAD = dict(duty=.44, lift=.15, low=.034, bounce=.010, lean=7, kick=.02, arms=40, tilt=.3, camera=(.8, .34, 1), marks=False, off=26, land=16)
LADW = [LOOKF, FLATF, M('back', 'Torso leans back', 'torso', 'side', add(1, 1, lean=-16))]
G_ = .42
route('Ladder: One Foot In', 'ca hf.8 q.7', .56, [(0, 0, 0), (1, 0, 2 * G_)], [(0, 'R', .065, .21), (.5, 'L', -.065, .63)], id='ladder-one-in', things=ladder(G_), wrong=LADW, spot=(0, 0), **{**LAD, 'duty': .38})
route('Ladder: Two Feet In', 'ca hf.8 q.7', 1.0, [(0, 0, .04), (1, 0, 2 * G_ + .04)], [(0, 'R', .075, .22), (.25, 'L', -.075, .19), (.5, 'R', .075, .22 + G_), (.75, 'L', -.075, .19 + G_)], id='ladder-two-in', things=ladder(G_), wrong=LADW, **{**LAD, 'duty': .60})
route('Ladder: Side Steps', 'ab ca.9 q.6 ad.6', 1.04, [(0, .06, 0), (1, 2 * G_ + .06, 0)], [(0, 'R', .27, 0), (.25, 'L', .13, 0), (.5, 'R', .27 + G_, 0), (.75, 'L', .13 + G_, 0)], id='ladder-lateral', things=ladder(G_, along='x'), wrong=[LOOKF, FLATF, CROSSF], **{**LAD, 'duty': .62, 'camera': (.2, .36, 1), 'hold': .6})
route('Ladder: In and Out', 'ca q.7 ab.7 ad.6', .92, [(0, 0, 0), (1, 0, G_)], [(0, 'L', -.075, .0), (0, 'R', .075, .0), (.5, 'L', -.33, .21), (.5, 'R', .33, .21)], id='ladder-in-out', things=lambda g, at: ladder(G_)(g, lambda i, x, z: at(i, x, z + G_ / 2)), wrong=LADW, **{**LAD, 'duty': .60, 'lift': .12, 'arms': 0, 'also': lambda t, k: {**k, 'drop': .034 + .040 * np.cos(4 * np.pi * t), 'pside': 0, 'side': 0, 'twist': 0, 'pturn': 0, 'camera': None} and bend_({**k, 'drop': .030 + .034 * np.cos(4 * np.pi * t)}, 1, u=(.34, -1, .25), eb=84)})
XI = [.09, .0, -.18, -.09, .0, .18]; route('Ladder: Icky Shuffle', 'ca ab.9 hf.7 q.7 ad.5', 1.86, [(j / 6, (XI + XI[:1])[j], .03 + 2 * G_ * j / 6) for j in range(7)], [(0, 'L', -.02, .20), (1 / 6, 'R', .10, .22), (2 / 6, 'L', -.35, .38), (3 / 6, 'R', .02, .20 + G_), (4 / 6, 'L', -.10, .22 + G_), (5 / 6, 'R', .35, .38 + G_)], id='ladder-icky-shuffle', things=ladder(G_), wrong=LADW, soften=.07, **{**LAD, 'duty': .66, 'lift': .13})
def squares(g, at):
    S = 1.8; f = lambda q: float(np.clip((2.0 - abs(q[1])) / .3, 0, 1))
    def seg(a, b): g.move(1, .03, .004, 0xF2F4F5 * 0 + 0x9FB4C6, lambda i: (lambda q, p: V(q[0] + (p[0] - q[0]) * (1 - f(q)) / 2, .004, q[1]))(at(i, *a), at(i, *b)), lambda i: (lambda p, q: V(p[0] + (q[0] - p[0]) * (1 - f(p)) / 2, .004, p[1]))(at(i, *b), at(i, *a))) if a[1] == b[1] else g.move(1, .03, .004, 0x9FB4C6, lambda i: (lambda q: V(q[0], .004, np.clip(q[1], -2, 2)))(at(i, *a)), lambda i: (lambda q: V(q[0], .004, np.clip(q[1], -2, 2)))(at(i, *b)))
    for lap in range(-3, 4):
        z = lap * .9; seg((-.21, z - .225), (.21, z - .225)); seg((-.42, z + .225), (.42, z + .225)); seg((-.42, z + .675), (.42, z + .675)); [seg((x, z - .225), (x, z + .225)) for x in (-.21, .21)]; [seg((x, z + .225), (x, z + .675)) for x in (-.42, 0, .42)]
def hopsc(t, k): q = np.cos(8 * np.pi * t); return bend_({**k, 'drop': .034 + .045 * q, 'pside': 0, 'side': 0}, 1, u=(.75, -1, .1), eb=36, tw=130)
route('Hopscotch', 'ca q.8 ab.7 g.6 co.4', 2.3, [(0, 0, 0), (1, 0, 1.8)], [(0, 'L', -.03, 0), (.25, 'L', -.20, .45), (.25, 'R', .20, .45), (.5, 'R', .03, .9), (.75, 'L', -.20, 1.35), (.75, 'R', .20, 1.35)], things=squares, duty=.45, lift=.26, low=.03, bounce=0, lean=5, kick=.0, also=hopsc, marks=False, off=30, land=12, camera=(.75, .36, 1), wrong=[STIFFL, KNEEIN, LOOKF])

# --- walking
STEPW = dict(duty=.61, back=.05, lift=.075, kick=.04, low=.016, bounce=-.009, lean=3, arms=26, eb=24, amid=3, twist=5, off=44, land=-16, camera=(1, .14, .6)); ahead = lambda D: [(0, 0, 0), (1, 0, D)]
STILLA = M('arms', 'Arms hang still', 'shoulders', 'side', each(lambda k, x: k.update(uL=(.16, -1, .02), uR=(.16, -1, .02), ebL=10, ebR=10))); FWD = M('forward', 'Torso leans forward', 'torso', 'side', add(1, 1, lean=18, nod=-8))
route('Brisk Walking', 'q.8 g.8 h.7 ca hf.5 ti.4', .98, ahead(1.60), 2, wrong=[LONGS, FWD, STILLA], **{**STEPW, 'duty': .56, 'arms': 40, 'eb': 86, 'amid': 12, 'lean': 4})
def rolls(a, b): return lambda t, k: {**k, 'pside': a * np.sin(2 * np.pi * (t + .02)), 'side': -.9 * a * np.sin(2 * np.pi * (t + .02)), 'pturn': b * np.cos(2 * np.pi * (t + .25)), 'twist': -1.6 * b * np.cos(2 * np.pi * (t + .25))}
route('Race Walking', 'ca g.9 h.8 ti.6 ob.5 q.6', .66, ahead(1.72), 2, wrong=[M('bent', 'Knee is bent when the foot lands', 'knees', 'side', add(1, 1, drop=.045)), M('flight', 'Both feet leave the ground', 'feet', 'side', each(lambda k, x: k.update(fyL=num(k['fyL']) + .05, fyR=num(k['fyR']) + .05, drop=num(k['drop']) - .028))), FWD], also=rolls(6, 9), **{**STEPW, 'duty': .53, 'arms': 52, 'eb': 92, 'amid': 6, 'low': .004, 'bounce': -.004, 'wide': .035, 'lean': 4, 'land': -24, 'off': 46})
def tiptoe(t, k): k['drop'] -= .046; k['fpL'], k['fpR'] = max(k['fpL'], 40.), max(k['fpR'], 40.); return bend_(k, 1, u=(.42, -1, .05), eb=18)
route('Tiptoe Walk', 'ca ti.4 ab.4 co.3', 1.30, ahead(.96), 2, also=tiptoe, wrong=[M('drop', 'Heels sink', 'feet', 'side', each(lambda k, x: k.update(fpL=num(k['fpL']) * .45, fpR=num(k['fpR']) * .45, drop=num(k['drop']) + .026))), LONGS, LOOKF], **{**STEPW, 'land': 42, 'off': 50, 'lean': 0, 'arms': 10})
route('Crossover Walk', 'ab ad.9 ca.7 g.6 co.4', 1.44, ahead(1.02), 2, place=lambda j, s: (-.165, 0), around=.22, also=lambda t, k: bend_(k, 1, u=(1, -.42, .08), eb=18, el=(0, -.4, -1), tw=150), wrong=[M('turn', 'Hips turn with the legs', 'hips', 'front', each(lambda k, x: k.update(pturn=22 * np.sign(float(num(k['fzL']) - num(k['fzR'])))))), LOOKF, FWD], **{**STEPW, 'low': .034, 'camera': (.4, .18, 1)})
ON_LINE = lambda g, at: g.move(1, .05, .003, 0xD9A441, lambda i: V(at(i, 0, 0)[0], .002, -1.5), lambda i: V(at(i, 0, 0)[0], .002, 1.5)); TAN = {**STEPW, 'duty': .70, 'lift': .06, 'arms': 0, 'wide': .0, 'lean': 0, 'twist': 0, 'off': 26, 'land': -14, 'bounce': -.004, 'camera': (.75, .22, 1)}; BALA = lambda t, k: bend_(k, 1, u=(1, -.62, .10), eb=16, el=(0, -.4, -1), tw=150); WOBBLE = M('tilt', 'Torso sways from side to side', 'torso', 'front', add(1, 1, side=13))
route('Tandem Walk', 'ca ab.8 co.5 ti.6 q.4', 3.2, ahead(.56), 2, around=.12, things=ON_LINE, also=BALA, wrong=[LOOKF, M('wide', 'Feet land side by side', 'feet', 'front', add(1, 1, fw=.045)), WOBBLE], **TAN)
route('Backward Tandem Walk', 'ca ab.8 co.5 g.5 q.4', 3.6, ahead(-.56), 2, around=.12, things=ON_LINE, also=BALA, wrong=[LOOKF, M('wide', 'Feet land side by side', 'feet', 'front', add(1, 1, fw=.045)), WOBBLE], **{**TAN, 'land': 26, 'off': -8, 'kick': 0})
route('Walking with Head Turns', 'ca.8 ne.8 ab.6 co.5 q.5', 4.8, ahead(3.4), 8, also=lambda t, k: {**k, 'look': 48 * np.clip(1.5 * np.sin(2 * np.pi * t), -1, 1)}, wrong=[M('trunk', 'Shoulders turn with the head', 'shoulders', 'high', each(lambda k, x: k.update(twist=.6 * num(k['look']), look=.4 * num(k['look'])))), M('slow', 'Steps get shorter and wider', 'feet', 'front', each(lambda k, x: k.update(fw=0, fwL=num(k['fwL']) + .05, fwR=num(k['fwR']) + .05))), M('nod', 'Chin drops', 'neck', 'side', add(1, 1, nod=22))], **{**STEPW, 'camera': (.6, .16, 1)})
def low_bars(gap, h=.17, far=2.0, x=.40):
    def t(g, at):
        for lap in range(-3, 5):
            q = lambda i, lap=lap: at(i, 0, lap * gap)[1]; f = lambda i, q=q: float(np.clip((far - abs(q(i))) / .25, 0, 1)); g.move(0, .028, .028, SPOT, lambda i, q=q, f=f: V(-x * f(i), h * (f(i) > 0), q(i)), lambda i, q=q, f=f: V(x * f(i), h * (f(i) > 0), q(i))); [g.move(1, .10, .018, DARK, lambda i, s=s, q=q: V(s * x, 0, q(i)), lambda i, s=s, q=q, f=f: V(s * x, h * f(i), q(i))) for s in (-1, 1)]
    return t
STEPO = lambda p, s: dict(up=float(np.sin(np.pi * p) ** .5) * .85, hf=78 * np.sin(np.pi * p ** .9), kb=88 * np.sin(np.pi * p ** .8), ap=-8, ha=3)
route('Obstacle Step-Over Walk', 'hf q.8 g.6 ca.6 ab.6 co.4', 2.0, ahead(1.24), 2, swing=STEPO, leg='mix', lf='w', things=lambda g, at: low_bars(.62)(g, lambda i, x, z: at(i, x, z + .31)), wrong=[M('trip', 'Foot does not clear the bar', 'feet', 'side', each(lambda k, x: k.update(upL=.35 * num(k['upL']), upR=.35 * num(k['upR'])))), M('swing', 'Leg swings round the side', 'hips', 'front', each(lambda k, x: k.update(haL=34 * num(k['upL']), haR=34 * num(k['upR'])))), M('back', 'Torso leans back', 'torso', 'side', add(1, 1, lean=-14))], **{**STEPW, 'lift': .22, 'camera': (.9, .18, .8)})

# --- marches and skips: the free leg by its angles
gate = lambda p, a=.34, b=.34: soft(min(1, p / a)) * soft(min(1, (1 - p) / b))
def knee_up(hf=88, kb=98, ap=-10, ha=1, a=.36, b=.34): return lambda p, s: dict(up=gate(p, a, b), hf=hf, kb=kb, ap=ap, ha=ha)
def knee_claw(p, s): q = soft(np.clip((p - .42) / .26, 0, 1)); w = soft(np.clip((p - .70) / .30, 0, 1)); return dict(up=gate(p, .34, .20), hf=mix(88, 66, q) - 44 * w, kb=mix(100, 10, q) + 4 * w, ap=-10, ha=1)
def knee_open(p, s): q = soft(np.clip((p - .34) / .22, 0, 1)) * soft(np.clip((.92 - p) / .24, 0, 1)); return dict(up=gate(p, .32, .30), hf=mix(86, 62, q), ha=mix(1, 48, q), hr=mix(0, 62, q), kb=98, ap=-8)
MX = dict(leg='mix', lf='w'); LOWK = M('low', 'Knee stays low', 'knees', 'side', each(lambda k, x: k.update(hfL=min(float(num(k['hfL'])), 48.), hfR=min(float(num(k['hfR'])), 48.)))); LEANK = M('back', 'Torso leans back', 'torso', 'side', add(1, 1, lean=-14)); TOED = M('toes', 'Toes hang down', 'feet', 'side', add(1, 1, ap=38))
def pump(A=44, eb=92, amid=12, at=.0, up=0): return lambda t, k: (lambda c: bend_(k, 1, uR=(.18, -1, float(np.tan(np.radians(np.clip(amid + A * c, -70, 74))))), uL=(.18, -1, float(np.tan(np.radians(np.clip(amid - A * c, -70, 74))))), ebR=eb + 10 * c, ebL=eb - 10 * c, twist=-7 * c, pturn=4 * c))(np.cos(2 * np.pi * (t - at)))
IN_PLACE = [(0, 0, 0), (1, 0, 0)]; MAR = dict(duty=.58, lift=.10, kick=0, low=.008, bounce=-.004, lean=1, off=24, land=14, camera=(1, .14, .7), marks=False, **MX)
route('Marching in Place', 'hf q.8 ca.6 g.5 co.4', 1.24, IN_PLACE, 2, first='R', swing=knee_up(86, 92, -4), also=pump(40, 80), wrong=[LOWK, LEANK, STILLA], **MAR)
route('Slow High March', 'hf ca.7 g.7 ab.6 co.6 q.5', 6.0, IN_PLACE, 2, first='R', swing=lambda p, s: {**knee_up(88, 92, -4, 1, .30, .30)(p, s)}, armR='ik', hand='w', base=BARRE, wrong=[LOWK, LEANK, M('sway', 'Hips shift to the side', 'hips', 'front', add(1, 1, pside=9, side=-9))], **{**MAR, 'gear': support(), 'camera': (-.8, .14, 1), 'arms': 8, 'eb': 20, 'twist': 0, 'duty': .54})
route('Jogging in Place', 'ca q.8 hf.6 h.5 g.4', .66, IN_PLACE, 2, first='R', duty=.34, hop=.016, swing=lambda p, s: dict(up=gate(p, .3, .3), hf=24, kb=82, ap=14, ha=2), also=pump(30, 90), low=.030, bounce=.014, lean=3, off=34, land=16, marks=False, camera=(1, .14, .7), wrong=[STIFFL, FLATF, FWD], **MX)
MARCH = {**MAR, 'marks': True, 'duty': .56, 'off': 34, 'land': 12}
route('A-March', 'hf ca.8 g.7 q.6 co.5', 1.26, ahead(.86), 2, first='R', swing=knee_up(), also=pump(46), wrong=[LOWK, LEANK, TOED], **MARCH)
route('B-March', 'hf h.8 ca.8 g.7 q.6 co.5', 1.40, ahead(.92), 2, first='R', swing=knee_claw, also=pump(46), wrong=[LOWK, LEANK, M('reach', 'Foot lands far in front', 'feet', 'side', each(lambda k, x: k.update(fzL=num(k['fzL']) + .14 * (num(k['fzL']) > .1), fzR=num(k['fzR']) + .14 * (num(k['fzR']) > .1))))], **MARCH)
def skips(D, sec_=1.12, high=.075, x=.075, z=.05, a=.06, gap=.03):
    """A step, a hop on the same foot, then the other one. The hop lasts as long as a body needs to rise and fall that high. a: half of the time of a step on the floor."""
    air = float(np.sqrt(8 * high / 9.81)) / sec_; b = (.5 - 2 * a - air - gap) / 2; t1 = a + air + b; assert b > .04, 'no time to land'; return dict(points=ahead(D), sec=sec_, steps=[(t, s, x if s == 'R' else -x, t * D + z) for t, s in ((0, 'R'), (t1, 'R'), (.5, 'L'), (.5 + t1, 'L'))], long={0: 4 * a, 1: 4 * b, 2: 4 * a, 3: 4 * b}, hop={1: high, 3: high})
SKIP = dict(lift=.05, kick=0, low=.022, bounce=.012, lean=3, off=34, land=14, camera=(1, .15, .7), **MX)
def skipping(name, m, D, swing, wrong, sec_=1.12, high=.075, arms=pump(46, at=.17), side=None, **kw): q = skips(D, sec_, high); q = {**q, **(side([t for t, *_ in q['steps']]) if side else {})}; route(name, m, q.pop('sec'), q.pop('points'), q.pop('steps'), swing=swing, also=arms, wrong=wrong, **{**SKIP, **q, **kw})
skipping('A-Skip', 'hf ca.9 q.7 g.7 co.5', 1.10, knee_up(), [LOWK, LEANK, TOED])
skipping('B-Skip', 'hf h.9 ca.9 g.7 q.6', 1.20, knee_claw, [LOWK, LEANK, STIFFL], 1.20)
skipping('C-Skip', 'hf ab.9 ca.9 g.7 q.6', 1.04, knee_open, [LOWK, LEANK, M('twist', 'Hips turn with the leg', 'hips', 'front', each(lambda k, x: k.update(pturn=24 * float(num(k['haR']) - num(k['haL'])) / 48)))], 1.24, camera=(.6, .15, 1))
skipping('Skipping', 'ca q.8 g.7 hf.7 co.4', 1.55, knee_up(72, 88, 4), [STIFFL, FLATF, STILLA], 1.20, .10, pump(48, 74, at=.18), low=.028)
def thrown_arm(q, s):
    """The arm of a high skip: q 1 up in front, -1 behind the hip. The elbow always points away from the bend."""
    a = np.radians(-23.5 + 101.5 * q - 10 * q * q); c, z = float(np.cos(a)), float(np.sin(a)); return {'u' + s: (.19, z, c), 'el' + s: (.22, -c, z), 'eb' + s: 62 - 20 * q}
def throw_up(t, k): q = np.cos(2 * np.pi * (t - .19)); return bend_(k, 1, **thrown_arm(q, 'R'), **thrown_arm(-q, 'L'))
skipping('Power Skip for Height', 'g q.9 ca hf.8 h.7', 1.5, knee_up(96, 100, -4, a=.40, b=.30), [LOWK, STIFFL, FWD], 1.64, .22, throw_up, low=.035)
skipping('Power Skip for Distance', 'g h.9 ca.9 q.8 hf.7', 3.1, knee_up(84, 86, 0, a=.40, b=.30), [LOWK, STIFFL, LEANK], 1.46, .15, pump(58, 84, at=.18), low=.035, lean=8)
skipping('Backward Skip', 'ca q.9 g.7 hf.7 h.5', -1.0, knee_up(70, 96, 4), [M('back', 'Torso leans back', 'torso', 'side', add(1, 1, lean=-18)), STIFFL, LONGS], 1.12, .07, pump(40, 86, at=.17), lean=6, off=14, land=30)
skipping('Lateral Skip', 'ab hf.9 ca.9 ad.7 q.6 g.6', 1.0, knee_up(82, 98, -4), [M('turn', 'Hips turn towards the way', 'hips', 'front', add(1, 1, turn=34)), STIFFL, LOWK], 1.16, .075, side=lambda T: dict(points=[(0, 0, 0), (1, 1.0, 0)], steps=[(t, s, t + x, 0) for t, s, x in zip(T, 'RRLL', (.17, .15, -.13, -.11))]), camera=(.16, .16, 1), spread=0, crouch=0)
route('Walking Toe Kicks', 'h hf.9 ca.6 co.5 g.4', 2.5, ahead(.96), 2, first='R', swing=lambda p, s: dict(up=gate(p, .25, .25), hf=mix(-14, 86, soft(min(1, p / .52))) if p < .52 else mix(86, 22, soft((p - .52) / .48)), kb=5, ap=-12, ha=0), leg='mix', lf='w', duty=.56, lift=.06, low=.010, bounce=0, lean=0, off=34, land=-10, camera=(1, .14, .6), wrong=[M('bent', 'Knee bends', 'knees', 'side', add(1, 1, kb=34)), FOLDED, M('heel', 'Heel of the standing leg lifts', 'feet', 'side', each(lambda k, x: k.update(fpL=max(float(num(k['fpL'])), 22.), fpR=max(float(num(k['fpR'])), 22.))))],
      also=lambda t, k: (lambda a, b: bend_(k, 1, uR=(.12, -1 + .98 * a, .10 + .9 * a), uL=(.12, -1 + .98 * b, .10 + .9 * b), eb=8, tw=150, twist=-10 * a + 10 * b))(max(0, np.cos(2 * np.pi * (t - .02))) ** 1.6, max(0, np.cos(2 * np.pi * (t - .52))) ** 1.6))
route('Straight-Leg Run', 'h g.9 hf.7 ca.7 co.4', .74, ahead(1.44), 2, first='R', swing=lambda p, s: dict(up=gate(p, .16, .16), hf=mix(-24, 50, soft(min(1, p / .56))) if p < .56 else mix(50, 4, soft((p - .56) / .44)), kb=6, ap=-14, ha=0), leg='mix', lf='w', duty=.34, hop=.018, lift=.08, low=.006, bounce=.004, lean=-4, off=24, land=6, camera=(1, .14, .6), also=pump(42, 88), wrong=[M('bent', 'Knee bends', 'knees', 'side', add(1, 1, kb=34)), M('back', 'Torso leans back', 'torso', 'side', add(1, 1, lean=-14)), FLATF])
route('Ankling', 'ca ti.7 hf.6 h.4', .74, ahead(.62), 2, first='R', swing=lambda p, s: dict(up=gate(p, .3, .3), hf=34, kb=72, ap=-10, ha=1), leg='mix', lf='w', duty=.48, lift=.08, low=.018, bounce=.006, lean=4, off=40, land=10, camera=(1, .14, .6), also=pump(26, 90), wrong=[TOED, FLATF, LONGS])

# --- runs that change speed, starts, loads on the back
from route import Way, stances
from sets.r_cardio import RUNM, WALKM, foot, hill, poles, run
SLOWL = M('long', 'Steps are too long', 'feet', 'side', add(1, 1, 'L', fz=.09), add(1, 1, 'R', fz=.09)); HEAD = M('head', 'Head drops', 'neck', 'side', add(1, 1, nod=26)); TIGHT = M('shrug', 'Shoulders rise', 'shoulders', 'front', add(1, 1, sh=(0, .062, 0)))
run('Strides', .56, L=.29, B=.45, duty=.32, lift=.42, heel=56, lean=8, arms=48, bounce=.022, low=.024); ALL[-1]['wrong'] = [TIGHT, M('back', 'Torso leans back', 'torso', 'side', add(1, 1, lean=-16)), SLOWL]
def pace(segs, back=.055):
    """A run whose speed changes: (metres a second, seconds a step, steps). A foot stays down while the body passes over it, a little longer behind than in front, whatever the speed does meanwhile."""
    S = [(v, dt) for v, dt, n in segs for _ in range(n)]; T = sum(dt for _, dt in S); n = len(S); t = (np.cumsum([0] + [dt for _, dt in S]) / T).tolist(); z = np.cumsum([0] + [v * dt for v, dt in S]).tolist(); V_ = [v for v, _ in S]
    way = Way([(a, 0, b) for a, b in zip(t, z)], T, .05); steps, long = [], {}
    for j, v in enumerate(V_):
        s = 'LR'[j % 2]; over = float(np.interp(v, [1.3, 2., 2.7, 4.], [.82, .76, .70, .74])); lo, hi = 0., .1      # how far the body moves over a foot that is down
        for _ in range(30): q = (lo + hi) / 2; lo, hi = (q, hi) if way.at(t[j] + q)[1] - way.at(t[j] - q)[1] < over else (lo, q)
        steps.append((t[j], s, -.07 if s == 'L' else .07, float(way.at(t[j] + q)[1] + way.at(t[j] - q)[1]) / 2 - back)); long[j] = q * n
    fast = lambda x: float(np.clip((np.interp(x, [a + lap for lap in (-1, 0, 1) for a in t[:-1]], V_ * 3) - 1.3) / 1.4, 0, 1))
    return dict(sec=T, points=[(a, 0, b) for a, b in zip(t, z)], steps=steps, long=long, lifts={j: float(np.interp(v, [1.3, 2., 2.7, 4.], [.07, .15, .26, .38])) for j, v in enumerate(V_)}, soften=.05), fast
def paced(name, m, segs, wrong, walk=26, **kw):
    q, fast = pace(segs); route(name, m, q.pop('sec'), q.pop('points'), q.pop('steps'), also=lambda t, k: {**k, 'ebL': mix(walk, k['ebL'], fast(t)), 'ebR': mix(walk, k['ebR'], fast(t)), 'lean': k['lean'] + 3 * fast(t)}, wrong=wrong, **{**q, **dict(low=.024, bounce=.006, lean=2, kick=.12, arms=38, amid=5, tilt=.6, reach=.2, carry=False, camera=(1, .14, .6), per=5), **kw})
paced('Run-Walk Intervals', RUNM, [(1.35, .52, 4), (2.0, .42, 2), (2.7, .35, 6), (1.9, .43, 2)], [M('fast', 'Running parts are too fast', 'torso', 'side', add(1, 1, lean=12)), SLOWL, TIGHT])
paced('Fartlek Run', RUNM, [(2.2, .38, 6), (3.0, .34, 2), (3.9, .30, 6), (3.0, .34, 2)], [TIGHT, SLOWL, M('back', 'Torso leans back', 'torso', 'side', add(1, 1, lean=-16))], 92)
def nordic(p): q = gait(**{**WALK, 'L': .35, 'B': .36, 'lean': 8, 'arms': 36, 'eb': 40, 'amid': 8})(p); q.update(tw=88); return q
cycle('Nordic Walking', WALKM + ' la.6 tr.7 rd.4', nordic, 1.10, base=WB, rig='grip', gear=poles, give=.992, wrong=[M('arms', 'Arms stay bent and still', 'elbows', 'side', put(.8, .8, u=(.16, -1, .30)), put(.8, .8, eb=88)), FWD, SLOWL])
def ruck(g):
    c = lambda f, d: (lambda i: g.bone('chest', g.b.p['waist'] + V(0, f, d - .012), i)); g.move(1, .31, .19, 0x5C6B4A, c(-.06, -.21), c(.40, -.21)); g.move(1, .25, .10, 0x4B5A3C, c(-.02, -.32), c(.22, -.32)); [g.move(1, .035, .012, 0x3A4630, lambda i, s=s: c(.36, -.10)(i) + g.M[i][1][:, :3] @ V(s * .105, 0, 0), lambda i, s=s: c(.395, -.12)(i) + g.M[i][1][:, :3] @ V(s * .105, 0, 0)) for s in (-1, 1)]
cycle('Rucking', WALKM + ' tp.6 co.5 ub.4', gait(**{**WALK, 'lean': 9, 'arms': 15, 'eb': 28, 'L': .27, 'B': .29}), 1.12, base=WB, rig='palm', gear=ruck, wrong=[M('forward', 'Torso leans too far forward', 'torso', 'side', add(1, 1, lean=20, nod=-8)), HEAD, SLOWL])
route('Duck Walk', 'q g.8 ca.8 co.5 ad.5', 2.0, ahead(.72), 2, duty=.66, lift=.05, kick=0, low=.285, bounce=0, lean=20, arms=0, amid=52, eb=30, wide=.10, off=52, land=6, tilt=.2, camera=(1, .16, .8), base=dict(kn=(.42, .15, 1)), wrong=[M('rise', 'Hips rise with each step', 'hips', 'side', add(1, 1, drop=-.10)), FOLDED, KNEEIN])
hold_ = lambda t, a, b, w=.06: soft(min(1, max(0, (t - a) / w))) * soft(min(1, max(0, (b - t) / w)))
def grabs(t, k):
    l, r = hold_(t, .10, .38), hold_(t, .60, .88); 
    for s, w, o in (('L', l, r), ('R', r, l)): k['h' + s] = tuple(V(.08, -.56, .06) * (1 - w - o) + V(-.045, -.50, -.335) * w + V(.10, .50, .12) * o); k['th' + s] = tuple(unit(V(-.2, 0, 1) * (1 - w - o) + V(-1, 0, .2) * w + V(-.5, .1, .8) * o)); k['el' + s] = tuple(unit(V(.5, .1, -1)))
    k['hip'] = (.03 * l - .03 * r, 0, 0); return k
def at_stretch(**d):
    """A mistake of the stretch only: none of it while walking, so that it is shown with the heel held."""
    def put_(k, x):
        w = max(float(np.clip(num(k.get('up' + s, 0)), 0, 1) * np.clip((num(k.get('kb' + s, 0)) - 60) / 60, 0, 1)) for s in 'LR')
        for n, v in d.items(): k[n] = num(k.get(n, 0)) + v * w
    return each(put_)
route('Walking Quad Stretch', 'q hf.7 ca.5 ab.4', 7.0, [(0, 0, -.10), (.08, 0, 0), (.42, 0, 0), (.58, 0, .45), (.92, 0, .45), (1, 0, .80)], **stances([(-.05, .55, 'R', .045, 0), (.45, 1.05, 'L', -.045, .45)]), soften=.05, carry=False, swing=lambda p, s: (lambda q: dict(up=gate(p, .24, .13), hf=mix(-10, 24, q), kb=mix(134, 26, q), ap=mix(26, -6, q), ha=0))(soft(np.clip((p - .68) / .24, 0, 1))), leg='mix', lf='w', low=.004, bounce=0, lean=0, tilt=0, reach=0, lift=.08, off=20, land=-4, arm='ik', also=grabs, soft=True, twist=0, camera=(1, .14, .35), per=12, wrong=[M('arch', 'Lower back arches', 'back', 'side', at_stretch(bend=-22, lean=8)), M('open', 'Knee drifts out to the side', 'knees', 'front', add(1, 1, ha=24)), M('fold', 'Torso leans forward', 'torso', 'side', at_stretch(lean=16))])
def scoop(t, k):
    for s, a in (('L', 0.), ('R', .5)):
        q = (t - a) % 1; w = hold_(q, .05, .40, .11); k['lean'] = k['lean'] + 62 * w; k['bend'] = k.get('bend', 0) + 8 * w; k['fp' + s] = -24 * hold_(q, -.04, .42, .08) if q < .46 or q > .96 else k['fp' + s]; k['hip'] = (0, 0, k.get('hip', (0, 0, 0))[2] - .15 * w); k['drop'] += .05 * w
        arm = np.interp(q, [0, .10, .24, .38, .50], [-20, -50, 40, 118, 0]) if q < .5 else 0
        if q < .5: k['uL'] = k['uR'] = (.16, -float(np.cos(np.radians(arm))), float(np.sin(np.radians(arm)))); k['ebL'] = k['ebR'] = 12
    return k
route('Walking Hamstring Scoop', 'h ca.7 g.6 lb.5', 6.0, [(0, 0, -.04), (.05, 0, .10), (.40, 0, .12), (.50, 0, .56), (.55, 0, .70), (.90, 0, .72), (1, 0, 1.16)], **stances([(-.02, .90, 'L', -.085, .42), (.48, 1.40, 'R', .085, 1.02)]), soften=.05, low=.02, bounce=0, lean=0, tilt=0, reach=0, lift=.10, kick=0, off=30, land=-24, twist=0, carry=False, also=scoop, camera=(1, .14, .45), per=12, af='w', wrong=[FOLDED, M('bent', 'Front knee bends', 'knees', 'side', add(1, 1, drop=.035)), TEMPO])
# starts: lean, a few quick steps, slow down
def sped(speeds, rows, far=4.95):
    """A straight way from how fast it goes, (t, speed), stretched to `far` metres. rows: when a foot comes down and leaves, its side, how far out it is, and how far ahead of the body in the middle of the step.
    A row with a sixth value True stands at that place itself, where the loop begins and ends."""
    T = np.linspace(0, 1, 201); v = np.interp(T, *zip(*speeds)); z = np.concatenate([[0], np.cumsum((v[1:] + v[:-1]) / 2)]); z = z * far / z[-1]; at = lambda t: float(np.interp(t % 1, T, z))
    return [(float(t), 0, float(q)) for t, q in zip(T, z)], stances([(a, b, k, x, q + far * (b > 1.1) if o else at((a + b) / 2) + q) for a, b, k, x, q, *o in rows])
WAYF, STEPF = sped([(0, 0), (.14, 0), (.20, .13), (.26, .37), (.33, .85), (.40, 1.6), (.48, 2.5), (.55, 2.8), (.62, 2.75), (.72, 2.1), (.82, 1.0), (.90, .22), (.95, 0), (1, 0)], [(.395, .455, 'R', .07, -.09), (.46, .518, 'L', -.07, -.08), (.52, .578, 'R', .07, -.05), (.585, .645, 'L', -.07, -.02), (.655, .725, 'R', .08, .05), (.735, .82, 'L', -.08, .10), (.83, 1.335, 'R', .08, 0, True), (.90, 1.385, 'L', -.08, 0, True)])
START = dict(soften=.03, lift=.24, low=.022, bounce=.010, lean=2, kick=.14, arms=52, amid=10, eb=90, tilt=.9, reach=.1, camera=(1, .14, .45), per=9, lifts={6: .10, 7: .12}); RISEN = M('up', 'Torso comes up too early', 'torso', 'side', each(lambda k, x: k.update(lean=num(k['lean']) * .3)))
def fall(t, k):
    """The whole body leans from the ankles like a falling pole. The first step catches it."""
    still = 1 - soft(np.clip((t - .31) / .09, 0, 1)) if t < .5 else soft(np.clip((t - .84) / .08, 0, 1)); d = min(.42, float(np.interp(t, [q[0] for q in WAYF], [q[2] for q in WAYF]))) if t < .5 else 0.
    k['lean'] = mix(k['lean'], float(np.degrees(np.arcsin(d / .87))), still) + 14 * float(soft(np.clip((t - .33) / .07, 0, 1)) * (1 - soft(np.clip((t - .42) / .16, 0, 1)))); k['drop'] = mix(k['drop'], .6 * (.87 - np.sqrt(.87 ** 2 - d * d)) / 1.82, still); return bend_({**k, 'nod': 0}, still, u=(.14, -1, .02), eb=16)
route('Falling Start', 'q g h.8 ca.9 co.5', 4.4, WAYF, **STEPF, off={7: 48}, also=fall, wrong=[M('fold', 'Body folds at the hips', 'hips', 'side', each(lambda k, x: k.update(lean=num(k['lean']) * 1.0 + 26 * (num(k['uL'])[2] < .1) * (num(k['lean']) > 5)))), RISEN, SLOWL], **START)
def set_pose(t, a, b, w=.07): return 1 - soft(np.clip((t - a) / .08, 0, 1)) if t < .5 else soft(np.clip((t - b) / w, 0, 1))
def fists(k, q=0.):
    """Arms bent at a right angle, as the fists of arm='mix'. q: how far they are on their way to the floor."""
    for s in 'LR': a = unit(V(*k['u' + s])); k['h' + s] = tuple(a * .276 + unit(V(-.12, a[2], -a[1])) * .33); k['th' + s] = tuple(unit(V(-.25, -a[1], -a[2] * .6 + .1))); k['el' + s] = tuple(unit(mix(a, V(.35, -.1, -1), q)))      # the elbow is where the upper arm points
    return k
def three_point(t, k):
    """One hand on the floor, the other arm bent by the hip."""
    q = set_pose(t, .285, .90); u = 1 - soft(np.clip((t - .28) / .05, 0, 1)) if t < .5 else soft(np.clip((t - .93) / .05, 0, 1)); k['lean'] = mix(k['lean'], 96, q); k['bend'] = 8 * q; k['drop'] = mix(k['drop'], .158, q); k['nod'] = mix(k.get('nod', 0), -10, q); k['hip'] = (0, 0, -.03 * q); k['flL'] = u; k['hwL'] = (.12, .0, .45); k['fpR'] = mix(k['fpR'], 24, q); k['fpL'] = mix(k['fpL'], 50, q); fists(k, q)
    k['hR'] = tuple(mix(V(*k['hR']), V(.09, -.20, -.36), q)); k['thR'] = tuple(unit(mix(V(*k['thR']), V(-.2, .1, 1), q))); k['elR'] = tuple(unit(mix(V(*k['elR']), V(.35, 1, -.5), q))); return k
LOWS = M('low', 'Hips stay too low', 'hips', 'side', each(lambda k, x: k.update(drop=num(k['drop']) + .09 * (num(k['lean']) > 50)))); HIGHH = M('head', 'Head looks far ahead', 'neck', 'side', each(lambda k, x: k.update(nod=num(k['nod']) - 26 * (num(k['lean']) > 40))))
def outs(back, front):
    """From a stance to a run. The foot behind takes the first step, the one in front pushes longest. back, front: where they stand."""
    return sped([(0, 0), (.25, 0), (.29, .5), (.33, 1.3), (.40, 2.2), (.48, 2.7), (.56, 2.85), (.64, 2.7), (.73, 1.95), (.82, .9), (.88, .22), (.92, 0), (1, 0)], [(-.14, .345, 'R', .09, front, True), (-.17, .29, 'L', -.09, back, True), (.36, .42, 'L', -.07, -.10), (.425, .487, 'R', .07, -.09), (.495, .552, 'L', -.07, -.05), (.56, .627, 'R', .07, -.01), (.635, .707, 'L', -.08, .05), (.715, .80, 'R', .08, .10)])
WAY3, STEP3 = outs(-.42, -.02); WAYB, STEPB = outs(-.40, .03)
STA = {**START, 'lifts': {0: .08, 1: .06}, 'per': 9}
def rising(f):
    """Out of the set position the trunk comes up little by little: about 45 degrees on the first step, still leaning on the fourth. One arm drives forward and the other back."""
    def g(t, k):
        k = f(t, k)
        if not .283 < t < .80: return k
        w = float(soft(np.clip((t - .29) / .04, 0, 1)) * (1 - soft(np.clip((t - .70) / .10, 0, 1)))); k['lean'] = mix(k['lean'], float(np.interp(t, [.29, .33, .40, .50, .62, .80], [62, 52, 43, 32, 18, 4])), w); k['nod'] = mix(k.get('nod', 0), -8, w)
        v = float(soft(np.clip((t - .283) / .055, 0, 1)) * (1 - soft(np.clip((t - .37) / .05, 0, 1))))
        for s, u, h, th in (('R', (.16, -.45, .88), (.10, -.06, .42), (-.3, .9, .3)), ('L', (.18, -.45, -.87), (.12, -.38, -.28), (-.3, .2, .9))):
            for n, q in (('h', h), ('th', th), ('el', (.3, -.6, -.7) if s == 'R' else (.25, -.15, -1))): k[n + s] = tuple(mix(V(*k[n + s]), V(*q), v))
        return k
    return g
route('Three-Point Start', 'q g h.8 ca.9 co.5', 4.4, WAY3, **STEP3, off={0: 48, 1: 52}, also=rising(three_point), arm='mix', af='w', palm=True, base=dict(hy=0), wrong=[RISEN, LOWS, SLOWL], **{**STA, 'rig': 'palm-flat'})
def blocks_(g, at):
    for lap in range(-1, 2):
        for s, z, k in ((1, .06, 'R'), (-1, -.36, 'L')):
            def pt(i, dz, y, s=s, z=z, lap=lap): q = at(i, s * .085, z + dz + lap * 4.95); w = float(abs(q[1]) < 1.7); return V(q[0], y * w, q[1])
            g.move(1, .10, .03, 0x3B4248, lambda i, p=pt: p(i, .01, .035), lambda i, p=pt: p(i, -.11, .185)); g.move(0, .022, .022, STEEL, lambda i, p=pt: p(i, -.12, .0), lambda i, p=pt: p(i, -.11, .17))
        def rail(i, dz, lap=lap): q = at(i, 0, dz + lap * 4.95); return V(q[0], .012, q[1])
        g.move(1, .05, .02, STEEL, lambda i, r=rail: r(i, -.85) if abs(r(i, 0)[2]) < 1.7 else V(0, .012, 0), lambda i, r=rail: r(i, .12) if abs(r(i, 0)[2]) < 1.7 else V(0, .012, 0))
def on_marks(t, k):
    """On the marks with one knee down, hips up, out."""
    q = set_pose(t, .285, .90); u = 1 - soft(np.clip((t - .285) / .045, 0, 1)) if t < .5 else soft(np.clip((t - .93) / .05, 0, 1)); up = soft(np.clip((t - .10) / .08, 0, 1)) if t < .5 else 0.; k['lean'] = mix(k['lean'], mix(88, 108, up), q); k['bend'] = 8 * q; k['drop'] = mix(k['drop'], mix(.222, .118, up), q); k['nod'] = mix(k.get('nod', 0), -4, q); k['hip'] = (0, 0, mix(-.02, .07, up) * q)
    fists(k, q)
    for s in 'LR':
        k['fl' + s] = u; k['hw' + s] = (.215, .0, .50); k['fp' + s] = mix(k['fp' + s], 46 if s == 'R' else mix(74, 56, up), q); k['fy' + s] = k['fy' + s] + .055 * q * (t < .36 or t > .8)
    return k
route('Sprint Start from Blocks', 'q g h.9 ca.9 co.5 tr.3', 4.8, WAYB, **STEPB, off={0: 50, 1: 60}, also=rising(on_marks), arm='mix', af='w', palm=True, base=dict(hy=0), things=blocks_, wrong=[RISEN, LOWS, HIGHH], **{**STA, 'rig': 'palm-flat'})
def counter(z=.47, y=.93): return lambda g: (g.box([0, y - .02, z + .17], [1.9, .04, .40], WOOD, .008), [g.beam([s * .88, 0, z + .17], [s * .88, y - .03, z + .17], .06, .34, 0xDDE2E6) for s in (-1, 1)])
dance('Sideways Walk', 'ab ad.8 ca.6 g.5', [dict(R=(.06, 0), w=1), dict(L=(-.14, 0), w=0), dict(R=(.44, 0), w=1), dict(L=(.24, 0), w=0), dict(L=(-.14, 0), w=-1), dict(R=(.06, 0), w=0), dict(L=(-.52, 0), w=-1), dict(R=(-.32, 0), w=0)], 8.0, arm_to((.05, -.42, .33), (1, -.4, -.5), tw=170, wr=-12), sway=3, drop=.010, bounce=.0, gear=counter(), camera=(-.55, .24, -1), wrong=[FWD, M('turn', 'Hips turn towards the way', 'hips', 'high', add(1, 1, turn=24)), LOOKF])
# --- stairs: they come down as fast as the body climbs
def stairs(name, m, sec, each_=1, rise=.17, run_=.28, duty=.62, lean=8, arms=14, eb=30, lift=.07, rail=False, wrong=None, hop=0., low=.02, amid=8):
    D, H = 2 * each_ * run_, 2 * each_ * rise; TOP = .60; LOWEST = TOP - H * duty
    def ft(q):
        q = q % 1
        if q < duty: s = q / duty; return dict(fz=.26 * each_ ** .4 - D * q, fy=TOP - H * q, fp=track(q, [(0, 0), (duty * .55, 0), (duty, 30)]))
        s = (q - duty) / (1 - duty); z0, y0 = .26 * each_ ** .4 - D * duty, LOWEST; return dict(fz=mix(z0, .26 * each_ ** .4, soft(s)) - .06 * np.sin(np.pi * s), fy=mix(y0, TOP, soft(min(1, s * 1.25))) + lift * np.sin(np.pi * s), fp=mix(30, 0, soft(s)) + 12 * np.sin(np.pi * s))
    def f(p):
        a = lambda q: dict(u=(.18, -1, float(np.tan(np.radians(amid + arms * cos(q))))), eb=eb + (12 * cos(q) if eb > 60 else 0)); o = {**both({**ft(p), **a(p + .5)}, {**ft(p + .5), **a(p)}), 'drop': low + .012 * cos(2 * p - duty) - LOWEST / 1.82 - hop * max(0, sin(2 * p - .5 + duty)) / 1.82, 'lean': lean, 'pside': 2 * sin(p), 'twist': 5 * cos(p), 'hip': (0, 0, .06)}
        if rail: o.update(uR=(.42, -.62, .75), ebR=34, elR=(.6, -.5, -1), twR=130)
        return o
    def g_(g):
        S = g.S; n = g.n - 1; k = rise / run_; y0 = lambda z: (TOP + (z - .26 * each_ ** .4) * k)
        for j in range(-5, 7):
            def edge(i, j=j): return V(0, (TOP + (j * rise - H * (i / n))) * S, (.26 * each_ ** .4 + .03 + j * run_ - D * (i / n)) * S)
            def on(i, e=edge): y = e(i)[1]; return .02 < y < 1.42 * S
            w = lambda i, s, dy=0., dz=0., e=edge, o=on: (e(i) + V(s * .40, dy, dz)) if o(i) else V(0, .3, .3); g.move(1, (run_ + .02) * S, .035, 0x8A929A, lambda i, w=w: w(i, -1, -.0175), lambda i, w=w: w(i, 1, -.0175)); g.move(1, .02, rise * S - .03, 0xB9C0C6, lambda i, w=w: w(i, -.98, -.03 - rise * S / 2 + .015, -run_ * S / 2), lambda i, w=w: w(i, .98, -.03 - rise * S / 2 + .015, -run_ * S / 2))
        zb = .26 * each_ ** .4 - TOP / k; zt = zb + 1.42 / k
        for s in (-1, 1): g.beam([s * .42, -.19, zb * S], [s * .42, (1.42 - .19) * S, zt * S], .05, .18, 0x5E666E)
        s = 1; hy = .92; g.tube([s * .42, hy * S, zb * S], [s * .42, (1.42 + hy) * S, zt * S], .02, WOOD); [g.beam([s * .42, y0(z) * S, z * S], [s * .42, (y0(z) + hy) * S, z * S], .035) for z in (zb + .05, zt - .05)]
    cycle(name, m, f, sec, base=dict(fw=.050, fo=5, kn=(.1, .3, 1), el=(.35, 0, -1), tw=80), rig='palm', gear=g_, camera=(-1, .14, .30), wrong=wrong)
HALFF = M('toes', 'Only the toes are on the step', 'feet', 'side', add(1, 1, fz=-.10, fp=14)); PULLR = M('forward', 'Torso leans too far forward', 'torso', 'side', add(1, 1, lean=24, nod=-14))
stairs('Stair Climbing', 'q g.9 h.6 ca.7', 1.40, rail=True, low=-.030, wrong=[PULLR, HALFF, M('knees', 'Knees cave in', 'knees', 'home', add(1, 1, kn=(-.7, 0, .2)))])
stairs('Stair Run', 'q g.9 ca.9 h.6 hf.6', .62, duty=.44, lean=14, arms=44, eb=92, lift=.13, hop=.03, low=-.030, wrong=[PULLR, LOOKF, STILLA])
stairs('Stair Bounding', 'g q.9 ca.8 h.7 hf.6', .96, each_=2, duty=.50, lean=18, arms=54, eb=88, lift=.14, hop=.04, low=.0, wrong=[PULLR, M('knees', 'Knees cave in', 'knees', 'home', add(1, 1, kn=(-.7, 0, .2))), STILLA])

# --- against something
def at_wall(z): return lambda g: g.box([0, 1.05 * g.S, z + .03], [1.3, 2.1 * g.S, .06], WALL, .01)
DRV = lambda s, o: {'fz' + o: -.72, 'fp' + o: 42, 'up' + o: 0, 'up' + s: 1, 'hf' + s: 76, 'kb' + s: 92, 'ap' + s: -8, 'fz' + s: -.55, 'fy' + s: .1}; DA, DB = DRV('L', 'R'), DRV('R', 'L'); MIDD = dict(upL=.5, upR=.5, hfL=20, hfR=20, kbL=88, kbR=88, fzL=-.64, fzR=-.64, fyL=.10, fyR=.10, fpL=36, fpR=36, hip=(0, .885, -.30))
ex('Wall Drive', 'hf g.8 ca.8 q.7 co.7', [DA, DA, MIDD, DB, DB, MIDD], 2.4, [0, .36, .43, .5, .86, .93], dict(hip=(0, .870, -.31), lean=35, nod=-6, fw=.05, fo=2, fl=1, hw=(.19, 1.30, .555), el=(.7, -.8, -.4), ha=1), flow=True, fast=95, root='fix', leg='mix', lf='w', arm='mix', palm=True, onto=ONTO_FRONT, rig='palm-flat', real=('hw',), gear=at_wall(.555), camera=(1, .14, .2), wrong=[M('pike', 'Hips push back', 'hips', 'side', add(1, 1, hip=(0, -.02, -.10), lean=14)), LOWK, M('arch', 'Lower back arches', 'back', 'side', add(1, 1, bend=-18, lean=6))])
run('Downhill Running', .66, 'q g.8 ca.8 h.6 ti.5 co.4', slope=-9, L=.27, B=.29, lift=.24, lean=4, arms=34, heel=40, toe=2, gear=hill(-9), bounce=.022, low=.040); ALL[-1]['wrong'] = [M('back', 'Torso leans back', 'torso', 'side', add(1, 1, lean=-20)), SLOWL, STIFFL]
def tether(g):
    z = -1.75; p = lambda s: (lambda i: g.at('hips', i) + g.M[i][0][:, :3] @ V(s * .10, .035, -.125)); g.beam([0, 0, z], [0, 1.25 * g.S, z], .07); g.box([0, .02, z], [.5, .04, .5]); [g.stretch(V(0, .98 * g.S, z), p(s), .04) for s in (-1, 1)]; belt(g)
def belt(g, y=.030, color=DARK):
    P = [(np.sin(a), np.cos(a)) for a in np.linspace(0, 2 * np.pi, 13)]
    for (a, b), (c, d) in zip(P, P[1:]): q = lambda x, z: (lambda i: g.at('hips', i) + g.M[i][0][:, :3] @ V(.178 * x, y, .130 * z + .010)); g.move(1, .05, .012, color, q(a, b), q(c, d))
run('Resisted Sprint with Band', .66, L=.12, B=.50, duty=.42, lift=.34, heel=58, toe=12, lean=26, arms=54, bounce=.012, low=.040, gear=tether); ALL[-1]['wrong'] = [M('up', 'Torso too upright', 'torso', 'side', add(1, 1, lean=-24)), M('fold', 'Body folds at the hips', 'hips', 'side', add(1, 1, lean=22, hip=(0, 0, -.06))), SLOWL]
CV, DECK = .24, .20
def curved(p):
    q = gait(L=.24, B=.34, duty=.36, lift=.28, heel=46, toe=2, lean=6, bounce=.016, low=.024, arms=34)(p)
    for s in 'LR': z = q['fz' + s]; q['fy' + s] += CV * z * z; q['fp' + s] -= float(np.degrees(np.arctan(2 * CV * z)))
    return q
def curved_deck(g):
    y = lambda z: DECK + CV * z * z / g.S; Zs = np.linspace(-.85, .85, 18)      # the feet follow the same curve, in the units of the body
    for a, b in zip(Zs, Zs[1:]): g.beam([0, y(a) - .012, a], [0, y(b) - .012, b], .50, .022, 0x24282C); [g.beam([s * .31, y(a) + .015, a], [s * .31, y(b) + .015, b], .09, .10, FRAME) for s in (-1, 1)]
    for s in (-1, 1): [g.beam([s * .31, 0, z], [s * .31, y(z), z], .06) for z in (-.62, .62)]; g.beam([s * .35, y(.72), .72], [s * .35, 1.36, .60], .055); g.tube([s * .35, 1.16, .62], [s * .35, 1.12, -.02], .019, RUBBER); g.beam([s * .35, 1.12, -.02], [s * .35, y(.2), .22], .045)
    g.beam([-.35, 1.34, .60], [.35, 1.34, .60], .06)
cycle('Curved Treadmill Run', 'q h.9 ca.9 g.8', curved, .72, base=dict(**GB, fy=0), rig='palm', raised=lambda S: DECK, gear=curved_deck, wrong=[M('hold', 'Leaning on the front', 'torso', 'side', add(1, 1, lean=20, nod=-8)), SLOWL, TIGHT])

# --- on hands and feet
from route import grid
from sets.m_core import crawl
def floor_goes(D, z=0.): return lambda g: grid(g, lambda i, x, z_: g.S * (np.array([x, z_]) - np.array([D[0], D[1]]) * (i / (g.n - 1))), np.array(D))
def limb(p, a, duty=.60, lift=.055):
    """Where a hand or a foot is along the way: back with the floor, then forward through the air."""
    p = p % 1
    if p < duty: return a * (1 - 2 * p / duty), 0.
    s = (p - duty) / (1 - duty); return a * (2 * soft(s) - 1), lift * np.sin(np.pi * s)
BEARB = {'lean': 90, 'hip': (0, .507, .02), 'fw': .075, 'fo': 3, 'fp': 58, 'kn': (.1, -.2, 1), 'el': (.6, .1, -.8), 'nod': -14}; BEARC = dict(root='fix', arm='flat', rig='palm-flat', flow=True, lift=0, camera=(1, .24, .55)); HIGHB = M('high', 'Hips rise too high', 'hips', 'side', add(1, 1, hip=(0, .13, 0), lean=9)); SWAYB = M('sway', 'Hips rock from side to side', 'hips', 'front', each(lambda k, x: k.update(pside=11 * np.sign(float(num(k['side'])) + 1e-3)))); SAGB = M('sag', 'Lower back sags', 'back', 'side', add(1, 1, bend=-20, lean=4))
ex('Backward Bear Crawl', 'co q.9 fd.8 tr.5 g.4', crawl(0)[::-1], 1.9, None, BEARB, wrong=[HIGHB, SWAYB, SAGB], gear=floor_goes((0, -.535)), **BEARC)
def bear_side(p):
    q = {}; a = .115
    for s, sd, ph in (('R', 1, 0.), ('L', -1, .5)): x, y = limb(p + ph, a); u, v = limb(p + ph + .5, a); q.update({'h' + s: (.19 + sd * x, y, .50), 'fw' + s: .080 + sd * u / 1.82, 'fy' + s: v, 'fz' + s: -.42})
    q['side'] = 3 * sin(p); return q
cycle('Lateral Bear Crawl', 'co fd.9 q.8 ab.5 tr.5 g.4', bear_side, 1.9, N=16, base=BEARB, wrong=[HIGHB, SAGB, M('cross', 'Hands cross', 'shoulders', 'high', each(lambda k, x: k.update(hL=tuple(num(k['hL']) - V(.10, 0, 0)), hR=tuple(num(k['hR']) - V(.10, 0, 0)))))], gear=floor_goes((2 * .115 / .60, 0)), **{**BEARC, 'camera': (.45, .3, 1)})
def arm_by(elbow, wrist, side, tw=175, wr=0): e, w = V(*elbow), V(*wrist); u, f = unit(e), unit(w - e); c = float(np.arccos(np.clip(u @ f, -1, 1))); return {'u' + side: tuple(u), 'el' + side: tuple(unit((np.cos(c) * u - f) / max(np.sin(c), 1e-3))), 'eb' + side: float(np.degrees(c)), 'tw' + side: tw, 'wr' + side: wr}
ARMY = -.172
def army(p):
    q = {}
    for s, sd, ph in (('R', 1, 0.), ('L', -1, .5)):
        t = (p + ph) % 1; z, y = limb(t, .155, .60, .045); k = np.sin(np.pi * max(0, (t - .60) / .40)); h = ARMY + y; x = np.sqrt(max(.0004, .276 ** 2 - h * h - z * z)); wx = .05 + .05 * k; q.update(arm_by((x, h, z), (wx, h + .006 + .4 * y, z + np.sqrt(max(.0025, .244 ** 2 - (x - wx) ** 2))), s)); q['fe' + s] = y
        t = (p + ph + .5) % 1; w = soft(t / .60) if t < .60 else 1 - soft((t - .60) / .40); f = fold(-88, mix(58, 6, w), (mix(-.10, .06, w), -.05, -1)); q.update({n + s: v for n, v in f.items()}); q['ap' + s] = mix(20, 58, w)
    q.update(side=-9 * sin(p + .1), pside=5 * sin(p + .1), twist=5 * sin(p)); return q
cycle('Army Crawl', 'co fd.8 la.7 hf.6 ob.7 tr.5', army, 2.0, N=20, base=dict(lean=86, bend=-9, hip=(0, .135, 0), nod=-22), root='fix', leg='fk', lf='w', af='w', above=.004, fores='LR', rig='palm', gear=floor_goes((0, .62)), camera=(1, .3, .6), wrong=[M('high', 'Hips rise too high', 'hips', 'side', add(1, 1, hip=(0, .14, 0), lean=12)), M('head', 'Head drops', 'neck', 'side', add(1, 1, nod=24)), M('arms', 'Only the arms pull', 'hips', 'home', put(1, 1, ha=6, kb=8, hr=20))])
LZ = lambda s, o: {'h' + s: (.27, 0, .82), 'h' + o: (.27, 0, .20), 'fz' + s: -.86, 'fw' + s: .07, 'fz' + o: -.20, 'fw' + o: .20, 'fo' + o: 42, 'fo' + s: 6, 'kn' + o: (1, .1, .5), 'kn' + s: (.1, -.6, 1), 'side': -8 if s == 'R' else 8, 'hip': (0, .30, .02), 'el' + o: (.35, .45, -1), 'el' + s: (1, .2, -.3)}
def liz(s, o): return [LZ(s, o), {**LZ(s, o), 'h' + s: (.26, 0, .62), 'h' + o: (.30, .06, .46), 'fy' + s: .07, 'fz' + s: -.55, 'fw' + s: .15, 'fz' + o: -.42, 'fw' + o: .17, 'hip': (0, .34, .02), 'side': 0, 'kn' + s: (.7, -.1, .8)}]
ex('Lizard Crawl', 'co ch.9 fd.8 tr.8 hf.7 ad.6 q.6', liz('R', 'L') + liz('L', 'R'), 3.4, None, dict(lean=88, fp=60, el=(1, .25, -.5), nod=-16, bend=-2), root='fix', arm='flat', rig='palm-flat', flow=True, lift=0, fast=95, camera=(1, .34, .7), gear=floor_goes((0, .72)), wrong=[M('high', 'Hips rise too high', 'hips', 'side', add(1, 1, hip=(0, .17, 0), lean=12)), SAGB, M('head', 'Head drops', 'neck', 'side', add(1, 1, nod=24))])
def seal(p):
    q = {}
    for s, ph in (('R', 0.), ('L', .5)): z, y = limb(p + ph, .11, .60, .05); q['h' + s] = (.20, y, .34 + z)
    q.update(side=-5 * cos(p - .05), twist=5 * cos(p)); return q
cycle('Seal Crawl', 'tr co.9 fd.8 ch.6 la.5 lb.4', seal, 1.7, N=16, own=lambda S: dict(hip=(0, .172 - .42 * (1 - S), -.06)), base=dict(lean=58.5, bend=-26, nod=-6, el=(.6, .1, -.8), hf=-85, kb=3, ap=68, ha=3), root='fix', arm='flat', leg='fk', lf='w', rig='palm-flat', gear=floor_goes((0, .367)), camera=(1, .24, .6), wrong=[SHRUG, SAGB, M('legs', 'Knees bend and push', 'knees', 'side', add(1, 1, kb=40, ap=-30))])
# squat, hands down, feet over: D along x or z
def leap(D, along, hx):
    """Key poses of a squat that moves on by hands and feet: seen from a point that goes on at a steady speed."""
    def at(t, hips, lean, foot, fy, fp, hand, down, nod=-10, bend=6, fw=.115, up=0):
        o = D * t; k = dict(lean=lean, bend=bend, nod=nod, fy=fy, fp=fp, hip=(hips[0] - o, hips[1], hips[2]) if along == 'x' else (0, hips[1], hips[2] - o))
        for s, sd in (('L', -1), ('R', 1)):
            fx, fz = (foot - o, -.02) if along == 'x' else (0, foot - o); k['fw' + s], k['fz' + s] = (fw * 1.82 + sd * fx) / 1.82, fz; x, z = (hand - o, .40) if along == 'x' else (0, hand - o); k['hw' + s] = (hx + sd * x, 0, z); k['fl' + s] = down; k['h' + s] = (.02 + sd * (.10 if along == 'x' else 0) * up, -.30 + .20 * up, .36 + .14 * up)
        return t, k
    return at
def leaps(name, m, sec, D, along, keys, wrong, camera, hx=.17, **kw): q = [leap(D, along, hx)(*k[:8], **(k[8] if len(k) > 8 else {})) for k in keys]; ex(name, m, [k for _, k in q], sec, [t for t, _ in q], dict(kn=(.55, .1, 1), fo=22, el=(.5, -.3, -1), th=(-.3, .9, .3)), flow=True, fast=110, root='fix', arm='mix', palm=True, rig='palm-flat', camera=camera, gear=floor_goes((D, 0) if along == 'x' else (0, D)), wrong=wrong, **kw)
HEAVYL = M('heavy', 'Landing with a thud', 'feet', 'side', each(lambda k, x: k.update(hip=(k['hip'][0], k['hip'][1] - .05, k['hip'][2]))))
leaps('Ape Walk', 'fd q.9 co.8 ad.7 g.6 tr.5 ob.5', 2.3, .62, 'x', [(0, (0, .40, -.12), 34, 0, 0, 4, .52, 0), (.12, (.05, .42, -.08), 48, 0, 0, 8, .54, 0, dict(up=1)), (.27, (.27, .44, .04), 74, 0, 0, 34, .50, 1), (.43, (.43, .58, .08), 88, .18, .10, 44, .50, 1), (.57, (.53, .52, .04), 84, .52, .10, 36, .50, 1), (.68, (.58, .42, -.02), 68, .62, 0, 16, .50, 1), (.80, (.62, .40, -.10), 42, .62, 0, 6, .60, 0)], [HEAVYL, M('low', 'Hips do not rise', 'hips', 'front', each(lambda k, x: k.update(hip=(k['hip'][0], min(k['hip'][1], .47), k['hip'][2])))), M('round', 'Back rounds', 'back', 'side', add(1, 1, bend=16))], (.35, .24, 1))
leaps('Bunny Hop', 'q fd.8 co.8 g.7 ca.6 tr.5', 1.7, .74, 'z', [(0, (0, .40, -.12), 38, 0, 0, 6, .62, 0), (.14, (0, .44, .02), 60, 0, 0, 22, .70, 0, dict(up=1)), (.27, (0, .50, .20), 86, 0, 0, 46, .74, 1), (.42, (0, .66, .34), 101, .20, .14, 46, .74, 1), (.56, (0, .56, .46), 96, .54, .11, 24, .74, 1), (.66, (0, .43, .56), 72, .72, 0, 8, .74, .8), (.80, (0, .41, .64), 48, .74, 0, 4, .90, 0)], [HEAVYL, M('low', 'Hips do not rise', 'hips', 'side', each(lambda k, x: k.update(hip=(k['hip'][0], min(k['hip'][1], .48), k['hip'][2])))), M('round', 'Back rounds', 'back', 'side', add(1, 1, bend=16))], (1, .2, .5))
# --- loads that are dragged or pushed
def drag_back(p):
    f = lambda q: foot(1 - q % 1, .26, .22, .60, .07, .0, 30, 4); return {**both(f(p), f(p + .5)), 'hip': (0, 0, -.20), 'drop': .125 + .006 * cos(2 * p), 'lean': 3, 'pside': 2 * sin(p)}
def harness_sled(z):
    def g_(g):
        S = g.S; z0 = z * S; g.box([0, .06, z0 + .30], [.56, .03, .62], FRAME); [g.box([s * .27, .03, z0 + .30], [.06, .05, 1.0], FRAME, .02) for s in (-1, 1)]; g.tube([0, .07, z0 + .30], [0, .50, z0 + .30], .024, STEEL); [g.fix(0, .45, .45, c, [0, .08 + .06 * j, z0 + .30], [0, .13 + .06 * j, z0 + .30]) for j, c in enumerate((RUBBER, 0x35414D, RUBBER))]
        [(g.handle(k), g.move(1, .03, .006, STRAP, lambda i, k=k: g.grip(k, i), lambda i, s=s: V(s * .16, .08, z0 - .10))) for s, k in ((-1, 'L'), (1, 'R'))]; floor_goes((0, -.80))(g)
    return g_
cycle('Backward Sled Drag', 'q ca.8 g.6 co.5 fa.5 ub.5', drag_back, 1.25, base=dict(fw=.065, fo=6, kn=(.15, .2, 1), h=(.02, -.322, .492), th=(-.5, .8, 0), el=(.5, -.8, -.4)), arm='ik', soft=True, rig='grip', gear=harness_sled(1.42), id='sled-drag-backward', camera=(1, .18, .5), wrong=[M('round', 'Back rounds', 'back', 'side', add(1, 1, lean=16, bend=20)), M('tall', 'Hips stay too high', 'hips', 'side', add(1, 1, drop=-.07)), SLOWL])
def truck(g):
    S = g.S; z = -1.55 * S; W = 0x3E6E8E; g.box([0, .78, z - .62], [1.75, .62, 1.10], W, .06); g.box([0, 1.55, z - 1.00], [1.70, 1.00, .95], W, .08); g.box([0, 1.62, z - .515], [1.44, .56, .03], 0x9CC3DB, .02); g.box([0, .46, z - .04], [1.80, .22, .16], DARK, .04); g.box([0, .82, z - .06], [.90, .24, .04], DARK, .02)
    for s in (-1, 1): g.fix(2, .20, .16, 0xF4EFD8, [s * .66, .82, z - .11], [s * .66, .82, z - .03]); g.fix(0, .74, .74, RUBBER, [s * .62, .37, z - .62], [s * .90, .37, z - .62]); g.fix(0, .34, .34, STEEL, [s * .905, .37, z - .62], [s * .915, .37, z - .62])
    c = lambda x, y, d: (lambda i: g.bone('chest', g.b.p['waist'] + V(x, y, d), i)); knot = c(0, .22, -.20)
    for s in (-1, 1): g.wrap(c(s * .11, .30, -.10), c(s * .09, .08, .14), lambda i: g.M[i][1][:, :3] @ V(0, 1, .3), .045, STRAP, 8); g.stretch(c(s * .11, .30, -.10), knot, .045, STRAP)
    g.stretch(knot, V(0, .52, z), .05, STRAP); floor_goes((0, .56))(g)
def haul(p): f = lambda q: foot(q, -.12, .72, .66, .10, .0, 52, 26); return {**both(f(p), f(p + .5)), 'hip': (0, 0, .04), 'drop': .115 + .005 * cos(2 * p), 'lean': 50, 'pside': 2 * sin(p), 'nod': -22, 'uL': (.24, -1, .25 - .55 * cos(p)), 'uR': (.24, -1, .25 + .55 * cos(p)), 'eb': 74}
cycle('Truck Pull', 'q g.9 ca.9 h.7 co.7 lb.5', haul, 1.35, base=dict(fw=.060, fo=6, kn=(.12, .2, 1), el=(.4, 0, -1), tw=80), rig='palm', gear=truck, camera=(1, .16, .35), wrong=[M('up', 'Torso too upright', 'torso', 'side', add(1, 1, lean=-26)), M('round', 'Back rounds', 'back', 'side', add(1, 1, bend=22)), SLOWL])
def plate_low(g): c = lambda i: V(0, .020, g.mid(i)[2] - .02); g.move(0, .45, .45, RUBBER, lambda i: c(i) - V(0, .018, 0), lambda i: c(i) + V(0, .022, 0)); g.move(0, .12, .12, STEEL, lambda i: c(i) - V(0, .018, 0), lambda i: c(i) + V(0, .026, 0)); floor_goes((0, .80))(g)
def plate_push(p): f = lambda q: foot(q, .10, .52, .56, .12, .02, 54, 26); return {**both(f(p), f(p + .5)), 'hip': (0, .80 + .006 * cos(2 * p), -.10), 'pside': 3 * sin(p)}
cycle('Low Plate Push', 'q g.9 fd.8 co.8 ca.8 tr.5', plate_push, .98, base=dict(fw=.055, fo=4, kn=(.12, .2, 1), lean=112, bend=2, nod=-14, h=(.10, .040, .70), el=(.8, .2, -.4), hy=-6), root='fix', arm='flat', rig='palm-flat', gear=plate_low, camera=(1, .2, .45), wrong=[M('round', 'Back rounds', 'back', 'side', add(1, 1, bend=22)), M('bent', 'Arms collapse', 'elbows', 'side', add(1, 1, hip=(0, -.10, .04))), SLOWL])
