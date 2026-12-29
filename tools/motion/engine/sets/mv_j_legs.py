"""More for one part of the legs at a time: extensions, curls, calves, shins, the inside and the outside of the hips. Written for Movepedia."""
import lib
from lib import *
from extra import *
from gear import BLUE, DARK, FRAME, PAD, RUBBER
from mistakes import M as MK, TEMPO, add, arch, each, half, num, slouch, swing, tip
from sets.a_squat import smith
from sets.c_legs import CURL, NOR, PRONE, SEAT, chair, legpress, nordic, press, prone_bench
from sets.d_hinge import BALL, SLB
from sets.e_glutes import FK1, FM, SIDE, SIT, SK, ST, STANDR, calf, chair as seat_, kick_tower, knee_db, loop, sidemat, thigh_pads
from sets.mv_g_squats import BARRE, support

HALFWAY = lambda label='Only half of the movement', region='knees': half(label, region, .5, 'side')
LIFTS = MK('lift', 'Hips lift off the seat', 'hips', 'side', add(1, 0, hip=(0, .05, .03), lean=-8))
# --- extensions
def one_extension(g): chair(g); r = g.roller(.80, .085, 'R'); ax = g.at('kneeR') * V(0, 1, 1); g.lever(ax, r, .27); g.tower(g.at('hips')[2] - .52, .5, height=1.4); g.handles()
OK_ = dict(root='fix', leg='fk', lf='w', rig='grip', camera=(1, .22, .8)); EXW = [HALFWAY(), LIFTS, TEMPO]
ex('Machine Single-Leg Extension', 'q', [dict(kbR=92, apR=-5), dict(kbR=8, apR=-12)], 3.4, None, {**SEAT, 'kbL': 92, 'apL': -5}, gear=one_extension, wrong=EXW, **OK_)
def band_extension(g): chair(g, back=False); g.handles(); z = g.at('hips')[2] - .10; [g.stretch(V(s * .12, .10, z), lambda i, k=k: g.limb(k, .90, .05, i), .03) for s, k in SIDES]; [g.stretch(lambda i, s=s, k=k: g.limb(k, .90, .055, i) - V(.05, 0, 0), lambda i, k=k: g.limb(k, .90, .055, i) + V(.05, 0, 0), .035) for s, k in SIDES]
ex('Band Leg Extension', 'q', [dict(kb=88, ap=-5), dict(kb=10, ap=-12)], 3.4, None, {**SEAT, 'lean': -6}, gear=band_extension, wrong=EXW, **OK_)
def cable_extension(g): chair(g, back=False); g.handles(); p = g.tower(g.at('hips')[2] - .85, .22, height=2.0); g.cable(p, g.cuff('R'))
ex('Cable Single-Leg Extension', 'q', [dict(kbR=90, apR=-5), dict(kbR=10, apR=-12)], 3.4, None, {**SEAT, 'lean': -6, 'kbL': 84, 'apL': -2, 'haL': 16}, gear=cable_extension, wrong=EXW, **OK_)
def tke(g): b = lambda i: g.limb('R', .04, -.075, i); p = V(-.09 * g.S * -1, .50, 1.25); p = V(b(0)[0], .50, 1.25); g.beam([p[0], 0, 1.30], [p[0], 1.1, 1.30], .08); g.box([p[0], .02, 1.30], [.4, .04, .4]); g.belt(p - V(.03, 0, 0), p + V(.03, 0, 0), lambda i: b(i) - p, names=('thighR', 'shinR'), near=.05)
ex('Terminal Knee Extension', 'q ca.3', [dict(knR=(.08, 0, 1), hip=(.02, 0, .10), drop=.045, fpR=12, lean=2), dict(knR=(.08, 0, 1), hip=(.02, 0, -.01), drop=.006, fpR=0, lean=1)], 2.8, REP, {'fw': .06, 'fo': 4, 'fzL': -.16, 'fzR': .02, 'fpL': 4, **HIPS}, root='high', gear=tke, camera=(1, .2, .5), wrong=[HALFWAY(), MK('hips', 'Hips move back instead', 'hips', 'side', add(1, 0, hip=(0, 0, -.08), lean=16)), TEMPO])
# --- curls
def one_seated_curl(g): chair(g); r = g.roller(.86, -.085, 'R'); ax = g.at('kneeR') * V(0, 1, 1); g.lever(ax, r, .27); g.roller(.80, .10, bone='thigh'); g.tower(g.at('hips')[2] - .52, .5, height=1.4); g.handles()
ex('Single-Leg Seated Leg Curl', 'h ca.3', [dict(kbR=8, apR=-10), dict(kbR=98, apR=-5)], 3.4, None, {**SEAT, 'hf': 84, 'kbL': 84, 'apL': 0}, gear=one_seated_curl, wrong=[HALFWAY(), LIFTS, TEMPO], **OK_)
def one_lying_curl(g): prone_bench(g); r = g.roller(.88, -.085, 'R'); ax = g.at('kneeR') * V(0, 1, 1); g.lever(ax, r, .27); g.handles()
HIPUP = MK('hips', 'Hips lift off the bench', 'hips', 'side', add(1, 0, hf=16, bend=-6))
ex('Single-Leg Lying Leg Curl', 'h ca.35 g.3', [dict(kb=12), dict(kb=12, kbR=118)], 3.4, None, PRONE, gear=one_lying_curl, wrong=[HIPUP, HALFWAY(), TEMPO], **CURL)
def standing(gear, m='h ca.35'): return dict(base={**STANDR, 'drop': .008, 'lean': 8, 'h': (.17, 1.14, .50), 'th': (-1, 0, 0), 'el': (.7, -1, 0)}, arm='ik', hand='w', rig='grip', gear=gear, camera=(1, .22, .35), wrong=[MK('knee', 'Knee moves forward', 'knees', 'side', add(1, 0, 'L', hf=26)), HALFWAY(), swing(12, 0, 'Trunk tips forward')], **FK1)
ex('Standing Cable Leg Curl', 'h ca.35', [dict(hfL=0, kbL=14, apL=-8), dict(hfL=2, kbL=104, apL=-8)], 3.2, None, **standing(kick_tower))
def ankle_band(g): y, z = g.mid(0)[1:]; g.tube([-.27, y, z], [.27, y, z], .015); [g.beam([s * .26, y, z], [s * .26, 0, z], .05) for s in (-1, 1)]; g.beam([-.26, .10, z], [.26, .10, z], .05); g.stretch(V(-.10, .10, z), lambda i: g.limb('L', .92, -.02, i), .025); g.cuff('L')
ex('Band Standing Leg Curl', 'h ca.35', [dict(hfL=0, kbL=14, apL=-8), dict(hfL=2, kbL=98, apL=-8)], 3.2, None, **standing(ankle_band))
def seated_band(g): chair(g, back=False); g.handles(); z = 1.15; g.beam([0, 0, z], [0, 1.0, z], .08); g.box([0, .02, z], [.6, .04, .3]); [g.stretch(V(0, .42, z), lambda i, k=k: g.limb(k, .90, -.055, i), .025) for k in 'LR']; [g.stretch(lambda i, k=k: g.limb(k, .90, -.06, i) - V(.05, 0, 0), lambda i, k=k: g.limb(k, .90, -.06, i) + V(.05, 0, 0), .035) for k in 'LR']
ex('Band Seated Leg Curl', 'h ca.3', [dict(kb=24, ap=-10), dict(kb=98, ap=-5)], 3.4, None, {**SEAT, 'lean': -4}, gear=seated_band, wrong=[HALFWAY(), slouch(22), TEMPO], **OK_)
SAGS = MK('sag', 'Hips drop', 'hips', 'side', each(lambda k, x: k.update(lean=num(k['lean']) + 13 * x)))
def one_swiss(g): a = lambda i: g.at('ankleR', i); g.mat(-1.5, -.5); g.move(2, 2 * BALL, 2 * BALL, BLUE, lambda i: V(0, 0, a(i)[2] + .01), lambda i: V(0, 2 * BALL, a(i)[2] + .01))
ex('Stability Ball Single-Leg Curl', 'h g.8 ca.4 co.5', [{**up_(20), 'fzR': .21, 'fpR': -52, 'hf': 122, 'kb': 8}, {**up_(35), 'fzR': -.06, 'fpR': -8, 'nod': 33, 'hf': 124, 'kb': 8}], 3.8, None, {**BRIDGE, 'fy': 2 * BALL - .01, 'fwR': .02}, gear=one_swiss, lift=0, wrong=[SAGS, HALFWAY(), TEMPO], **ONBACK, **SLB)
OUT = lambda s, far, fp=-24: {'fz' + s: far, 'fp' + s: fp}
ex('Hamstring Walkout', 'h g.8 co.5 lb.4', [{**up_(27)}, {**up_(24), **OUT('L', .14, -14)}, {**up_(20), **OUT('L', .14, -14), **OUT('R', .28)}, {**up_(16), **OUT('L', .28), **OUT('R', .28)}], 6.0, [(0, 0), (.04, 0), (.17, 1), (.31, 2), (.45, 3), (.53, 3), (.67, 2), (.81, 1), (.96, 0), (1, 0)], BRIDGE, gear=lambda g: g.mat(-1.45, .55), wrong=[SAGS, MK('arch', 'Lower back arches', 'back', 'side', add(1, 1, bend=-18, nod=24)), TEMPO], **ONBACK)
LEAN_B = {**nordic(2), **CHEST}
ex('Reverse Nordic Curl', 'q hf.7 co.4', [LEAN_B, {**CHEST, 'lean': -46, 'kb': 136}], 4.4, LOWER, {**NOR, 'hf': 0}, root='pin', at='knees', leg='fk', af='c', gear=lambda g: g.mat(-.75, .35), camera=(1, .2, .55), wrong=[MK('hips', 'Bending at the hips', 'hips', 'side', add(1, 0, hf=34, lean=26)), arch(-22, 0), TEMPO])
def ghd(g):
    k = g.at('kneeR'); q = g.skin(('thigh',)); q = q[np.abs(q[:, 2] - k[2] - .05) < .03]; p = V(0, np.percentile(q[:, 1], 1) - .083, k[2] + .05); g.rod(lambda i: p - V(.25, 0, 0), lambda i: p + V(.25, 0, 0), .09, PAD); r = g.roller(.90, .09, 'LR')(0); q = g.roller(.90, -.085, 'LR')(0); s = (g.sole('L', 0) + g.sole('R', 0)) / 2 * V(0, 1, 1); g.slab(s, V(0, 0, 1), (.46, .30, .03), FRAME, .008)
    y = p[1] - .16; g.beam([0, y, s[2] - .05], [0, y, p[2] + .05], .07); [g.beam([0, 0, z], [0, y, z], .07) for z in (s[2] - .02, p[2])]; [g.box([0, .03, z], [.7, .06, .08]) for z in (s[2] - .02, p[2])]; g.beam([0, .05, s[2]], [0, .05, p[2]], .06); [g.beam([x * .23, y, s[2] + .06], [x * .23, r[1] + .03, r[2]], .04) for x in (-1, 1)]; [g.tube([-.23, t[1], t[2]], [.23, t[1], t[2]], .014) for t in (r, q)]
ex('Glute-Ham Raise', 'h g.8 lb.5 ca.4', [dict(lean=88, kb=3), dict(lean=8, kb=82)], 4.2, REP, dict(pin=(0, .98, 0), hf=2, ha=4, ap=4, **CHEST), root='pin', at='knees', leg='fk', af='c', gear=ghd, camera=(1, .22, .55), wrong=[MK('hips', 'Bending at the hips', 'hips', 'side', add(1, 0, hf=34, lean=26)), arch(-22, 0), TEMPO])
# --- leg press and hack squat: where the feet stand
def placed(name, m, off=.02, x=.12, fo=8, **kw):
    top, low = press(45, .44, .835, x, None); shift = V(0, .7071, -.7071) * (off - .02); keys = [{'ft': (x, *(V(0, *q['ft'][1:]) + shift)[1:])} for q in (top, low)]; legpress(name, m, keys=keys, x=x, **kw); lib.ALL[-1]['spec']['base']['fo'] = fo
placed('High-Foot Leg Press', 'g h.8 q.75 ad.4', off=.13); placed('Low-Foot Leg Press', 'q g.55 ad.3', off=-.05); placed('Narrow-Stance Leg Press', 'q g.65 ad.3', x=.062, fo=3); placed('Wide-Stance Leg Press', 'g ad.95 q.85 h.4', off=.07, x=.205, fo=30); lib.ALL[-1]['spec']['base']['kn'] = (.85, 1, -.2)
vary('Machine Hack Squat', 'Narrow-Stance Hack Squat', 'q g.65 ad.25', base=dict(fw=.048, fo=4, kn=(.08, .3, 1), fz=.38))
# --- calves
CALFW = [half('Not high enough', 'feet', .45, 'side'), MK('knees', 'Knees bend', 'knees', 'side', each(lambda k, x: k.update(drop=max(float(num(k['drop'])), 0) + .045 * (1 - x)))), TEMPO]
calf('Dumbbell Standing Calf Raise', base=HANG, prop='dumbbell', held='LR'); calf('Barbell Rocking Calf Raise', 'ca ti.8', base=back_bar(), h=0, prop='bar', arm='bar', barf='back', keys=[dict(fp=30), dict(fp=-20)], gear=None, root='high', sec=3.2)
lib.ALL[-1].update(gear=None, wrong=CALFW)
calf('Goblet Calf Raise', base=GOBLET, prop='goblet-dumbbell', arm='ik', af='c'); calf('Smith Machine Single-Leg Calf Raise', base={**back_bar(), 'fwR': .02, 'hfL': 4, 'kbL': 62, 'apL': 20}, prop='bar-heavy', arm='bar', barf='back', gear=smith, legL='fk', lf='w', root='high', stand='R')
LOWC = dict(h=(.17, -.60, .14), th=(-1, 0, 0), el=(.5, 0, -1))
def cable_calf(g): p = g.tower(1.10, .16, back=1, height=2.0); g.bar(.08, .012); g.cable(p, lambda i: g.mid(i))
calf('Cable Standing Calf Raise', base=LOWC, arm='ik', rig='grip', gear=cable_calf)
calf('Relevé', 'ca q.3', base={'fw': .036, 'fo': 48, 'kn': (1, 0, 1), **BARRE}, h=0, keys=[dict(fp=0), dict(fp=44)], armR='ik', hand='w', root='high', gear=support()); lib.ALL[-1].update(id='releve', gear=support(), camera=(.45, .2, 1), wrong=[half('Not high enough', 'feet', .45, 'front'), MK('knees', 'Knees bend', 'knees', 'side', each(lambda k, x: k.update(drop=.05))), tip(16)])
def long_band(g): g.mat(-.6, 1.0); [g.wrap(lambda i, k=k: g.sole(k, i, .004, .075), lambda i, k=k: g.grip(k, i), V(0, 1, 0), .03) for k in 'LR']; [g.stretch(lambda i, k=k: g.sole(k, i, .006, .075) - V(.05, 0, 0), lambda i, k=k: g.sole(k, i, .006, .075) + V(.05, 0, 0), .06) for k in 'LR']
ex('Band Calf Press', 'ca', [dict(ap=-14), dict(ap=38)], 2.8, (.05, .40, .52, .93), {'lean': -8, 'floor': .019, 'hf': 86, 'kb': 4, 'ha': 5, 'u': (.12, -.85, .55), 'el': (.5, -.6, -1), 'eb': 62, 'tw': 90}, root='rest', on=('pelvis', 'thigh'), leg='fk', lf='w', rig='grip', gear=long_band, camera=(1, .25, .6), wrong=[half('Not far enough', 'feet', .45, 'side'), slouch(24), TEMPO])
def lap_bar(g): knee_seat(g); g.rod(lambda i: g.bars[i] - V(.20, 0, 0), lambda i: g.bars[i] + V(.20, 0, 0), .042, PAD)
def knee_seat(g): g.pad(('pelvis', 'thigh'), UP, (.34, 1.0, .08), centre=g.at('hips') * V(0, 1, 1) - V(0, 0, .3)); h = g.at('hips'); g.feet(V(0, h[1] - .13, h[2]), h[2] - .65, h[2] + .02); g.box([0, .06 * g.S / 2, g.b.ball[2] + .14], [.5, .06 * g.S, .26], DARK)
SITB = {**SIT, 'th': (-1, 0, 0), 'el': (.7, -.6, -.4), 'lean': 10}; SC = dict(root='fix', ball=True, arm='ik', hand='hip', camera=(1, .22, .6)); SK2 = [dict(fp=-16, h=(.17, .125, .31)), dict(fp=32, h=(.17, .250, .31))]
ex('Barbell Seated Calf Raise', 'ca', SK2, 2.8, (.05, .40, .52, .93), SITB, prop='bar-empty', gear=lap_bar, wrong=[half('Not high enough', 'feet', .45, 'side'), MK('low', 'Heels do not go down', 'feet', 'side', add(0, 1, fp=26, h=(0, .068, 0))), TEMPO], **SC)
ex('Single-Leg Seated Calf Raise', 'ca', [dict(fpR=-16, hR=(.106, .180, .345)), dict(fpR=32, hR=(.106, .287, .345))], 2.8, (.05, .40, .52, .93), {**SIT, 'hL': (.10, .065, .24), 'th': (0, 1, 0), 'thL': (-1, 0, .2), 'el': (.45, -.6, -1), 'lean': 14, 'fpL': 0, 'fyL': 0, 'fzL': -.06}, rests=True, prop='dumbbell', held='R', gear=knee_db, wrong=[half('Not high enough', 'feet', .45, 'side'), MK('low', 'Heel does not go down', 'feet', 'side', add(0, 1, 'R', fp=26, h=(0, .068, 0))), TEMPO], **SC)
def heel_block(g): z = g.at('ankleR')[2]; g.box([0, .035, z - .02], [.46, .07, .16], DARK, .008)
ex('Smith Machine Reverse Calf Raise', 'ti', [dict(fp=14), dict(fp=-18)], 2.8, None, {'fw': .055, 'fo': 4, 'kn': (.05, 0, 1), 'drop': .006 - .07 / 1.82, 'fy': .07, **back_bar()}, prop='bar', arm='bar', barf='back', root='high', gear=lambda g: (heel_block(g), smith(g)), camera=(1, .2, .55), wrong=[half('Toes barely lift', 'feet', .45, 'side'), MK('hips', 'Hips move back', 'hips', 'side', add(1, 0, hip=(0, 0, -.05), lean=16)), TEMPO])
# --- the hip in every direction, standing on one leg
STW = [MK('swing', 'Body leans to help', 'torso', 'front', add(1, 0, side=-15)), half('Only a small lift', 'hips', .45, 'home'), TEMPO]
HOLDON = {'h': (.52, 1.12, .12), 'th': (0, 1, 0), 'elR': (.4, -1, -.4)}; ONHAND = dict(armR='ik', hand='w', rig='grip')
def hold_post(g): x, y, z = g.grip('R', 0); g.tube([x, 0, z], [x, y + .25, z], .02, FRAME); g.box([x, .015, z], [.34, .03, .34], DARK)
ex('Standing Hip Abduction', 'ab g.7', [dict(haL=2, side=0), dict(haL=36, side=-6, pside=-4)], 2.8, None, {**STANDR, **HIPS, 'hfL': 0, 'apL': -6, **{**HOLDON, 'h': (.34, 1.12, .12)}}, gear=hold_post, camera=(.35, .2, 1), wrong=STW, **ONHAND, **FK1)
ex('Standing Hip Extension', 'g h.6', [dict(hfL=6, lean=2), dict(hfL=-30, lean=10, bend=-4)], 2.8, None, {**STANDR, **HIPS, 'kbL': 6, 'apL': 0, **{**HOLDON, 'h': (.28, 1.12, .24)}}, gear=hold_post, camera=(1, .2, .35), wrong=[MK('arch', 'Lower back arches', 'back', 'side', add(1, 0, bend=-20, lean=10)), swing(14, 0, 'Trunk tips forward'), TEMPO], **ONHAND, **FK1)
def cable_in(g): p = g.side_tower(-1.10, .16); g.cable(p, g.cuff('L')); hold_post(g)
ex('Cable Hip Adduction', 'ad', [dict(haL=30, side=-2), dict(haL=-14, hfL=15, side=0)], 3.0, None, {**STANDR, **HIPS, 'hfL': 8, 'kbL': 4, 'apL': -6, **{**HOLDON, 'h': (.34, 1.12, .12)}}, gear=cable_in, camera=(.35, .2, 1), wrong=STW, **ONHAND, **FK1)
def band_in(g): x = -.95; g.beam([x, 0, 0], [x, .9, 0], .08); g.box([x, .02, 0], [.3, .04, .6]); g.stretch(V(x, .14, 0), g.cuff('L'), .03); hold_post(g)
ex('Band Hip Adduction', 'ad', [dict(haL=26, side=-2), dict(haL=-14, hfL=15, side=0)], 3.0, None, {**STANDR, **HIPS, 'hfL': 8, 'kbL': 4, 'apL': -6, **{**HOLDON, 'h': (.34, 1.12, .12)}}, gear=band_in, camera=(.35, .2, 1), wrong=STW, **ONHAND, **FK1)
FLEXW = [swing(-14, 0, 'Leaning back to help'), half('Knee stays too low', 'hips', .5, 'side'), TEMPO]
def cable_flex(g): p = g.tower(-1.05, .16); g.cable(p, g.cuff('L')); hold_post(g)
ex('Cable Hip Flexion', 'hf q.5 co.4', [dict(hfL=-10, kbL=10), dict(hfL=92, kbL=92)], 3.0, None, {**STANDR, **HIPS, 'apL': 4, **{**HOLDON, 'h': (.30, 1.12, .20)}}, gear=cable_flex, camera=(1, .2, .45), wrong=FLEXW, **ONHAND, **FK1)
def band_flex(g): z = -.95; g.beam([0, 0, z], [0, .9, z], .08); g.box([0, .02, z], [.6, .04, .3]); g.stretch(V(-.10, .16, z), g.cuff('L'), .03); hold_post(g)
ex('Band Hip Flexion', 'hf q.5 co.4', [dict(hfL=-10, kbL=10), dict(hfL=90, kbL=92)], 3.0, None, {**STANDR, **HIPS, 'apL': 4, **{**HOLDON, 'h': (.30, 1.12, .20)}}, gear=band_flex, camera=(1, .2, .45), wrong=FLEXW, **ONHAND, **FK1)
# --- hands and knees, or lying on one side
KNEELW = [MK('arch', 'Lower back arches', 'back', 'side', add(1, 0, bend=-22)), MK('turn', 'Hips turn open', 'hips', 'front', add(1, 0, pturn=-18)), TEMPO]
def knee_mini(g): FM(g); loop(g, 'thigh', .76)
ex('Band Donkey Kick', 'g h.6 ab.3', [dict(hfL=88), dict(hfL=6, apL=0)], 2.8, None, QUAD, gear=lambda g: (FM(g), g.wrap(lambda i: g.limb('R', .02, .07, i), lambda i: g.sole('L', i, .004, .02), V(0, -1, -.2), .03)), wrong=KNEELW, **FOURS)
def behind_knee(g): FM(g); q = lambda i: g.at('kneeL', i) + g.M[i][g.J.index('shinL')][:, :3] @ V(0, -.05, -.085); g.rod(lambda i: q(i) - V(.08, 0, 0), lambda i: q(i) + V(.08, 0, 0), .016); [g.move(0, .115, .115, RUBBER, lambda i, s=s: q(i) + V(s * .07, 0, 0), lambda i, s=s: q(i) + V(s * .14, 0, 0)) for s in (-1, 1)]
ex('Dumbbell Donkey Kick', 'g h.6', [dict(hfL=90, kbL=104), dict(hfL=0, kbL=104, apL=0)], 2.8, None, QUAD, gear=behind_knee, wrong=KNEELW, **FOURS)
ex('Quadruped Straight-Leg Raise', 'g h.7 lb.3', [dict(hfL=22, kbL=6, apL=10), dict(hfL=-14, kbL=4, apL=10)], 2.8, None, QUAD, gear=FM, wrong=KNEELW, **FOURS)
ex('Band Fire Hydrant', 'ab g.9', [dict(haR=1), dict(haR=44, pturn=4)], 2.8, None, QUAD, gear=knee_mini, wrong=[MK('turn', 'Hips turn open', 'hips', 'front', add(1, 0, pturn=22)), half('Knee stays too low', 'hips', .45, 'home'), TEMPO], **{**FOURS, 'at': 'kneeL', 'camera': (.75, .3, .9)})
ex('Donkey Kick to Fire Hydrant', 'g ab.9 h.5', [dict(hfL=88), dict(hfL=2, apL=0), dict(hfL=88), dict(haL=66, pturn=-6)], 4.8, [0, .24, .5, .74], QUAD, gear=FM, flow=True, wrong=KNEELW, **{**FOURS, 'camera': (-.75, .2, .75)})
ROLLB = MK('roll', 'Hips roll back', 'hips', 'front', add(1, 0, pturn=-16, twist=8))
ex('Clamshell', 'ab g.9', [dict(knR=(-.05, 0, 1)), dict(knR=(.95, 0, .42))], 3.0, None, {**SIDELIE, 'floor': .019, 'ftL': (.135, -.59, .02), 'ftR': (-.035, -.59, .02), 'kn': (0, 0, 1), 'fp': 40}, **{**SIDE, 'gear': sidemat}, leg='ikp', wrong=[ROLLB, half('Knee barely opens', 'knees', .45, 'home'), TEMPO])
ex('Side-Lying Hip Adduction', 'ad g.3', [dict(haL=5), dict(haL=-20)], 3.0, None, {**SIDELIE, 'floor': .019, 'hfL': 0, 'kbL': 4, 'hfR': 62, 'kbR': 88, 'haR': -28}, **{**SIDE, 'gear': sidemat}, leg='fk', wrong=[ROLLB, half('Leg barely lifts', 'hips', .45, 'home'), TEMPO])
def side_band(g): sidemat(g); loop(g, 'shin', .30, .07, .04)
ex('Band Side-Lying Leg Raise', 'ab g.8', [dict(haR=-10), dict(haR=32)], 3.0, None, {**SIDELIE, 'floor': .019, 'hf': 0, 'kb': 4, 'haL': 5}, **{**SIDE, 'gear': side_band}, leg='fk', wrong=[ROLLB, half('Leg barely lifts', 'hips', .45, 'home'), TEMPO])
def chair_band(g): seat_(g, False); loop(g, 'thigh', .75)
ex('Seated Band Hip Abduction', 'ab g.8', [dict(kn=(.02, .3, 1), fw=.075), dict(kn=(.85, .3, 1), fw=.075)], 2.8, None, {**SITTING, **HIPS, 'fo': 4}, root='fix', af='c', gear=chair_band, camera=(.7, .3, 1), wrong=[slouch(24), half('Knees barely open', 'knees', .45, 'front'), TEMPO])
ex('Leaning Machine Hip Abduction', 'g ab.95', [dict(ha=4), dict(ha=34)], 3.0, None, {**ST, 'lean': 34, 'h': (.13, .50, .60), 'u': (.16, -.62, .78), 'el': (.6, -.4, -.8), 'eb': 40, 'hip': (0, .58, -.18)}, gear=thigh_pads(1, leaning=True), wrong=[slouch(28), half('Knees barely open', 'knees', .45, 'front'), TEMPO], **SK)
def knee_ball(g): g.mat(-1.45, .15); g.move(2, .21, .21, BLUE, lambda i: (g.at('kneeL', i) + g.at('kneeR', i)) / 2 - V(0, .12, .02), lambda i: (g.at('kneeL', i) + g.at('kneeR', i)) / 2 + V(0, .09, -.02))
ex('Lying Ball Squeeze', 'ad co.3', [dict(kn=(.16, 1, 0)), dict(kn=(.07, 1, 0))], 3.6, (.10, .30, .66, .90), {**BRIDGE, **up_(0)}, gear=knee_ball, wrong=[MK('hips', 'Hips lift', 'hips', 'side', add(1, 0, lean=-14)), TEMPO], **ONBACK)
