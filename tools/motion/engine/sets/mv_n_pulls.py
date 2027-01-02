"""More rows, pulldowns, pull-ups and holds on a bar, by the names that people look for. Written for Movepedia."""
from lib import *
from extra import *
import numpy as np
from mistakes import M as MK, TEMPO, add, each, half, num, shrug, swing, slouch
from sets.a_squat import SIDES_
from sets.i_raise import PIK, prone_incline
from sets.k_rows import RM, OV, UN, NT, down, BO, drow, stagrow, PI, SEAL, high_bench, mrow, row_bench, FWD, ropeh, straight, dhandle, ptower, sone, KN, KNEEL, LEGS, TR
from sets.l_pulls import pullup, rack as frame, CHIN, weight, assist_band, LOW, UPP, PM, H, pd, pd_seat, LAT, towels
from sets.mv_d_gymnastics import BARB, BARM
from sets.mv_f_wanted import HKN, HF, yB
from sets.p_straps import frame as gallows, AB
from gear import FRAME, STEEL, RUBBER, WOOD, BAND, STRAP
def one(k, s='L'): return {n + s: v for n, v in k.items()}
ROUNDW = MK('back', 'Back rounds', 'back', 'side', add(1, 1, bend=26, nod=-8)); SHORT = half('Elbows do not come back far enough', 'elbows', .55)
# --- rows with dumbbells and kettlebells
TOPD = (.05, -.30, .06)
vary('Dumbbell Row Bilateral', 'Alternating Dumbbell Row', RM + ' co.4', keys=[dict(h=down(56)), dict(hL=TOPD, hR=down(56), twist=-6), dict(hR=TOPD, hL=down(56), twist=6)], times=ALT, seconds=5.2)
vary('Kettlebell Row', 'Alternating Kettlebell Row', RM + ' co.4', keys=[dict(h=down(56)), dict(hL=(.13, -.20, .12), hR=down(56), twist=-6), dict(hR=(.13, -.20, .12), hL=down(56), twist=6)], times=ALT, seconds=5.2)
drow('Reverse-Grip Dumbbell Row', 'la ub.9 bi.8 rd.5 lb.4', top=(.03, -.31, .07), el=(.10, -.2, -1), th=UN); drow('Dumbbell Rear Delt Row', 'rd ub.9 tp.5 bi.4 lb.4', lean=62, top=(.27, -.10, .10), el=(1, .02, -.7), th=OV)
def rack_bar(g):
    """The bar of a rack that the free hand holds."""
    y, z = g.grip('R', 0)[1:]; g.tube([-.62, y, z], [.62, y, z], .0155); [(g.beam([s * .62, 0, z], [s * .62, y + .30, z], .06), g.box([s * .62, .025, z], [.08, .05, .8])) for s in (-1, 1)]
stagrow('Kroc Row', m='la ub.95 rd.6 bi.6 fa.7 co.4', lo=(.02, -.64, .06), hi=(.05, -.20, -.22), base={'lean': 52, 'hR': (.02, -.36, .42), 'thR': (-1, 0, 0), 'elR': (.8, -.3, -.6)}, gear=rack_bar, sec=2.2, wrong=[ROUNDW, SHORT, shrug()])
def over_top(g):
    """The top edge of a steep bench under the chest of somebody who stands behind it and leans over it."""
    t, n = unit(V(0, -.80, .62)), unit(V(0, .62, .80)); q = g.skin(('chest',)); q = q[abs(q[:, 0]) < .10]; c = q[np.argmin(np.where(abs((q - g.at('shoulderL'))[:, 1] + .12) < .09, q @ -n * 0 + q[:, 1], 9))]; e = V(0, c[1] - .004, c[2]) - n * .0
    m = e + t * .36; g.slab(m, n, (.27, .72, .08)); b = m - n * .11; g.beam(b - t * .28, b + t * .28, .06); z0, z1 = b[2] - .10, b[2] + .62; g.beam([0, .04, z0], [0, .04, z1], .06); g.beam([0, .04, b[2] - .02], b - t * .10, .06); g.beam([0, .04, b[2] + .42], b + t * .26, .06); [g.box([0, .02, z], [.46, .04, .06]) for z in (z0, z1)]
drow('Helms Row', 'ub la.9 rd.7 bi.5', lean=58, base=dict(hip=(0, .873, -.25), nod=-8), root='fix', top=(.10, -.26, .04), el=(.42, -.1, -1), gear=over_top, wrong=[MK('up', 'Chest leaves the pad', 'torso', 'side', add(1, 0, lean=-22)), SHORT, shrug()])
ex('Batwing Row', 'ub rd.7 la.7 tp.6 bi.4', [dict(h=(.09, -.27, .07), sh=(0, 0, .01)), dict(h=(.10, -.25, .0), sh=(0, -.01, -.03))], 4.4, (.10, .36, .78, .97), {**PI, 'th': NT(56), 'el': (.4, -.1, -1)}, prop='dumbbell', held='LR', **{**PIK, 'arm': 'ik', 'rig': 'grip'}, wrong=[MK('up', 'Chest leaves the pad', 'torso', 'side', add(1, 0, lean=-14)), shrug()])
def on_incline(name, top, **kw): ex(name, RM, [dict(bar=down(56, .61)[1:]), dict(bar=top)], 3.2, REP, {**PI, 'th': OV, 'gw': .165, 'el': (.7, -.1, -1)}, prop='bar', arm='bar', barf='press', **{**PIK, **kw})
on_incline('Incline Barbell Row', (-.20, .328), gear=prone_incline(thick=.045), wrong=[MK('up', 'Chest leaves the pad', 'torso', 'side', add(1, 0, lean=-14)), SHORT, shrug()])
ex('Dumbbell Seal Row', 'ub la.8 rd.7 tp.5 bi.5', [dict(h=(.02, -.02, .60)), dict(h=(.10, -.25, .08))], 3.2, REP, {**SEAL, 'th': (0, 1, 0), 'el': (.4, -.1, -1)}, prop='dumbbell', held='LR', arm='ik', af='c', root='fix', leg='fk', gear=high_bench, camera=(1, .22, .5), wrong=faults('Seal Row'))
ex('Trap-Bar Bent-Over Row', RM, [dict(h=(.125, *down(54, .60)[1:])), dict(h=(.125, -.32, .13))], 3.2, REP, {**BO, 'lean': 54, 'th': NT(54), 'el': (.5, -.1, -1)}, prop='trapbar', arm='ik', af='c', load=.4, camera=(1, .22, .75), wrong=faults('Barbell Bent Over Row'))
# --- rows with cables, bands, machines
ropeseat = [dict(h=FWD, lean=8), dict(h=(.02, -.27, .10), lean=-6)]
vary('Machine Seated Cable Row', 'Seated Cable Rope Row', RM, keys=ropeseat, gear=row_bench(.62, at=ropeh))
HIGH = [dict(h=(-.10, .44, .44)), dict(h=(.05, -.12, .10))]; HRM = 'la ub.95 rd.6 bi.6 tp.4'
def mats(at): return lambda g: (g.mat(-.65, .30), at(g))
vary('Cable Rope Kneeling Face Pull', 'Kneeling High Pulley Row', HRM, keys=HIGH, base={'th': (0, .55, -.8), 'el': (.4, -1, -.5), 'lean': 6}, gear=mats(ptower(1.98, ropeh, 1.10)), wrong=[swing(), SHORT, shrug()])
vary('Cable Rope Kneeling Face Pull', 'Kneeling Single-Arm High Pulley Row', HRM + ' co.4', keys=[{**one(HIGH[0]), 'twist': 8}, {**one(HIGH[1]), 'twist': -7}], base={'thL': (0, .55, -.8), 'elL': (.4, -1, -.5), 'lean': 6, 'uR': HIPS['u'], 'elR': HIPS['el'], 'ebR': 92, 'twR': 120}, arm='fk', armL='ik', gear=mats(ptower(1.98, dhandle, 1.10, x=-.12)), camera=(-1, .22, .7), wrong=[MK('twist', 'Trunk turns with the arm', 'torso', 'home', add(1, 0, twist=-18)), SHORT, shrug()])
HK_ = {**HKN, **HF}
sone('Half-Kneeling Single-Arm Cable Row', RM + ' co.4', (-.08, -.14, .58), (.02, -.28, .06), (0, 1, 0), (.25, -.6, -1), y=.85, wrong=faults('Cable Single Arm Neutral Grip Row')); ALL[-1]['spec']['base'].update(HK_, lean=4); ALL[-1]['spec']['modes'].update(root='fix')
def one_band(y, z=1.05, x=-.12): return lambda g: (g.beam([x, 0, z + .04], [x, 2.1, z + .04], .08), g.box([x, .02, z], [.6, .04, .4]), g.stretch(V(x, y * g.S, z), lambda i: g.grip('L', i), .026), g.handle('L', .045, BAND))
vary('Cable Single Arm Neutral Grip Row', 'Single-Arm Band Row', gear=one_band(.95))
def floor_band(g): g.mat(-.6, 1.0); [g.wrap(lambda i, k=k: g.sole(k, i, .004, .03), lambda i, k=k: g.grip(k, i), V(0, 1, 0), .03) for k in 'LR']; [g.handle(k, .045, BAND) for k in 'LR']; [g.stretch(lambda i, k=k: g.sole(k, i, .006, .03) - V(.05, 0, 0), lambda i, k=k: g.sole(k, i, .006, .03) + V(.05, 0, 0), .06) for k in 'LR']
ex('Band Seated Row', RM, [dict(h=(-.09, -.245, .533), lean=6), dict(h=(.02, -.29, .10), lean=-4)], 3.0, REP, {'floor': .019, 'hf': 94, 'kb': 11, 'ha': 4, 'ap': 4, 'th': (0, 1, .1), 'el': (.3, -.6, -1)}, root='rest', on=('pelvis', 'thigh'), leg='fk', lf='w', arm='ik', rig='grip', gear=floor_band, camera=(1, .25, .6), wrong=[slouch(26), SHORT, swing()])
def lying_pull(g): g.mat(-1.28 * g.S, .45); straight(g, g.tower(-1.52 * g.S, 2.0))      # the head stays clear of the foot of the column
ex('Cable Lying Row', RM, [dict(bar=(.03, .60)), dict(bar=(-.13, .275), el=(.75, -.7, -.35))], 3.2, REP, {'hip': (0, .155, -.40), 'lean': -90, 'nod': 8, 'fz': .10, 'fw': .10, 'kn': (.2, 1, 0), 'gw': .185, 'th': OV, 'el': (.8, -.6, -.6)}, root='fix', arm='bar', barf='press', af='c', rig='grip', gear=lying_pull, camera=(1, .3, .7), wrong=[MK('up', 'Shoulders leave the floor', 'shoulders', 'side', add(1, 1, sh=(0, 0, .05))), SHORT, TEMPO])
mrow('Machine Low Row', 'la ub.95 rd.5 bi.6 tp.4', (.0, -.34, .50), (.07, -.31, .04), (0, .8, .6), (.3, -.5, -1), (.66, .52))
def ring_straps(za, y=2.55):
    """Gymnastic rings on two straps that stay straight between the frame and the hands."""
    def g_(g):
        A = gallows(g, za * g.S, y)
        for s, k in SIDES_:
            a = A + V(s * .14, 0, 0); u = lambda i, k=k, a=a: unit(a - g.grip(k, i)); f = lambda i, k=k, u=u: (lambda e: (lambda x: np.stack([x, e, np.cross(x, e)], 1))(unit(g.across(k, i) - e * (g.across(k, i) @ e))))(u(i))
            g.carry('gym-ring', lambda i, k=k, f=f: (f(i), g.grip(k, i))); g.move(1, .026, .006, STRAP, lambda i, a=a: a, lambda i, k=k, u=u: g.grip(k, i) + u(i) * .222)
    return g_
vary('Suspension Row', 'Ring Row', gear=ring_straps(AB[1]))
def slides(g):
    """A sled on the floor that comes nearer as the straps are pulled."""
    at = lambda i: V(0, 0, g.mid(i)[2] + 1.05); S = g.S
    for s, k in SIDES_: g.move(1, .06, .06, FRAME, lambda i, s=s: at(i) + V(s * .27, .04, -.25), lambda i, s=s: at(i) + V(s * .27, .04, .80)); g.move(0, .045, .045, FRAME, lambda i, s=s: at(i) + V(s * .27, .04, 0), lambda i, s=s: at(i) + V(s * .27, 1.02 * S, 0)); g.handle(k); g.move(1, .03, .006, STRAP, lambda i, k=k: g.grip(k, i), lambda i, s=s: at(i) + V(s * .24, .42, 0))
    g.move(1, .54, .03, FRAME, lambda i: at(i) + V(0, .08, .05), lambda i: at(i) + V(0, .08, .62)); g.move(0, .05, .05, STEEL, lambda i: at(i) + V(0, .09, .34), lambda i: at(i) + V(0, .46, .34)); [g.move(0, .45, .45, c, lambda i, j=j: at(i) + V(0, .10 + .06 * j, .34), lambda i, j=j: at(i) + V(0, .15 + .06 * j, .34)) for j, c in enumerate((RUBBER, 0x35414D, RUBBER))]
SR_ = [dict(h=(-.05, -.18, .60), lean=26, drop=.15), dict(h=(.05, -.28, .02), lean=8, drop=.12)]
ex('Sled Row', 'ub la.95 bi.7 g.5 co.4 q.4 rd.6', SR_, 2.0, (.04, .28, .38, .90), {'fw': .10, 'fo': 12, 'kn': (.25, 0, 1), 'hip': (0, 0, -.10), 'th': (0, 1, .1), 'el': (.35, -.5, -1), 'nod': -8}, arm='ik', rig='grip', gear=slides, camera=(1, .18, .55), wrong=[ROUNDW, MK('stand', 'Legs too straight', 'knees', 'side', add(1, 1, drop=-.10)), SHORT])
# --- rows under a bar
def hang_low(a1, y0, C0, contact=.18, thick=.187, arm=.565):
    """A straight body that turns around its heels or knees at height y0 under a bar: height and distance of the bar, and the slope with straight arms."""
    C = C0 - contact; a = np.radians(a1); z = C * np.cos(a) - thick * np.sin(a); h = y0 + C * np.sin(a) + thick * np.cos(a); b = a
    for _ in range(80): dy = np.sqrt(max(.01, arm ** 2 - (C0 * np.cos(b) - z) ** 2)); b = b + .5 * (np.arcsin(np.clip((h - dy - y0) / C0, -.99, .99)) - b)
    return h, z, np.degrees(b)
def under(name, m, a1, y0=.075, knees=False, gw=.18, th=OV, el=(.6, -.1, -1), box=None, rackf=None, wrong=None, reach=None, **base):
    C0 = (.425 + TR) if knees else LEGS + TR; h, z, a0 = hang_low(a1, y0, C0, arm=reach or (.552 if knees else .545 if gw > .2 else .565))
    def g_(g):
        y = g.bars[0][1]; g.tube([-.72, y, 0], [.72, y, 0], .0155); [(g.beam([s * .70, 0, 0], [s * .70, y + .5, 0], .06), g.box([s * .70, .025, 0], [.07, .05, .9])) for s in (-1, 1)]; g.beam([-.70, y + .46, 0], [.70, y + .46, 0], .05)
        if box: q = g.sole('L', 0); f = (q + g.sole('R', 0)) / 2; low = min(g.skin(('footL', 'footR'))[:, 1]); g.box([0, low / 2, f[2] - .06], [.60, low, .36], WOOD, .015)
    k = lambda a, n: dict(lean=-90 + a, nod=n, **(dict(kb=90 - a) if knees else {})); ex(name, m, [k(a0, 4), k(a1, 10)], 3.2, REP, {'bar': (h, 0), 'gw': gw, 'th': th, 'el': el, 'pin': (0, y0, z), 'hf': 0, 'ha': 2.5, 'bend': -2, **(dict(ap=0) if knees else dict(kb=3, ap=-8)), **base}, arm='bar', barf='w', af='c', root='pin', at='knees' if knees else 'feet', leg='fk', rig='grip', gear=rackf or g_, camera=(1, .22, .5), wrong=wrong or faults('Inverted Row'))
IR = 'ub la.8 rd.7 bi.6 co.4'
under('Underhand Inverted Row', 'la ub.9 bi.8 rd.5 co.4', 31, gw=.145, th=UN, el=(.12, -.2, -1), reach=.595); under('Wide-Grip Inverted Row', 'ub rd.9 la.6 bi.5 co.4 tp.5', 31, gw=.235, el=(1, -.05, -.8))
under('Feet-Elevated Inverted Row', IR + ' g.3', 9, y0=.47, box=True); under('Bent-Knee Inverted Row', IR + ' g.4', 24, y0=.535, knees=True)
def table(g):
    """A sturdy table: the hands hold its edge, the body is under it."""
    y, z = g.bars[0][1:]; g.box([0, y + .012, z + .40], [1.50, .035, .80], WOOD, .01); [g.beam([s * .70, 0, z + d], [s * .70, y, z + d], .06, color=WOOD) for s in (-1, 1) for d in (.06, .74)]
under('Table Row', IR, 24, y0=.535, knees=True, rackf=table)
# --- pulldowns
pd('Reverse-Grip Lat Pulldown', 'la bi.8 ub.7 fa.4', gw=.140, th=UN, el=(.16, -1, .45), b=(-.05, .17))
pd('Behind-the-Neck Lat Pulldown', 'la ub.9 rd.5 bi.5 tp.4', gw=.245, el=(1, -.8, -.1), a=(.60, .04), b=(.12, -.075), base=dict(nod=20), gear=pd_seat(lambda g, p: straight(g, p, .17), dz=.0), wrong=[MK('nod', 'Head pushed far forward', 'neck', 'side', add(1, .3, nod=20, bend=10)), shrug(), TEMPO]); [k.update(lean=l) for k, l in zip(ALL[-1]['spec']['keys'], (6, 12))]
vary('Neutral-Grip Lat Pulldown', 'Rope Lat Pulldown', all=dict(gw=.07), gear=pd_seat(ropeh))
def pull_high(at, y=2.12, dz=.16): return lambda g: (g.mat(-.75, .40), at(g, g.tower(g.at('shoulderL')[2] + dz, y, back=1)))
PDK = [dict(bar=(.60, .14), sh=(0, .012, 0), lean=4), dict(bar=(-.02, .175), sh=(0, -.022, -.008), lean=-6)]
ex('Kneeling Lat Pulldown', LAT + ' co.3', PDK, 3.4, REP, {**KN, 'gw': .205, 'th': OV, 'el': (1, -.7, -.15), 'nod': -4}, arm='bar', barf='sh', rig='grip', gear=pull_high(lambda g, p: straight(g, p, .12)), camera=(1, .20, .8), wrong=faults('Lat Pulldown'), **{**KNEEL, 'lf': 'w'})
ex('Half-Kneeling Single-Arm Lat Pulldown', 'la ub.7 bi.6 co.4', [dict(hL=(-.05, .56, .22), lean=6, side=3), dict(hL=(.05, .06, .10), lean=2, side=-3)], 3.2, REP, {**HK_, 'thL': (-.3, .1, -1), 'elL': (.6, -1, .0), 'uR': HIPS['u'], 'elR': HIPS['el'], 'ebR': 92, 'twR': 120}, root='fix', armL='ik', rig='grip', gear=lambda g: (g.mat(-.75, .75), g.cable(g.tower(g.at('shoulderL')[2] + .34, 2.12, x=-.12, back=1), g.d_handle('L', g.pulley))), camera=(-1, .20, .8), wrong=[MK('side', 'Body leans to the side', 'torso', 'front', add(1, 0, side=-14)), shrug(), TEMPO])
def two_bands(y=2.0, z=1.05): return lambda g: (g.beam([0, 0, z + .04], [0, y * g.S + .06, z + .04], .08), g.box([0, .02, z], [.6, .04, .4]), [(g.stretch(V(s * .02, y * g.S, z), lambda i, k=k: g.grip(k, i), .022), g.handle(k, .045, BAND)) for s, k in SIDES_])
vary('Straight-Arm Lat Pulldown', 'Band Straight-Arm Pulldown', gear=two_bands())
ARC1 = [dict(uL=(.02, .38, 1), elL=(1, -.4, 0), twist=5), dict(uL=(.07, -1, .24), elL=(.5, 0, -1), twist=-4)]
vary('Straight-Arm Lat Pulldown', 'Single-Arm Straight-Arm Pulldown', 'la tr.4 rd.3 co.5 ch.3', keys=ARC1, base={'ebL': 12, 'twL': 92, 'uR': HIPS['u'], 'elR': HIPS['el'], 'ebR': 92, 'twR': 120, 'lean': 18}, gear=ptower(2.0, dhandle, 1.05, x=-.12), camera=(-1, .22, .6))
vary('Dumbbell Pullover', 'Kettlebell Pullover', prop='horns-kettlebell', keys=[dict(h=(-.111, .02, .60), th=(0, 1, .1)), dict(h=(-.111, .56, -.02), th=(0, -.15, -1))])
def behind_low(g): g.bench(False); straight(g, g.tower(g.at('shoulderL')[2] - 1.15, .45))
vary('Barbell Pullover', 'Lying Cable Pullover', prop=None, rig='grip', gear=behind_low)
# --- pull-ups and chin-ups
FA = faults('Pull Ups'); CHW = faults('Chin Ups')
pullup('Close-Grip Pull-Up', 'la bi.8 ub.8 fa.6', gw=.080, el=(.8, -1, .2), wrong=FA); pullup('Close-Grip Chin-Up', 'la bi.95 ub.7 fa.5 ch.3', gw=.055, th=UN, el=(.05, -1, .8), wrong=CHW)
pullup('Mixed-Grip Pull-Up', 'la bi.8 ub.8 fa.6 co.4', base={'thR': UN, 'thL': OV, 'elR': (.12, -1, .7), 'elL': (1, -.7, -.1), 'gw': .135}, th=OV, wrong=FA[:2] + [MK('turn', 'Body turns under the bar', 'torso', 'front', add(1, 0, twist=16, pturn=10))])
pullup('Weighted Chin-Up', 'la bi.95 ub.7 fa.6 ch.2', **{**CHIN, 'gear': weight}, wrong=CHW); pullup('Band-Assisted Chin-Up', 'la bi.9 ub.7 fa.4', **{**CHIN, 'gear': assist_band}, base=dict(hfL=6, kbL=8, apL=0, haL=-3, hfR=2, kbR=60), wrong=CHW)
pullup('Behind-the-Neck Pull-Up', 'la ub.95 rd.5 bi.5 tp.4', gw=.245, el=(1, -.8, -.1), low=dict(lean=2, bar=(.74, .0)), top=dict(bar=(.11, -.080), lean=13, nod=22), wrong=[MK('nod', 'Head pushed far forward', 'neck', 'side', add(1, .3, nod=18, bend=8)), swing(-10, 8, 'Legs swing to help'), shrug()])
pullup('Sternum Pull-Up', 'la ub.95 rd.6 bi.6 tp.5 lb.3', gw=.135, el=(.6, -1, -.4), top=dict(bar=(-.03, .35), lean=-46, nod=-20, hf=16), low=dict(lean=-6), sec=4.0, wrong=[half('Bar stays above the chest', 'chest', .6, 'side'), swing(-10, 8, 'Legs swing to help'), shrug()])
pullup('Chest-to-Bar Pull-Up', 'la ub.95 bi.7 rd.5 fa.6 tp.5', gw=.175, top=dict(bar=(-.105, .305), lean=-28, nod=-18), sec=3.0, wrong=[half('Chest does not reach the bar', 'chest', .7, 'side'), swing(-10, 8, 'Legs swing to help'), shrug()])
pullup('Explosive Pull-Up', 'la ub.9 bi.8 fa.6 co.4', top=dict(bar=(-.09, .29), lean=-24, nod=-16), low=dict(sh=(0, -.02, -.006)), sec=2.5, times=(.06, .26, .31, .88), wrong=[swing(-14, 10, 'Legs swing to help'), half('Chest does not reach the bar', 'chest', .7, 'side'), TEMPO])
RNG = dict(gw=.115, th=(0, .15, -1), el=(.35, -1, .1), gear=rings(2.95))
pullup('Ring Pull-Up', 'la bi.8 ub.8 fa.6 co.4', **RNG, wrong=FA)
pullup('Towel Pull-Up', 'la fa.95 ub.8 bi.8', gw=.11, th=(0, .5, -1), el=(.35, -1, .1), base=dict(pin=(0, 2.24, 0)), gear=towels, wrong=FA)
KIP = [dict(bar=(.71, -.17), lean=13, bend=-22, hf=-22, kb=22, nod=-4), dict(bar=(.69, .25), lean=-22, bend=22, hf=32, kb=8, nod=6), dict(bar=(.34, .34), lean=-30, bend=4, hf=12, kb=14), dict(bar=(.03, .19), lean=-15, bend=0, hf=-2, kb=26, nod=-14), dict(bar=(.40, .20), lean=-4, bend=-4, hf=-6, kb=28)]
ex('Kipping Pull-Up', 'la co.9 ub.8 bi.6 g.5 hf.5 fa.6', KIP, 2.3, [0, .30, .46, .60, .78], {**BARB, 'ha': -1.5}, flow=True, wrong=[MK('knees', 'Knees bend and kick', 'knees', 'side', add(1, 1, kb=46)), MK('bent', 'Pulling with bent arms too soon', 'elbows', 'side', each(lambda k, x: k.update(bar=num(k['bar']) * .76) if np.linalg.norm(num(k['bar'])) > .72 else None))], **{**BARM, 'fast': 60})
def step_box(g):
    frame(g); low = g.skin(('footL', 'footR'), every=1); j = low[:, 1].argmin(); y, z = low[j][1] - .004, low[j][2]; g.box([0, y / 2, z - .06], [.60, y, .40], WOOD, .015)
NEG = [{**UPP, 'ft': (.07, -.80, -.03), 'fp': 0}, {**LOW, 'ft': (.09, -.60, .02)}]
ex('Negative Pull-Up', PM, NEG, 6.4, [(0, 0), (.03, 0), (.74, 1), (.80, 1), (.93, 0), (1, 0)], {'pin': (0, H, 0), 'gw': .165, 'th': OV, 'el': (1, -.7, -.1), 'kn': (.15, .1, 1)}, arm='bar', barf='sh', root='pin', at='hands', leg='follow', rig='grip', gear=step_box, camera=(.8, .10, 1), wrong=[TEMPO, shrug()])
ex('Jumping Pull-Up', PM + ' q.5 ca.4', NEG, 2.6, [(0, 1), (.08, 1), (.34, 0), (.42, 0), (.92, 1), (1, 1)], {'pin': (0, H, 0), 'gw': .165, 'th': OV, 'el': (1, -.7, -.1), 'kn': (.15, .1, 1)}, arm='bar', barf='sh', root='pin', at='hands', leg='follow', rig='grip', gear=step_box, camera=(.8, .10, 1), wrong=[TEMPO, shrug()])
UPA, UPB = dict(hip=(.215, 1.565, -.12), lean=-13, nod=-10, side=4), dict(hip=(-.215, 1.565, -.12), lean=-13, nod=-10, side=-4)
vary('Archer Pull-Up', 'Typewriter Pull-Up', PM + ' co.5', keys=[dict(hip=(0, 1.270, 0), lean=-2), dict(hip=(0, 1.55, -.11), lean=-13, nod=-10), UPA, UPB], seconds=8.0, times=[(0, 0), (.03, 0), (.17, 1), (.29, 2), (.33, 2), (.50, 3), (.54, 3), (.70, 2), (.74, 2), (.83, 1), (.97, 0), (1, 0)])
def along(g):
    """A bar that points forward, so that one shoulder and then the other comes up to it."""
    y = g.grip('L', 0)[1]; x = g.grip('L', 0)[0]; g.tube([x, y, -.95], [x, y, .95], .0165); [(g.beam([x + s * .55, 0, z], [x, y + .02, z], .06), g.box([x, .02, z], [1.2, .04, .07])) for z in (-.95, .95) for s in (-1, 1)]
CM_ = dict(hL=(0, yB, .12), hR=(0, yB, -.02), th=(0, 0, -1), elL=(.9, -.9, .2), elR=(.9, -.9, .2)); CUP = dict(lean=-10, nod=-4)
ex('Commando Pull-Up', PM + ' co.5 ob.4', [dict(hip=(0, 1.220, .0), lean=-1), dict(hip=(-.210, 1.60, -.03), side=-6, tilt=14, **CUP), dict(hip=(.175, 1.60, -.03), side=6, tilt=-9, **CUP)], 6.0, ALT, {**CM_, 'hf': -2, 'kb': 40, 'ha': 2, 'ap': 30}, root='fix', leg='fk', arm='ik', hand='w', soft=True, rig='grip', gear=along, camera=(1, .10, .8), wrong=[half('Shoulder stays below the bar', 'elbows', .6), swing(-10, 8, 'Legs swing to help'), shrug()])
ONEH = {'hL': (.035, yB, 0), 'thL': OV, 'elL': (1, -.7, -.1), 'uR': (.30, -1, .06), 'elR': (.4, 0, -1), 'ebR': 22, 'twR': 80, 'hf': -4, 'kb': 34, 'ha': 2, 'ap': 30}; 
def one_bar(g): y, z = g.grip('L', 0)[1:]; g.tube([-.78, y, z], [.78, y, z], .0155); [(g.beam([s * .78, 0, z], [s * .78, y + .06, z], .07), g.box([s * .78, .025, z], [.08, .05, 1.0])) for s in (-1, 1)]
ONEM = dict(root='fix', leg='fk', arm='fk', armL='ik', hand='w', soft=True, rig='grip', gear=one_bar, camera=(-.7, .10, 1))
OH = dict(hip=(.085, 1.172, 0), lean=-2, side=-7, sh=(0, .012, 0))
ex('One-Arm Dead Hang', 'fa la.6 ub.4 ob.4', [OH, {**OH, 'lean': 0, 'pturn': 3, 'shL': (0, .008, 0)}], 4.0, HOLD, ONEH, wrong=[MK('loose', 'Shoulder creeps up to the ear', 'shoulders', 'front', add(1, 1, 'L', sh=(0, .05, 0))), MK('turn', 'Body turns', 'torso', 'front', add(1, 1, pturn=30, twist=10))], **ONEM)
ex('One-Arm Chin-Up', 'la bi.98 ub.8 fa.8 co.5', [OH, dict(hip=(.055, 1.585, -.13), lean=-14, nod=-8, side=-3, twist=8)], 4.2, (.05, .46, .52, .94), {**ONEH, 'thL': UN, 'elL': (.25, -1, .5)}, wrong=[swing(-12, 8, 'Legs swing to help'), half('Chin stays below the bar', 'elbows', .6)], **ONEM)
# --- holds
pullup('Active Hang', 'la tp.9 ub.7 fa.7 co.3', keys=[dict(bar=(.75, .0), sh=(0, -.046, -.012), lean=-5), dict(bar=(.75, .0), sh=(0, -.052, -.014), lean=-6)], sec=4.0, times=HOLD, base=dict(hf=2, kb=8), wrong=[shrug(.075), MK('bent', 'Elbows bend', 'elbows', 'front', add(1, 1, bar=(-.10, .06)))])
pullup('Flexed-Arm Hang', 'la bi.95 ub.7 fa.6', keys=[dict(UPP), {**UPP, 'bar': (.035, .185)}], sec=4.0, times=HOLD, **CHIN, wrong=[MK('low', 'Chin sinks below the bar', 'elbows', 'side', add(1, 1, bar=(.26, .05))), shrug()])
FLV = dict(sh=(0, -.03, -.02), bar=(.50, .53), lean=-87, bend=6, nod=8); LEVW = [MK('bent', 'Elbows bend', 'elbows', 'home', add(1, 1, bar=(-.16, -.14))), MK('low', 'Hips sink', 'hips', 'side', add(1, 1, lean=16, hf=-24))]
def lever(name, m, leg, sec=4.0, keys=None, times=HOLD, wrong=LEVW, **kw): k = {**FLV, **leg}; ex(name, m, keys or [k, {**k, 'lean': k['lean'] + 1.5}], sec, times, {**BARB, 'ha': 1.5}, wrong=wrong, **{**BARM, **kw})
FLM = 'la co.95 ub.8 g.5 rd.5 fa.6 tr.4'
lever('Front Lever', FLM, dict(hf=0, kb=2, ha=-1.5)); lever('Advanced Tuck Front Lever', FLM, dict(hf=88, kb=100, bend=0)); lever('Straddle Front Lever', FLM + ' ab.4', dict(hf=0, kb=2, ha=34)); lever('One-Leg Front Lever', FLM, {'hfL': 0, 'kbL': 2, 'hfR': 130, 'kbR': 134, 'bend': 4, 'bar': (.53, .50)})
HANGF = dict(bar=(.745, .05), lean=-6, hf=2, kb=4)
lever('Front Lever Raise', FLM, {}, 4.4, [HANGF, {**FLV, 'hf': 0, 'kb': 2}], (.05, .44, .54, .94))
TFL = {**FLV, 'bar': (.58, .44), 'bend': 14, 'nod': 10, 'hf': 132, 'kb': 136}
lever('Tuck Front Lever Row', 'la ub.95 co.8 bi.7 rd.6 fa.6', {}, 3.4, [TFL, {**TFL, 'bar': (.30, .42), 'hf': 134, 'kb': 138, 'el': (1, -.4, -.7)}], REP, [half('Pulling only half way', 'elbows', .55), MK('low', 'Hips sink', 'hips', 'side', add(1, 1, lean=26))])
INV = dict(bar=(.590, .038), lean=-191, bend=2, nod=0, hf=-6, kb=3, sh=(0, -.02, 0)); BLV = dict(bar=(.405, -.425), lean=-268, bend=-6, hf=-4, kb=3, nod=-14, sh=(0, -.01, -.03)); OVER = dict(bar=(.47, .03), lean=-206, bend=16, nod=8, hf=100, kb=108, sh=(0, 0, -.015)); GER = dict(bar=(.54, -.228), lean=-318, bend=6, hf=20, kb=14, nod=4, sh=(0, .02, -.03)); PIK_ = dict(bar=(.52, .20), lean=-150, bend=26, nod=16, hf=128, kb=112, sh=(0, -.02, 0)); TUK = dict(bar=(.58, .40), lean=-70, bend=16, nod=10, hf=122, kb=126)
BKW = [MK('bent', 'Elbows bend', 'elbows', 'home', each(lambda k, x: k.update(bar=.84 * num(k['bar'])))), MK('low', 'Hips sink', 'hips', 'side', add(1, 1, hf=34))]
lever('Back Lever', 'la ch.8 co.9 bi.6 g.6 lb.7 fd.5 fa.5', {}, 4.0, [BLV, {**BLV, 'lean': -266.5}], HOLD, BKW)
lever('Inverted Hang', 'la co.8 fa.6 ub.5 g.4', {}, 4.0, [{**INV, 'ha': -1.5}, {**INV, 'ha': -1.5, 'lean': -189}], HOLD, [MK('arch', 'Body arches', 'back', 'side', add(1, 1, bend=-22, hf=-16)), MK('bent', 'Elbows bend', 'elbows', 'front', add(1, 1, bar=(-.14, .02)))])
lever('German Hang', 'fd ch.8 bi.7 fa.6 la.4', {}, 4.4, [GER, {**GER, 'lean': -315}], HOLD, [MK('bent', 'Elbows bend', 'elbows', 'side', add(1, 1, bar=(-.16, .04))), shrug()])
# skin the cat: tight tuck with a round back, so that the knees, the feet and then the hips pass under the bar
SKT = {**TUK, 'hf': 132, 'kb': 150, 'ap': 45}; SKP = {**PIK_, 'hf': 150, 'kb': 150, 'ap': 45, 'lean': -130, 'bend': 40, 'bar': (.57, .18)}; SKO = {**OVER, 'hf': 145, 'kb': 150, 'ap': 45, 'lean': -200, 'bend': 34, 'bar': (.55, .03)}
lever('Skin the Cat', 'la co.95 fd.8 ch.6 fa.7 bi.5', {}, 7.0, [HANGF, SKT, SKP, SKO, {**GER, 'hf': 70, 'kb': 100, 'lean': -262, 'bar': (.36, -.44)}, GER, {**GER, 'hf': 70, 'kb': 100, 'lean': -262, 'bar': (.36, -.44)}, SKO, SKP, SKT], [0, .15, .28, .35, .42, .52, .62, .685, .75, .88], [MK('bent', 'Elbows bend', 'elbows', 'home', each(lambda k, x: k.update(bar=(k['bar'][0] - .12, k['bar'][1] - .06)) if not -210 < float(np.asarray(k['lean'])) < -100 else None)), TEMPO], flow=True)
# --- rings, rope, rack
vary('Muscle Up', 'Ring Muscle-Up', 'la ch.8 tr.8 bi.7 ub.7 co.6', base=dict(gw=.115, th=(0, .15, -1), pin=(0, H + .10, 0)), gear=rings(3.50))
RCK = [dict(bar=(.63, .02), lean=-3), dict(bar=(-.02, .265), lean=-22, sh=(0, -.03, -.01), nod=-10)]
def rack_bench(g): frame(g); f = (g.sole('L', 0) + g.sole('R', 0)) / 2; q = g.skin(('footL', 'footR'), every=1); y = q[:, 1].min(); g.slab([0, y, f[2] - .10], Y, (.30, 1.0, .08), x=Z); g.feet(V(0, y, f[2] - .10), f[2] - .22, f[2] + .02)
ex('Rack Chin-Up', PM + ' co.3', RCK, 3.4, (.05, .44, .50, .93), {'pin': (0, 1.42, 0), 'gw': .165, 'th': OV, 'el': (1, -.7, -.1), 'fw': .06, 'fo': 6, 'fy': .27, 'fz': .585, 'fp': -26, 'kn': (.1, 1, .2)}, arm='bar', barf='sh', root='pin', at='hands', rig='grip', gear=rack_bench, camera=(1, .12, .7), wrong=[MK('push', 'Legs do the work', 'hips', 'side', add(1, 0, lean=-16)), half('Chest stays too low', 'elbows', .6), shrug()])
def climbing_rope(g):
    x = lambda i: V(0, 0, g.mid(i)[2]); g.move(0, .036, .036, WOOD, lambda i: V(0, .20, 0) + x(i), lambda i: V(0, 3.05, 0) + x(i)); g.beam([-.9, 3.05, g.mid(0)[2]], [.9, 3.05, g.mid(0)[2]], .07); [(g.beam([s * .9, 0, g.mid(0)[2]], [s * .9, 3.08, g.mid(0)[2]], .07), g.box([s * .9, .025, g.mid(0)[2]], [.08, .05, 1.0])) for s in (-1, 1)]
def rp(up_, a): return dict(h=(-.185, up_, .22), el=a)
AU, AD = (.9, -1, .1), (.8, -1, -.5)
def climb(l, r, hip, hf, kb): return {**one(rp(l, AU if l > .2 else AD), 'L'), **one(rp(r, AU if r > .2 else AD), 'R'), 'hip': (0, hip, 0), 'hf': hf, 'kbL': kb + 10, 'kbR': kb - 10}      # one ankle behind the rope, the other in front: the feet clamp it
CL = [climb(.52, .36, 1.12, 88, 136), climb(.14, -.04, 1.42, 24, 44), climb(.10, .50, 1.40, 40, 66), climb(.36, .52, 1.12, 88, 136), climb(-.04, .14, 1.42, 24, 44), climb(.50, .10, 1.40, 40, 66)]
ex('Rope Climb', 'la fa.95 bi.9 ub.7 co.7 hf.6 q.4 ad.5', CL, 5.2, [0, .24, .36, .50, .74, .86], {'lean': -8, 'th': (0, 1, -.1), 'ha': -4, 'hr': 10, 'ap': 10, 'ar': -10}, root='fix', leg='fk', arm='ik', rig='grip', flow=True, gear=climbing_rope, camera=(.9, .08, .8), wrong=[MK('arms', 'Climbing with the arms only', 'knees', 'side', add(1, 1, hf=-30, kbL=-30, kbR=-30, haL=11, haR=11)), TEMPO])
