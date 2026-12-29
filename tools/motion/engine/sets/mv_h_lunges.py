"""More lunges, split squats and step-ups. Written for Movepedia."""
import lib
from lib import *
from extra import *
from mistakes import M as MK, TEMPO, add, each, half, heels, knees, num, slouch, swing, tip, back as rounds
from sets.a_squat import RACK, SHOULDERS, smith
from sets.b_lunge import BB, BACK, BULG, DB, DEF, GOB, M, ON, ONE_, S0, SPLIT as STANCE, STEP, WOODC, back, bulg, curtsy, cos, deficit, fwd, lateral, lunge, rear, split, step, stepup, walking
from sets.i_raise import landmine
from sets.mv_g_squats import ENDH, low_pulley

KBS = dict(prop='kettlebell', held='LR'); KBR = dict(prop='kettlebell-rack', held='LR', af='c'); DBF = dict(prop='dumbbell', held='LR', af='c'); BF = dict(prop='bar', arm='bar', barf='front'); FBAR = front_bar(); ZER = dict(u=(-.02, -1, .50), el=(.2, -1, .2), ebL=112, ebR=124, tw=40); ZBAR = dict(prop='bar', held=None, af='c', bar=(0, -.19, -.16))
HUGS, BAG = hugged(.23, .12); HUG = dict(el=(1, -.45, .1))
OVER = dict(u=(.10, 1, .02), el=(1, 0, .2), eb=5, tw=120)
CAVE = lambda k='R', a=.5: knees(a, k); TILT = tip(22, 'Torso tips over the front leg'); CO = ' co.4'
# --- step-ups
stepup('Barbell Step-Up', M, BACK, h=.36, **BB); stepup('Goblet Step-Up', M + ' co.3', GOBLET, **GOB); stepup('Kettlebell Step-Up', M + ' fa.3', HANG, **KBS); stepup('Dumbbell Step-Up with Knee Drive', M + ' hf.5 fa.3', HANG, knee=True, **DB)
def side_step(name, m, arms, h=.36, **kw):
    S = h / 1.82; F = dict(fwR=.31, fyR=h); a = dict(drop=.004, lean=2); b = dict(drop=.014, lean=14, hip=(.05, 0, 0), **F); c = dict(drop=.10 - S * .35, lean=24, hip=(.33, 0, 0), fpL=26, **F); mid = dict(drop=.035 - S * .7, lean=14, hip=(.55, 0, 0), fyL=h + .07, fwL=-.05, fpL=18, **F); top = dict(drop=.006 - S, lean=2, hip=(.473, 0, 0), fyL=h, fwL=-.21, **F)
    ex(name, m, [a, b, c, mid, top], 5.6, [(0, 0), (.03, 0), (.18, 1), (.23, 1), (.33, 2), (.42, 3), (.52, 4), (.60, 4), (.70, 3), (.79, 2), (.86, 1), (.97, 0), (1, 0)], {**ON, 'fw': .05, **arms}, root='high', lift=.05, box=True, gear=lambda g: g.box([.26 * g.b.h, h * g.S / 2, .05], [.44, h * g.S, .56], WOODC, .015), camera=(.45, .22, 1), wrong=[CAVE(), TILT, MK('push', 'Pushing off the lower foot', 'feet', 'front', each(lambda k, x: k.update(fpL=num(k['fpL']) * 2.2)))], **kw)
side_step('Lateral Step-Up', 'q g.9 ab.6 ad.3', LOOSE); side_step('Dumbbell Lateral Step-Up', 'q g.9 ab.6 fa.3', HANG, **DB)
H = .20
def tap(name, keys, m, gear): ex(name, m, keys, 4.0, LOWER, {**ONE_, 'fyR': H, **HIPS}, legL='fk', lf='w', root='balx', gear=gear, camera=(.6, .2, 1), wrong=[CAVE('R', .45), MK('hip', 'Hip drops on the free side', 'hips', 'front', add(1, 0, pside=11)), tip(20)])
tap('Lateral Step-Down', [dict(drop=.006 - H / 1.82, lean=2, hf=6, kb=8, ha=12), dict(drop=.137 - H / 1.82, lean=20, hf=20, kb=6, ha=14)], 'q g.8 ab.7 ca.3', lambda g: g.box([.072 + .05, H * g.S / 2, .0], [.24, H * g.S, .42], WOODC))
# --- split squats: the feet stay where they are
split('Bodyweight Split Squat', M, HIPS); split('Dumbbell Split Squat', M + ' fa.3', HANG, **DB); split('Kettlebell Front-Rack Split Squat', M + CO, RACK, **KBR); split('Barbell Front-Rack Split Squat', M + CO, FBAR, **BF); split('Zercher Split Squat', M + ' co.5 bi.3', ZER, **ZBAR)
split('Suitcase Split Squat', M + ' ob.5 co.4', {**HANG, **{k + 'R': v for k, v in HIPS.items()}}, prop='dumbbell', held='L')
split('Smith Machine Lunge', M, {**BACK, 'pin': (0, 0, .02)}, zpin='hands', gear=smith, **BB)
split('Band Split Squat', M, SHOULDERS, af='c', rig='grip', gear=lambda g: [g.wrap(lambda i, s=s: g.sole('R', i, .004, .01) + V(s * .05, 0, 0), lambda i, k=k: g.grip(k, i), V(s, 0, 0), .022) for s, k in SIDES])
split('Cable Split Squat', M + ' ub.3', dict(h=(-.115, -.22, .20), th=(.2, .9, .3), el=(.7, -1, -.2)), arm='ik', af='c', rig='grip', gear=low_pulley)
FR = .14
split('Barbell Front-Foot-Elevated Split Squat', M, BACK, base={**STANCE, 'fyR': FR}, top=.005, deep=.215, gear=lambda g: g.box([.066 * g.b.h, FR * g.S / 2, g.at('ankleR')[2] + .07], [.34, FR * g.S, .42], WOODC), **BB)
bulg('Kettlebell Bulgarian Split Squat', M + ' fa.3', HANG, **KBS); bulg('Front-Rack Bulgarian Split Squat', M + CO, FBAR, **BF)
ex('Bulgarian Split Squat Hold', M, [dict(bend=0), dict(bend=2, drop=.212)], 4.0, HOLD, {**ON, 'fw': .066, **BULG, **HIPS, 'drop': .208, 'lean': 12}, root='high', gear=rear, wrong=[CAVE(), TILT, MK('high', 'Hips too high', 'hips', 'side', each(lambda k, x: k.update(drop=num(k['drop']) * .5)))])
def deep_foot(g): rear(g); g.box([.066 * g.b.h, .04, g.at('ankleR')[2] + .07], [.30, .08, .40], RUBBER)
bulg('Deficit Bulgarian Split Squat', M + ' fa.3', {**HANG, 'fyR': .08}, gear=deep_foot, **DB)
# --- lunges: one step and back
RACKK = {**RACK}
lunge('Dumbbell Front-Rack Lunge', M + CO, {}, fwd(), SHOULDERS, **DBF); lunge('Dumbbell Overhead Lunge', M + ' sd.7 co.6 tr.4', {}, fwd(lean=4), OVER, prop='dumbbell', held='LR', rig='overhead'); lib.ALL[-1]['wrong'] = [CAVE(), TILT, MK('bent', 'Elbows bend', 'elbows', 'home', add(1, 1, eb=36))]
lunge('Kettlebell Front-Rack Reverse Lunge', M + CO, {}, back(), RACKK, **KBR); lunge('Barbell Front-Rack Reverse Lunge', M + CO, {}, back(lean=5), FBAR, **BF); lunge('Zercher Reverse Lunge', M + ' co.5 bi.3', {}, back(), ZER, **ZBAR); lunge('Kettlebell Goblet Reverse Lunge', M + ' co.3', {}, back(), GOBLET, **{**GOB, 'prop': 'goblet-kettlebell'})
lunge('Dumbbell Suitcase Reverse Lunge', M + ' ob.5 co.4', {}, back(), {**HANG, **{k + 'R': v for k, v in HIPS.items()}}, alternate=False, prop='dumbbell', held='L')
lunge('Barbell Curtsy Lunge', 'g q.85 ab.7 ad.5', {}, curtsy(), BACK, **BB); lunge('Dumbbell Curtsy Lunge', 'g q.85 ab.7 ad.5', {}, curtsy(), HANG, **DB)
dk = lambda arms: ({'fy': DEF, 'drop': .004 - DEF / 1.82}, back(deep=.215 - .5 * DEF / 1.82, fyR=DEF, fyL=0), arms)
for n, arms, o, m in (('Barbell Deficit Reverse Lunge', BACK, BB, ''), ('Dumbbell Deficit Reverse Lunge', HANG, DB, ' fa.3')): a, b, c = dk(arms); lunge(n, M + m, a, b, c, alternate=False, gear=deficit, **o)
def on_disc(k): return lambda g: g.move(0, .22, .22, DARK, lambda i: g.sole(k, i, -.004, .07) * V(1, 0, 1), lambda i: g.sole(k, i, -.004, .07) * V(1, 0, 1) + V(0, .013, 0))
lunge('Slider Reverse Lunge', M + ' co.3', {'fyL': .012}, back(fyL=.012), CHEST, alternate=False, gear=on_disc('L'), lift=0)
KNEEUP = dict(drop=.006, lean=0, hip=(.02, 0, 0), fzL=.20, fyL=.46, fpL=10, knL=(.05, .8, 1))
def drive(name, m, arms, **kw): ex(name, m, [{**KNEEUP}, {'drop': .010, 'lean': 4, 'fzL': -.02, 'fyL': .12, 'fpL': 14, 'hip': (.01, 0, -.02)}, back()], 3.8, [(0, 0), (.06, 0), (.24, 1), (.48, 2), (.54, 2), (.74, 1), (.94, 0), (1, 0)], {**ON, **arms}, root='high', stepping=False, wrong=[CAVE(), TILT, slouch(20)], **kw)
drive('Reverse Lunge with Knee Drive', M + ' hf.6', CHEST); drive('Dumbbell Reverse Lunge with Knee Drive', M + ' hf.6 fa.3', HANG, **DB)
MED = dict(prop='medball', arm='ik', af='c'); FAR = dict(h=(-.115, -.16, .34), th=(.2, 1, 0), el=(.8, -1, 0))
def two_part(name, m, a, b, c, base, sec=6.6, **kw): ex(name, m, [{**S0, **a}, b, c, mirror(b), mirror(c)], sec, [(0, 0), (.02, 0), (.18, 1), (.20, 1), (.29, 2), (.33, 2), (.48, 0), (.52, 0), (.68, 3), (.70, 3), (.79, 4), (.83, 4), (.98, 0), (1, 0)], {**ON, **base}, **{**STEP, **kw})
two_part('Reverse Lunge with Twist', M + ' ob.7 co.5', {}, back(), {**back(), 'twist': 38}, FAR, wrong=[CAVE('R'), TILT, MK('arms', 'Only the arms turn', 'torso', 'home', each(lambda k, x: k.update(twist=.15 * num(k['twist']))))], **MED)
two_part('Reverse Lunge with Overhead Reach', M + ' hf.5 sd.3', LOOSE, back(**LOOSE), {**back(lean=0, bend=-4), 'u': (.10, 1, .02), 'el': (1, 0, -.3), 'eb': 6, 'tw': 90}, {}, wrong=[CAVE('R'), TILT, MK('arch', 'Lower back arches', 'back', 'side', add(1, 0, bend=-18, lean=4))])
CURLED = dict(u=(.36, -1, .10), el=(.2, 0, -1), eb=128, tw=62); HANGF = dict(u=(.36, -1, .06), el=(.2, 0, -1), eb=8, tw=88)
two_part('Lunge with Biceps Curl', M + ' bi.8 fa.3', HANGF, fwd(**HANGF), fwd(**CURLED), {}, prop='dumbbell', held='LR', wrong=[CAVE('R'), TILT, swing()])
UPP = dict(drop=.004, lean=-1, u=(.10, 1, .04), el=(1, 0, .3), eb=6, tw=110)
ex('Dumbbell Lunge to Press', M + ' fd.8 sd.5 tr.6 co.4', [{**S0, **SHOULDERS}, fwd(**SHOULDERS), {**S0, **UPP}, mirror(fwd(**SHOULDERS))], 7.4, [(0, 0), (.02, 0), (.14, 1), (.17, 1), (.30, 0), (.39, 2), (.42, 2), (.50, 0), (.52, 0), (.64, 3), (.67, 3), (.80, 0), (.89, 2), (.92, 2), (1, 0)], ON, prop='dumbbell', held='LR', rig='overhead', af='c', wrong=[CAVE('R'), TILT, MK('arch', 'Lower back arches', 'back', 'side', add(1, 0, bend=-16, lean=2))], **STEP)
lunge('Landmine Reverse Lunge', M + ' co.4', dict(lean=6), back(lean=14), ENDH, arm='ik', af='c', rig='grip', gear=landmine(z=2.0), wrong=[CAVE(), TILT, slouch(22)])
# clock lunge: in front, to the side, behind
CLOCK = [S0, fwd('R'), mirror(lateral()), back('R')]
ex('Clock Lunge', M + ' ab.4', [CLOCK[0], CLOCK[1], {**CLOCK[2], 'fzR': 0}, CLOCK[3]], 8.4, [(0, 0), (.02, 0), (.13, 1), (.17, 1), (.31, 0), (.35, 0), (.46, 2), (.50, 2), (.64, 0), (.68, 0), (.79, 3), (.83, 3), (.98, 0), (1, 0)], {**ON, **CHEST}, wrong=[CAVE('L'), TILT, MK('half', 'Lunge is too shallow', 'hips', 'side', each(lambda k, x: k.update(drop=num(k['drop']) * .5)))], **STEP)
# --- to the side
LM = 'ad g.9 q.9 h.35'
lunge('Barbell Lateral Lunge', LM + ' co.4', {}, lateral(), BACK, root='bal', **BB); FAR_BELL = {**GOBLET, 'h': (-.130, -.13, .225), 'th': (.1, 1, -.05)}; lunge('Kettlebell Lateral Lunge', LM, FAR_BELL, lateral(arms=FAR_BELL), {}, root='bal', **{**GOB, 'prop': 'goblet-kettlebell'}); lunge('Dumbbell Suitcase Lateral Lunge', LM + ' fa.3', {}, {**lateral(), 'u': (.02, -1, .12), 'eb': 8}, HANG, root='bal', **DB)
SLD = dict(fyR=.012)
lunge('Slider Lateral Lunge', LM, {**CHEST, **SLD}, {**mirror({**lateral(), 'fyL': .012}), 'fyR': .012, 'hip': (.02, 0, 0), 'fwR': .415, 'fwL': .06, 'foR': 6, 'foL': 12, 'knL': (.2, 0, 1), 'knR': (.1, 0, 1), **FRONT}, {}, alternate=False, root='bal', stand='L', lift=0, gear=on_disc('R'), camera=(.5, .2, 1), wrong=[CAVE('L'), tip(20), heels(18)])
SIDE_UP = dict(drop=.008, lean=6, side=8, hip=(.09, 0, 0), fwL=.375, fyL=.34, foL=4, knL=(.1, 0, 1))
ex('Curtsy Lunge to Side Kick', 'g ab.9 q.85 ad.5', [SIDE_UP, {'drop': .02, 'lean': 8, 'fwL': .10, 'fyL': .16, 'fzL': -.12, 'fpL': 20, 'hip': (.08, 0, -.03)}, curtsy()], 4.2, [(0, 0), (.06, 0), (.24, 1), (.48, 2), (.54, 2), (.74, 1), (.94, 0), (1, 0)], {**ON, **CHEST}, id='curtsy-lunge-to-lateral-raise', root='high', camera=(.7, .22, 1), wrong=[CAVE('R', .4), tip(20), TEMPO])
# --- walking
walking('Barbell Overhead Walking Lunge', M + ' sd.7 co.6 tr.4', dict(bar=(.62, .0), gw=.24, th=(-1, 0, 0), el=(1, -.3, .2)), prop='bar-light', arm='bar', barf='sh', rig='overhead'); walking('Goblet Walking Lunge', M + ' co.3', GOBLET, **GOB); walking('Barbell Front-Rack Walking Lunge', M + CO, FBAR, **BF); walking('Sandbag Walking Lunge', M + ' co.6 bi.4 ub.4', HUG, gear=BAG, **HUGS)
# --- over the box and down on the other side
def over(name, m, arms, h=.40, **kw):
    S = h / 1.82; W = .18; F = dict(fzR=.36, fyR=h); a = dict(drop=.004, lean=2, hip=(0, 0, 0)); b = dict(drop=.012, lean=20, hip=(0, 0, .03), **F); c = dict(drop=.10 - S * .35, lean=26, hip=(0, 0, .20), fpL=34, fzL=-.06, **F); mid = dict(drop=.04 - S * .7, lean=16, hip=(0, 0, .32), fzL=-.03, fyL=h + .09, fpL=30, **F); top = dict(drop=.006 - S, lean=2, hip=(0, 0, .36), fzL=.36, fyL=h, **F)
    low_ = dict(drop=.09 - S * .5, lean=12, hip=(0, 0, .52), fzR=.36, fyR=h, fpR=34, fzL=.72, fyL=.02, fpL=14); down = dict(drop=.004, lean=2, hip=(0, 0, .72), fzR=.72, fzL=.72, fyR=0, fyL=0); pass_ = dict(drop=.020, lean=8, hip=(0, 0, .68), fzR=.50, fyR=h + .06, fpR=26, fzL=.72, fyL=0)
    ex(name, m, [a, b, c, mid, top, low_, pass_, down], 9.0, [(0, 0), (.02, 0), (.09, 1), (.11, 1), (.17, 2), (.21, 3), (.26, 4), (.29, 4), (.37, 5), (.42, 6), (.47, 7), (.51, 7), (.555, 6), (.605, 5), (.69, 4), (.72, 4), (.77, 3), (.81, 2), (.87, 1), (.89, 1), (.97, 0), (1, 0)], {**ON, **arms}, root='high', lift=.0, box=True, gear=step(h), wrong=[CAVE(), TILT, TEMPO], **kw)
over('Box Step-Over', 'q g.9 h.45 ca.4 fa.3', HANG, **DB)
