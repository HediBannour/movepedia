"""More deadlifts, swings, bridges, back extensions and loaded walks. Written for Movepedia."""
import lib
from lib import *
from extra import *
from gear import BLUE, FRAME, PAD, RUBBER, STEEL, STRAP, WOOD
from mistakes import M as MK, TEMPO, add, arch, each, half, heels, knees, low, neck, num, shrug, slouch, swing, tip, back as rounds
from sets.a_squat import RACK, bands, smith
from sets.d_hinge import ACROSS, BRIDGE, D, FT, GM, HB, HM, ID, IK_, KB, KBLAP, KICK, LAPD, LAPS, MUSCLE, ONEL, SL, SUMO, TH, TOP, bench_across, bridge, carry, dumb, feet_box, gm, knee_band, on_hips, pull, rdl, stride, th, thrust
from sets.e_glutes import backext
from sets.i_raise import landmine
from sets.mv_h_lunges import BAG, HUG, HUGS, OVER, ZBAR, ZER

BACKS = [rounds(34, .6, -4), MK('knees', 'Hips rise first', 'hips', 'side', each(lambda k, x: k.update(lean=num(k['lean']) + (12 if num(k['drop']) > .1 else 0), drop=num(k['drop']) * (.72 if num(k['drop']) > .1 else 1)))), TEMPO]
RDLW = [rounds(34, 0, -6), MK('squat', 'Knees bend too much', 'knees', 'side', each(lambda k, x: k.update(drop=num(k['drop']) + .085 * x))), neck(-34, 0, 'Head cranes up')]
# --- deadlifts from the floor
def chain_bar(g): chains(g, long=1.3)
pull('Barbell Deadlift with Bands', MUSCLE, gear=bands, prop='bar'); pull('Deadlift with Chains', MUSCLE, gear=chain_bar, prop='bar'); pull('Reverse Band Deadlift', MUSCLE, gear=hung)
def axle(g): g.rod(lambda i: g.bars[i] - V(.92, 0, 0), lambda i: g.bars[i] + V(.92, 0, 0), .025, 0x3A4048); [g.move(0, .45, .45, RUBBER, lambda i, s=s: g.bars[i] + V(s * .68, 0, 0), lambda i, s=s: g.bars[i] + V(s * .78, 0, 0)) for s in (-1, 1)]
pull('Axle Deadlift', 'g h.9 fa.8 lb.75 q.6', prop=None, rig='grip', gear=axle)
pull('Block Pull', 'g h.85 lb.8 tp.6 ub.5 q.4', 62, .425, gear=blocks(.20))
ex('Paused Deadlift', MUSCLE, [dict(drop=.21, lean=70, nod=-6), dict(drop=.16, lean=69, nod=-6), dict(drop=.155, lean=69, nod=-6), TOP], 6.4, [(0, 0), (.05, 0), (.17, 1), (.36, 2), (.60, 3), (.66, 3), (.95, 0), (1, 0)], FT, prop='bar-heavy', arm='hang', load=.7, fit={0: ('hands', .225), 1: ('hands', .33), 2: ('hands', .335)}, hinge=.3, camera=(1, .22, .85), wrong=BACKS)
def with_cable(g): p = g.tower(1.15, .22, back=1, height=2.0); g.bar(.10, .012); g.cable(p, lambda i: g.bars[i])
pull('Cable Deadlift', MUSCLE, 64, .32, prop=None, rig='grip', gear=with_cable, load=.4); pull('Band Deadlift', MUSCLE, 64, .22, dict(gw=.10), prop=None, rig='grip', load=.2, gear=lambda g: [g.stretch(g.underfoot(k), lambda i, k=k: g.grip(k, i), .022) for k in 'LR'])
ex('Smith Machine Deadlift', MUSCLE, [dict(drop=.19, lean=64, nod=-6), TOP], 4.2, (.05, .44, .52, .93), {**FT, 'pin': (0, 0, .085)}, prop='bar-heavy', arm='hang', load=.6, gear=smith, zpin='hands', camera=(1, .22, .85), fit={0: ('hands', .30)}, hinge=.3, wrong=BACKS)
SUIT = dict(uL=(.16, -1, .02), elL=(.3, 0, -1), ebL=6, twL=90, **{k + 'R': v for k, v in HIPS.items()})
ex('Suitcase Deadlift', 'g ob.8 h.7 q.6 fa.6 co.5', [dict(drop=.215, lean=58, nod=-6), TOP], 4.2, (.05, .44, .52, .93), {**FT, 'fw': .055, **SUIT, 'uL': (.14, -1, .05)}, prop='kettlebell', held='L', load=.3, hinge=.3, camera=(1, .22, .85), wrong=[MK('side', 'Leaning to the side of the weight', 'torso', 'front', add(1, .6, side=-14)), rounds(30, .6, -4), TEMPO])
DBD = dict(u=(.16, -1, .04), el=(.4, 0, -1), eb=5, tw=95)
for n, m in (('Kettlebell Deadlift', 'goblet'), ('Double Kettlebell Deadlift', 'two')):
    if m == 'goblet': ex(n, 'g h.9 lb.65 q.6', [dict(drop=.160, lean=68, h=(-.135, -.62, -.10), nod=-8), dict(drop=.004, lean=0, h=(-.135, -.62, .10))], 3.8, REP, {**FT, 'fw': .105, 'fo': 18, 'kn': (.5, 0, 1), **KB}, prop='goblet-kettlebell', arm='ik', load=.4, hinge=.3, camera=(1, .22, .85), wrong=BACKS)
    else: ex(n, 'g h.9 lb.65 q.6 fa.4', [dict(drop=.170, lean=66, nod=-8), TOP], 3.8, REP, {**FT, 'fw': .060, **DBD}, prop='kettlebell', held='LR', load=.4, hinge=.3, camera=(1, .22, .85), wrong=BACKS)
ex('Dumbbell Sumo Deadlift', 'g ad.9 q.8 h.6 lb.5', [dict(drop=.185, lean=40, h=(-.14, -.60, .08)), dict(drop=.004, lean=0, h=(-.14, -.56, .10))], 3.8, REP, {**SUMO, 'fw': .17, 'fo': 32, 'th': (0, .1, 1), 'el': (.8, 0, -1)}, prop='goblet-dumbbell', arm='ik', load=.3, camera=(1, .22, .85), wrong=[knees(.6), rounds(30, .6, -4), TEMPO])
def crook(g):
    """The bar lies where the forearm meets the upper arm, however far the trunk leans."""
    def at(i):
        p = []
        for k in 'LR':
            e = g.at('elbow' + k, i); p.append(e + (unit(g.at('wrist' + k, i) - e) * .085 + unit(g.at('shoulder' + k, i) - e) * .048) * g.S)
        return np.eye(3), (p[0] + p[1]) / 2 * V(0, 1, 1)
    g.carry('gym-held-bar', at); return at
def crook_blocks(g):
    """The same bar, whose plates start on two blocks."""
    at = crook(g); p = [at(i)[1] for i in range(len(g.M))]; low = min(p, key=lambda q: q[1]); y = low[1] - .225
    for s in (-1, 1): g.box([s * .75, y / 2, low[2]], [.34, y, .50], WOOD, .012)
ex('Zercher Deadlift', 'g q.85 ub.7 lb.6 bi.5 co.5', [dict(drop=.195, lean=56, nod=-8), dict(drop=.004, lean=2)], 4.4, REP, {**FT, 'fw': .115, 'fo': 18, 'kn': (.4, 0, 1), **ZER}, load=.5, gear=crook_blocks, rig='grip', wrong=BACKS)
# --- from the top down: the hips go back
rdl('Paused Romanian Deadlift', HM, times=(.04, .38, .64, .94), sec=5.4); rdl('Snatch-Grip Romanian Deadlift', 'h g.9 ub.75 lb.65 tp.5', 70, base=dict(gw=.245)); rdl('Barbell B-Stance Romanian Deadlift', HM + ' ab.3', 64, .06, KICK, stand='R'); rdl('Smith Machine Romanian Deadlift', HM, 62, base=dict(pin=(0, 0, .13)), gear=smith, zpin='hands')
ex('Trap-Bar Romanian Deadlift', HM, [TOP, dict(drop=.062, lean=62)], 4.0, LOWER, dict(fw=.070, fo=6, gw=.3175, th=(0, 0, 1), el=(.5, 0, -1), bz=.03), prop='trapbar', arm='hang', free=True, load=.6, real=('gw',), camera=(1, .22, .75), wrong=RDLW)
rdl('Cable Romanian Deadlift', HM, 62, prop=None, rig='grip', gear=with_cable, load=.3)
dumb('Dumbbell Romanian Deadlift', HM, 66, .055)
def onebar(name, m, base, **kw): ex(name, m, [dict(drop=.006, lean=2, hf=6, kb=54, ap=6), dict(drop=.050, lean=74, hf=-72, kb=10, ap=20)], 4.4, LOWER, {**ONEL, **base}, camera=(1, .22, .6), wrong=RDLW, **{**SL, **kw})
onebar('Barbell Single-Leg Romanian Deadlift', HM + ' ab.4', dict(gw=.150), prop='bar', arm='hang', load=.4)
SIDEARM = dict(u=(1, -.25, .1), el=(0, -.2, -1), eb=12, tw=150); left = lambda a: {k + 'L': v for k, v in a.items()}; right = lambda a: {k + 'R': v for k, v in a.items()}
onebar('Kettlebell Single-Leg Romanian Deadlift', HM + ' ab.5 co.4', {**left(dict(u=(-.06, -1, .06), el=(.4, 0, -1), eb=5, tw=150)), **right(SIDEARM)}, prop='kettlebell', held='L', load=.25)
onebar('Cable Single-Leg Romanian Deadlift', HM + ' ab.5 co.4', {**left(dict(u=(-.06, -1, .22), el=(.4, 0, -1), eb=5, tw=150)), **right(SIDEARM)}, rig='grip', gear=lambda g: (lambda p: g.cable(p, g.d_handle('L', p)))(g.tower(1.20, .22, back=1, height=2.0)))
def one_mine(g): landmine('L', 2.2)(g)
onebar('Landmine Single-Leg Deadlift', HM + ' ab.4', {**left(dict(u=(-.06, -1, .52), el=(.4, 0, -1), eb=6, tw=100)), **right(SIDEARM)}, rig='grip', gear=one_mine); lib.ALL[-1]['spec']['keys'][1].update(lean=60, hf=-58, uL=(-.06, -1, .02))
ex('Hip Airplane', 'g ab.9 h.6 co.5', [dict(pturn=-24, haL=0), dict(pturn=30, haL=22)], 5.2, (.08, .46, .54, .94), {**ONEL, 'drop': .040, 'lean': 66, 'hf': -64, 'kb': 10, 'ap': 10, 'u': (1, -.1, .1), 'el': (0, -.2, -1), 'eb': 6, 'tw': 150}, camera=(.8, .3, 1), wrong=[rounds(28, 1), MK('small', 'Only the chest turns', 'hips', 'front', each(lambda k, x: k.update(twist=num(k['pturn']) * .6, pturn=0))), TEMPO], **SL)
# --- good mornings
gm('Zercher Good Morning', 'h g.8 lb.9 ub.5 co.4', {**ZER, 'u': (-.02, -1, .68)}, 58, load=.4, wrong=RDLW, gear=crook, rig='grip'); gm('Smith Machine Good Morning', 'h g.8 lb.8 ub.3', {**back_bar(), 'fz': .05, 'pin': (0, 0, -.10)}, 50, zpin='hands', prop='bar', arm='bar', barf='back', load=.4, gear=smith, wrong=RDLW)
gm('Wide-Stance Good Morning', 'h g.9 ad.7 lb.8', {**back_bar(), 'fw': .165, 'fo': 26, 'kn': (.5, 0, 1)}, 64, prop='bar', arm='bar', barf='back', load=.4, wrong=RDLW); gm('Bodyweight Good Morning', 'h g.8 lb.7', HEAD, 66, wrong=RDLW)
def wide_bench(g): c = g.pad(('pelvis', 'thigh'), UP, (.34, 1.05, .08), centre=g.at('hips') * V(0, 1, 1) - V(0, 0, .22)); g.feet(c, c[2] - .36, c[2] + .36)
ex('Seated Good Morning', 'lb h.7 g.6 ad.5', [dict(lean=2), dict(lean=52)], 4.0, LOWER, {'hip': (0, .55, -.32), 'fw': .215, 'fo': 34, 'fz': .0, 'kn': (1, .3, .8), **back_bar()}, prop='bar', arm='bar', barf='back', root='fix', gear=wide_bench, camera=(1, .22, .7), wrong=[rounds(32, 0, -4), neck(-34, 0, 'Head cranes up'), TEMPO])
# --- swings
SW1 = dict(uR=(.55, -1, .1), elR=(.3, 0, -1), ebR=20, twR=80)
def swung(top=(-.06, .62), low=-.36, x=-.145): return [dict(drop=.075, lean=66, h=(x, -.47, low), nod=-16), dict(drop=.010, lean=10, h=(x, -.58, .22)), dict(drop=.002, lean=-3, h=(x, *top)), dict(drop=.010, lean=10, h=(x, -.58, .22))]
SWG = dict(fw=.140, fo=18, kn=(.5, 0, 1), th=(-1, 0, 0), el=(.8, -.6, -.2)); SWM = 'g h.95 lb.6 co.5 fd.4 fa.4'; SWW = [rounds(30, 0, -4), MK('squat', 'Squatting instead of hinging', 'knees', 'side', each(lambda k, x: k.update(drop=num(k['drop']) + (.10 if num(k['lean']) > 40 else 0), lean=num(k['lean']) * (.6 if num(k['lean']) > 40 else 1)))), arch(-20, 0)]
ex('One-Arm Kettlebell Swing', SWM + ' ob.5', [{**{n + 'L' if n == 'h' else n: v for n, v in k.items()}} for k in swung(x=-.10)], 2.0, [0, .24, .5, .76], {**SWG, **SW1, 'thL': (-1, 0, 0), 'elL': (.8, -.6, -.2)}, prop='swing-bell-L', held='L', armL='ik', between=True, load=.2, flow=True, root='bal', camera=(1, .2, .6), wrong=SWW)
ex('Overhead Kettlebell Swing', 'g h.95 fd.7 lb.6 co.5 tr.3', [*swung((.60, .18))[:2], dict(drop=.004, lean=1, h=(-.145, .02, .60)), swung((.60, .18))[2], dict(drop=.004, lean=1, h=(-.145, .02, .60)), swung((.60, .18))[3]], 2.4, [0, .2, .34, .5, .66, .8], SWG, prop='swing-bell-R', held='R', arm='ik', between=True, load=.2, flow=True, root='bal', rig='overhead', camera=(1, .2, .6), wrong=SWW)
def end_bell(g):
    d = lambda i: unit(g.mid(i) - (g.at('shoulderL', i) + g.at('shoulderR', i)) / 2); m = lambda i: g.mid(i); g.rod(lambda i: m(i), lambda i: m(i) + d(i) * .20, .016); [g.move(0, .135, .135, RUBBER, lambda i, a=a: m(i) + d(i) * a, lambda i, b=b: m(i) + d(i) * b) for a, b in ((-.035, .035), (.17, .26))]
ex('Dumbbell Swing', SWM, swung(), 2.0, [0, .24, .5, .76], SWG, rig='grip', arm='ik', between=True, load=.2, flow=True, root='bal', gear=end_bell, camera=(1, .2, .6), wrong=SWW)
DKS = [dict(drop=.075, lean=62, u=(.12, -1, -.30), nod=-14), dict(drop=.010, lean=8, u=(.26, -1, .34)), dict(drop=.002, lean=-3, u=(.24, -.12, 1)), dict(drop=.010, lean=8, u=(.26, -1, .34))]
ex('Double Kettlebell Swing', SWM, DKS, 2.0, [0, .24, .5, .76], {**SWG, 'fw': .155, 'el': (.3, 0, -1), 'eb': 6, 'tw': 95}, prop='kettlebell', held='LR', load=.2, flow=True, root='bal', camera=(1, .2, .6), wrong=SWW)
# --- bridges on the floor
bridge('Dumbbell Glute Bridge', GM, LAPD, **ID); bridge('Kettlebell Glute Bridge', GM, {**KBLAP, 'h': (.104, 0, .066)}, rests=True, **IK_)
ex('Glute Bridge Hold', GM, [up_(26), {**up_(27), 'bend': 7}], 4.0, HOLD, BRIDGE, gear=lambda g: g.mat(-1.45, .15), wrong=[MK('sag', 'Hips drop', 'hips', 'side', each(lambda k, x: k.update(lean=num(k['lean']) + 13))), MK('arch', 'Lower back arches', 'back', 'side', add(1, 1, bend=-18, nod=24)), TEMPO], **ONBACK)
def between(g): g.move(2, .20, .20, BLUE, lambda i: (g.at('kneeL', i) + g.at('kneeR', i)) / 2 - V(0, .11, .03), lambda i: (g.at('kneeL', i) + g.at('kneeR', i)) / 2 + V(0, .09, -.03))
bridge('Glute Bridge with Ball Squeeze', 'g ad.9 h.6 co.3', dict(kn=(.10, 1, 0), fw=.075), gear=between)
bridge('Glute Bridge with Band Abduction', 'g ab.9 h.6', dict(fw=.085), keys=[up_(0, kn=(.05, 1, 0)), up_(27, kn=(.05, 1, 0)), up_(27, kn=(.55, 1, 0))], gear=knee_band); lib.ALL[-1].update(seconds=5.0); lib.ALL[-1]['spec']['times'] = [(0, 0), (.04, 0), (.26, 1), (.32, 1), (.48, 2), (.54, 2), (.70, 1), (.74, 1), (.96, 0), (1, 0)]
bridge('Feet-Elevated Glute Bridge', 'g h.9 co.3', dict(fy=.30, fz=-.03, fp=-14), t=28, lo=4, mat=False, gear=lambda g: (g.mat(-1.45, -.3), feet_box(.30, .02)(g)))
MARCH = lambda s: up_(26, **{'fy' + s: .24, 'fz' + s: -.10, 'fp' + s: 10, 'kn' + s: (.06, 1, .1)})
ex('Glute Bridge March', 'g h.8 co.6 hf.4', [up_(26), MARCH('L'), MARCH('R')], 4.6, ALT, {**BRIDGE}, gear=lambda g: g.mat(-1.45, .15), wrong=[MK('sag', 'Hips drop', 'hips', 'side', each(lambda k, x: k.update(lean=num(k['lean']) + 13 * x))), MK('tilt', 'Pelvis tips to one side', 'hips', 'front', add(1, 0, pside=9)), TEMPO], **ONBACK)
def ball_feet(g): a = lambda i: (g.at('ankleL', i) + g.at('ankleR', i)) / 2; g.mat(-1.5, -.5); g.move(2, .56, .56, BLUE, lambda i: V(0, 0, a(0)[2] - .02), lambda i: V(0, .56, a(0)[2] - .02))
ex('Stability Ball Glute Bridge', 'g h.9 co.5 ca.3', [{**up_(12), 'fz': .19, 'fp': -46}, {**up_(37), 'fz': .19, 'fp': -46, 'nod': 33}], 3.6, REP, {**BRIDGE, 'fy': .55, 'fw': .05}, gear=ball_feet, wrong=[MK('sag', 'Hips drop', 'hips', 'side', each(lambda k, x: k.update(lean=num(k['lean']) + 12 * x))), MK('arch', 'Lower back arches', 'back', 'side', add(1, 0, bend=-18, nod=24)), TEMPO], **ONBACK)
# --- shoulders on a bench
ALONG = {**ACROSS, 'eb': 52, 'el': (0, -.15, 1), 'tw': 175}      # arms spread on the bench, forearms lying on it
RESTED = {**ALONG, 'u': (.95, -.11, -.10), 'eb': 14}      # elbows on the bench and the forearms along it, not behind it
thrust('Bodyweight Hip Thrust', GM, RESTED); thrust('Dumbbell Hip Thrust', GM, LAPD, **ID); thrust('Smith Machine Hip Thrust', GM, HB, prop='bar-heavy', arm='bar', barf='hips', gear=lambda g: (on_hips(g), smith(g)), zpin='hands', zat=-.45)
thrust('Hip Thrust with Band Abduction', 'g ab.8 h.6 q.3', {**HB, 'fw': .085}, prop='bar', arm='bar', barf='hips', gear=lambda g: (on_hips(g), knee_band(g)), keys=[th(-34, kn=(.12, 1, 0)), th(0, kn=(.12, 1, 0)), th(0, kn=(.60, 1, 0))]); lib.ALL[-1].update(seconds=5.0); lib.ALL[-1]['spec']['times'] = [(0, 0), (.04, 0), (.26, 1), (.32, 1), (.48, 2), (.54, 2), (.70, 1), (.74, 1), (.96, 0), (1, 0)]
ex('Hip Thrust Hold', GM, [th(0), {**th(0), 'bend': 2}], 4.0, HOLD, {**TH, **HB}, prop='bar', arm='bar', barf='hips', gear=lambda g: (bench_across(g), on_hips(g)), wrong=[MK('sag', 'Hips drop', 'hips', 'side', each(lambda k, x: k.update(lean=num(k['lean']) + 13))), arch(-18, 1), TEMPO], **{**ONBACK, 'camera': (1, .22, .55)})
def band_lap(g):
    """From the floor on one side to the floor on the other, pulled tight over the fold of the hips."""
    bench_across(g); z = g.at('hips', 0)[2]; ends = [V(s * .42, .055, z) for s in (-1, 1)]; [g.box([s * .42, .03, z], [.10, .06, .30], RUBBER) for s in (-1, 1)]
    def fold(i): t = sum(g.at('knee' + k, i) - g.at('hip' + k, i) for k in 'LR'); return g.at('hips', i) + .12 * g.S * unit(g.M[i][0][:, :3] @ Z + np.cross(unit(t), X)) - (ends[0] + ends[1]) / 2
    g.belt(*ends, fold)
ex('Band Hip Thrust', GM, [th(-34), th(0)], 3.4, REP, {**TH, **RESTED}, gear=band_lap, **{**ONBACK, 'camera': (1, .22, .55)}, wrong=[half('Hips stop too low', 'hips', .55, 'side'), arch(-18, 0), TEMPO])
# --- back extensions
BM = 'lb g.9 h.8'
backext('Roman Chair Hold', BM, 2, 90, 90, y=.93); lib.ALL[-1].update(seconds=4.0, wrong=[MK('sag', 'Trunk drops', 'back', 'side', each(lambda k, x: k.update(lean=num(k['lean']) + 16))), arch(-20, 1), neck(-30, 1, 'Head cranes up')]); lib.ALL[-1]['spec']['keys'] = [dict(lean=90, bend=-3, nod=-4), dict(lean=90, bend=-1, nod=-4)]; lib.ALL[-1]['spec']['times'] = HOLD
backext('Barbell Back Extension', BM + ' ub.3', 45, 46, 102, {**back_bar(), 'hd': None}, prop='bar-light', arm='bar', barf='back', af='h')
def over_ball(g): d = .55 * g.S; q = g.at('hips', 0) * .80 + g.at('neck', 0) * .20; g.move(2, d, d, BLUE, lambda i: V(0, 0, q[2]), lambda i: V(0, d, q[2]))
ex('Stability Ball Back Extension', 'lb g.7 h.5', [dict(lean=95, bend=20, nod=12), dict(lean=60, bend=-6, nod=-6, hip=(0, .615, 0))], 3.8, REP, {'hip': (0, .69, 0), 'fw': .12, 'fo': 4, 'fz': -.72, 'fp': 52, 'kn': (.05, -1, .4), **HEAD}, root='fix', af='c', gear=over_ball, camera=(1, .22, .5), wrong=[arch(-26, 0), neck(-34, 0, 'Head cranes up'), TEMPO])
def bench_hyper(g): c = g.pad(('chest', 'pelvis'), UP, (.36, .86, .09), centre=g.at('hips') + V(0, 0, .40)); g.feet(c, c[2] - .30, c[2] + .30); g.handles()
ex('Reverse Hyperextension on a Bench', 'g h.9 lb.7', [dict(hf=-60, kb=8), dict(hf=-90, kb=5)], 3.6, None, {'lean': 90, 'hip': (0, .66, 0), 'ha': -1.5, 'ap': 25, 'u': (.52, -.55, .95), 'el': (1, -.2, -.3), 'eb': 86, 'tw': 90, 'nod': -8}, root='fix', leg='fk', lf='w', rig='grip', gear=bench_hyper, camera=(1, .22, .45), wrong=[arch(-22, 0), swing(-8, 0, 'Legs swing up'), TEMPO])
# --- walks with a weight
carry('Front-Rack Carry', 'co ub.8 fd.6 q.4 g.4', RACK, prop='kettlebell-rack', held='LR', af='c'); carry('Overhead Carry', 'sd co.8 tp.7 tr.5 fa.4', OVER, prop='dumbbell', held='LR', rig='overhead'); carry('Zercher Carry', 'co ub.7 bi.7 q.5 g.5', ZER, **ZBAR); carry('Bear Hug Carry', 'co ub.7 bi.6 g.5 q.5', HUG, gear=BAG, **HUGS)
carry('Goblet Carry', 'co ub.6 bi.5 q.4', GOBLET, prop='goblet-kettlebell', arm='ik', af='c'); carry('Plate Pinch Carry', 'fa tp.6 co.4', {**HANG, 'u': (.17, -1, .02), 'tw': 90}, prop='pinch-plate', held='LR')
def carry1(name, m, arms, **kw):
    """One arm holds the weight all the way, so only the legs change sides."""
    ex(name, m, [{**k, **arms} for k in stride({})], 2.8, [0, .25, .5, .75], {'fw': .045, 'fo': 6, 'kn': (.08, 0, 1), 'lean': 3}, flow=True, root='high', lift=0, **kw)
ONEUP = {**left(OVER), **right(LOOSE)}; ONERACK = {**left(RACK), **right(LOOSE)}
carry1('Single-Arm Overhead Carry', 'sd ob.8 co.8 tp.6 tr.5', ONEUP, prop='kettlebell-rack', held='L', rig='overhead'); carry1('Single-Arm Front-Rack Carry', 'ob co.9 ub.6 fd.5', ONERACK, prop='kettlebell-rack', held='L', af='c')
carry1('Bottoms-Up Kettlebell Carry', 'fa rd.7 sd.7 co.6', {**left(dict(u=(.34, -.86, .60), el=(.3, -1, -.2), eb=108, tw=95)), **right(LOOSE)}, prop='kettlebell-up', held='L'); carry1('Cross-Body Carry', 'ob co.9 sd.7 fa.6 tp.6', {**left(HANG), **right(OVER)}, prop='dumbbell', held='LR', rig='overhead')
def yoke(g):
    """A frame on the shoulders. Its front posts go through the fists."""
    p = shoulder_point(g, -1); x = lambda i, k: g.grip(k, i)[0]; ends = lambda i, k, s: (g.grip(k, i)[2], 2 * p(i)[2] - g.grip(k, i)[2]); g.rod(lambda i: V(x(i, 'L'), *p(i)[1:]), lambda i: V(x(i, 'R'), *p(i)[1:]), .045, FRAME)
    for s, k in SIDES:
        for d in (0, 1): g.move(1, .05, .05, FRAME, lambda i, s=s, k=k, d=d: V(x(i, k), p(i)[1] - 1.36 * g.S, ends(i, k, s)[d]), lambda i, s=s, k=k, d=d: V(x(i, k), p(i)[1] + .18, ends(i, k, s)[d]))
        g.move(1, .07, .07, FRAME, lambda i, s=s, k=k: V(x(i, k), p(i)[1] - 1.33 * g.S, ends(i, k, s)[0] + .10), lambda i, s=s, k=k: V(x(i, k), p(i)[1] - 1.33 * g.S, ends(i, k, s)[1] - .10)); g.move(1, .05, .05, FRAME, lambda i, s=s, k=k: V(x(i, k), p(i)[1], ends(i, k, s)[0]), lambda i, s=s, k=k: V(x(i, k), p(i)[1], ends(i, k, s)[1])); g.move(0, .42, .42, RUBBER, lambda i, s=s, k=k: V(x(i, k) + s * .06, p(i)[1] - 1.02 * g.S, p(i)[2]), lambda i, s=s, k=k: V(x(i, k) + s * .18, p(i)[1] - 1.02 * g.S, p(i)[2]))
carry('Yoke Walk', 'co q.8 g.8 ub.7 tp.6 ca.4', dict(h=(.470, -.14, .22), th=(0, 1, 0), el=(.5, -1, -.3)), gear=yoke, arm='ik', rig='grip')
