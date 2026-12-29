"""More presses, push-ups, dips and flies, by the names that people look for. Written for Movepedia."""
from lib import *
from flow import ONTO_FRONT
from extra import *
import numpy as np
from mistakes import M as MK, TEMPO, add, each, half, num
from sets.a_squat import UP_, bands
from sets.f_bench import on_floor, FM
from sets.g_push import pushup, gripped, plank, feet_bench, arch
from sets.h_press import behind, IN, SIT, seat_back
from sets.l_pulls import pullup, rack as low_rack
from sets.m_core import matf
from sets.mv_a_yoga import SIDECAM
from sets.mv_c_office import WALL as AT_WALL
from sets.mv_f_wanted import HP, TAPS, UPH, MATP, WO, BU, BK, TWISTP, standing
from sets.mv_d_gymnastics import LS
from sets.n_power import seq
FS = dict(leg='fk', lf='w'); FREE = {'uR': (.55, -1, .25), 'elR': (1, 0, -.4), 'ebR': 100, 'twR': 100}
def one(k, s='L'): return {n + s: v for n, v in k.items()}
# --- barbell
BB = 'Barbell Bench Press'
def loose_chains(g, x=.80, long=.075):
    """A chain of open links hangs from each end of the bar; what does not fit under it lies folded on the floor."""
    total = max(b[1] for b in g.bars) + .30
    for s in (-1, 1):
        def at(i, d, s=s):
            top, z = g.bars[i][1], g.bars[i][2]; hang = top - .016
            if d <= hang: return V(s * x, top - d, z)
            r = d - hang; k = r / .15; f = k % 2
            return V(s * (x + .05 * k), .016 + .006 * int(k), z + .15 * (f if f < 1 else 2 - f))
        for j in range(int(total / long)):
            def ends(i, j=j, at=at):
                a, b = at(i, j * long), at(i, (j + 1) * long); u = b - a; u = u / max(np.linalg.norm(u), 1e-6); b = b + u * .012; a = a - u * .012
                w = np.cross(u, V(0, 0, 1) if abs(u[2]) < .9 else V(1, 0, 0)) if abs(u[1]) > .5 else np.cross(u, V(0, 1, 0))
                w = w / max(np.linalg.norm(w), 1e-6)
                if j % 2: w = np.cross(u, w)
                return a, b, w * .022
            for side in (-1, 1):
                g.rod(lambda i, e=ends, q=side: e(i)[0] + q * e(i)[2], lambda i, e=ends, q=side: e(i)[1] + q * e(i)[2], .007, IRON)
                g.rod(lambda i, e=ends, q=side: e(i)[(1 - q) // 2] - e(i)[2], lambda i, e=ends, q=side: e(i)[(1 - q) // 2] + e(i)[2], .007, IRON)
def boards(g): b = min(g.bars, key=lambda v: v[1]); g.box([0, b[1] - .0135 - .038, b[2] + .03], [.145, .076, .36], WOOD, .006)
vary(BB, 'Paused Bench Press', times=(.05, .36, .62, .94), seconds=5.0)
vary(BB, 'Spoto Press', low=dict(bar=(-.150, -.035)), times=(.05, .44, .57, .93), seconds=4.6)
vary(BB, 'Barbell Board Press', 'tr ch.8 fd.6', low=dict(bar=(-.150, -.078)), also=boards)
def seen_pins(g):
    """pins(g), and over them a dark bar that reaches past the uprights: in the grey of the rack they cannot be told from its frame."""
    pins(g); z = float(np.mean([b[2] for b in g.bars])); y = min(b[1] for b in g.bars) - .040
    for s in (-1, 1): g.beam([s * .56, y, z - .70], [s * .56, y, z + .48], .058, color=0x2F343B)
vary(BB, 'Bench Pin Press', 'tr ch.9 fd.7', keys=[dict(bar=(-.150, -.075), el=(.85, -.55, -.5)), dict(bar=(-.03, .62), el=(1, -.6, -.2))], times=(.10, .46, .52, .92), seconds=4.2, gear=lambda g: (g.bench(False), seen_pins(g)), wrong=[MK('flare', 'Elbows flare out', 'elbows', 'home', add(0, 1, el=(.5, .6, .2))), TEMPO])
vary(BB, 'Feet-Up Bench Press', 'ch fd.6 tr.6 co.4', base=dict(hf=172, kb=98, ha=3, ap=14), **FS)
vary(BB, 'Larsen Press', 'ch fd.7 tr.7 co.4', base=dict(hf=91, kb=3, ha=5, ap=12), **FS)
vary(BB, 'Bench Press with Chains', also=loose_chains, prop='bar'); vary(BB, 'Bench Press with Bands', also=bands, prop='bar')
vary(BB, 'Reverse Band Bench Press', gear=lambda g: (g.bench(False), hung(g)))
vary('Barbell Floor Press', 'Close-Grip Floor Press', 'tr ch.7 fd.5', base=dict(gw=.115), low=dict(bar=(-.16, .23), el=(.35, -1, -.35)))
IB = 'Barbell Incline Bench Press'
vary(IB, 'Close-Grip Incline Bench Press', 'tr ch.7 fd.8', base=dict(gw=.115), low=dict(bar=(-.14, -.004), el=(.45, -1, -.4)))
vary(IB, 'Reverse-Grip Incline Bench Press', 'ch.9 fd.8 tr.7 bi.3', base=dict(gw=.150, th=(1, 0, 0)), low=dict(bar=(-.16, -.004), el=(.08, -1, -.25)))
# --- dumbbells and kettlebells
DB = 'Dumbbell Bench Press'; T_, L_ = dict(h=(.02, -.02, .64), el=(1, -.6, -.2)), dict(h=(.235, -.12, .11), el=(.8, -.6, -.6)); LF = dict(h=(.21, -.12, .240), el=(.75, -.65, -.3)); LK = dict(h=(.20, -.12, .240), el=(.75, -.65, -.3))
def turns(low, top=T_): return alt(top, {**one(low, 'L'), **one(top, 'R')})
vary(DB, 'Alternating Dumbbell Bench Press', 'ch fd.6 tr.6 co.4', keys=turns(L_), times=ALT, seconds=5.6)
vary('Kettlebell Floor Press', 'Alternating Kettlebell Floor Press', 'tr ch.9 fd.5 co.4', keys=turns(LK), times=ALT, seconds=5.6)
SA = 'Dumbbell Single Arm Chest Press'
vary(SA, 'Single-Arm Dumbbell Floor Press', 'tr ch.9 fd.5 co.4', base={**on_floor(), **FREE, 'uR': (.55, -1, -.07), 'elR': (.3, 0, -1), 'ebR': 8, 'twR': 0}, low=one(LF), gear=FM)
vary(SA, 'Single-Arm Kettlebell Floor Press', 'tr ch.9 fd.5 co.4', base={**on_floor(), **FREE, 'uR': (.6, -1, -.10), 'elR': (.3, 0, -1), 'ebR': 8, 'twR': 0, 'th': (-.8, .6, 0)}, low=one(LK), gear=FM, prop='kettlebell-rack', held='L', af='c')
BALL = dict(hip=(0, .610, -.36), lean=-89, fw=.13, fo=12, fz=.10, kn=(.2, 1, .5), nod=6)
vary(DB, 'Stability Ball Dumbbell Bench Press', 'ch fd.6 tr.6 co.5 g.4', base=BALL, gear=under)
vary('Dumbbell Chest Fly', 'Stability Ball Dumbbell Fly', 'ch fd.5 co.5 g.4', base=BALL, gear=under)
FLY1 = [one(dict(u=(.05, -.04, 1), el=(1, -.15, 0), eb=16, tw=4)), one(dict(u=(1, -.14, -.04), el=(0, -.25, -1), eb=32, tw=4))]
vary('Dumbbell Chest Fly', 'Single-Arm Dumbbell Fly', 'ch fd.5 bi.25 co.5 ob.4', keys=FLY1, base=FREE, held='L')
vary('Cable Bench Chest Fly', 'Incline Cable Fly', 'ch.9 fd.7 bi.25', base=lying(30))
ROUNDW = [dict(u=(.24, -1, .04)), dict(u=(1, -.04, -.03)), dict(u=(-.02, 1, -.02)), dict(u=(1, .04, -.03))]
ex('Dumbbell Around the World', 'ch fd.7 sd.4 la.4', ROUNDW, 5.0, [0, .25, .5, .75], {**lying(0), 'el': (0, 0, -1), 'eb': 16, 'tw': 4}, prop='dumbbell', held='LR', gear=lambda g: g.bench(False), flow=True, wrong=[MK('bent', 'Elbows bend too much', 'elbows', 'high', add(1, 1, eb=44)), MK('far', 'Arms go too low', 'shoulders', 'home', add(1, .3, u=(0, 0, -.28))), TEMPO], **LIE())
# --- cables and bands, standing or on a seat
CP = 'Cable Standing Single Arm Chest Press'
vary('Cable Chest Press', 'Cable Split-Stance Press', 'ch fd.7 tr.6 co.6 ob.4', base=dict(fw=.062, fzR=.30, fzL=-.34, fpL=34, drop=.062, lean=9))
def band_behind(y=1.32, dx=.0, sides='LR', far=1.05):
    """A band tied to a post behind the back."""
    def g_(g):
        z = g.at('hips')[2] - far; g.beam([0, 0, z], [0, y * g.S + .25, z], .07); g.box([0, .02, z], [.5, .04, .4]); p = V(0, y * g.S, z + .04)
        for k in sides: g.wrap(p, lambda i, k=k: g.grip(k, i), V(-1 if k == 'L' else 1, 0, 0), .026); g.handle(k)
    return g_
vary('Cable Chest Press', 'Band Chest Press', base=dict(fw=.062, fzR=.22, fzL=-.24, fpL=26, drop=.030, lean=10), gear=band_behind(1.30))
vary('Cable Pec Fly', 'Band Chest Fly', keys=[dict(u=(1, -.02, -.04), el=(.0, -.8, -.9), eb=26, tw=20), dict(u=(.03, -.06, 1), el=(1, -.3, -.3), eb=14, tw=20)], gear=band_behind(1.34))
def cable_seat(g): seat_back(g); behind(1.30, .60)(g)      # wide and high enough for the cables to run beside the arms
ex('Seated Cable Chest Press', 'ch fd.6 tr.6', [dict(h=(.17, -.14, .12)), dict(h=(.0, -.10, .60))], 3.4, REP, {**SIT, 'th': IN, 'el': (.9, -.6, -.3)}, root='fix', arm='ik', rig='grip', gear=cable_seat, camera=(.9, .24, .9), wrong=faults('Machine Chest Press'))
# --- push-ups
PU = 'ch tr.8 fd.7 co.4'; PUF = faults('Push Up'); KM = lambda g: g.mat(-1.5, .2); DIA = dict(wide=.085, el=(.75, .1, -.8), hand=dict(hy=38), fz=.02)
def z0(arm=.512, hy=0, fy=0, knees=False): a, back, L = plank(hy, fy, arm, knees); return -back - L
def up(name, m=PU, more={}, **kw): pushup(name, m, **{'wrong': PUF, **kw}); ALL[-1]['spec']['modes'].update(more)
up('Decline Diamond Push-Up', 'tr ch.8 fd.8 co.5', low=.22, fy=.42, arm=.508, gear=feet_bench(.42), **DIA)
up('Knee Diamond Push-Up', 'tr ch.8 fd.6 co.3', low=.30, arm=.54, knees=True, gear=KM, **DIA)
up('Wide Knee Push-Up', 'ch fd.7 tr.5 co.3', wide=.385, el=(.9, .1, -.4), low=.26, arm=.509, knees=True, gear=KM)
up('Single-Leg Push-Up', 'ch tr.8 fd.7 co.6 g.4', base=dict(hfR=-25, apR=44), more=dict(at='tipL', axes=(0, 1, 1)))
up('Tempo Push-Up', sec=6.0, times=(.04, .54, .60, .92))
def flat_at(arm, share=.3, **m): a, _, _ = plank(0, 0, arm, share=share); return dict(lean=90 - a, ap=a - 24, **m)
vary('Push Up', 'Push-Up Hold', 'ch tr.9 fd.8 co.6', keys=[flat_at(.27), flat_at(.265, bend=1)], times=HOLD, seconds=4.0, wrong=PUF[:2])
up('Chaturanga', 'tr ch.8 fd.7 co.7', wide=.20, el=(.10, .10, -1), low=.25, sec=5.4, times=(.06, .40, .66, .94), lowk=dict(pin=(0, 0, z0() + .11)))
RAISED = lambda k: [k[0], k[1], {**k[1], 'h': (.27, .040, .01), 'sh': (0, .0, -.03)}]
up('Hand-Release Push-Up', 'ch tr.8 fd.7 ub.5 co.4', low=.128, sec=4.2, keys=RAISED, times=[(0, 0), (.05, 0), (.34, 1), (.40, 1), (.49, 2), (.55, 2), (.63, 1), (.67, 1), (.93, 0), (1, 0)])
up('Pseudo Planche Push-Up', 'fd ch.9 tr.8 co.7 bi.4', wide=.21, el=(.25, .15, -1), arm=.45, low=.18, hand=dict(hy=-58), base=dict(pin=(0, 0, z0(.45) + .37)))
up('Staggered Push-Up', PU + ' ob.3', base=dict(hL=(.26, 0, .11), hR=(.25, 0, -.17), elR=(.5, .1, -1)))
up('Push-Up Jack', 'ch tr.8 fd.7 ab.5 co.6', lowk=dict(ha=19), sec=2.2)
def two_blocks(h, x): return lambda g: [g.box([s * x * g.S, h * g.S / 2, .03], [.20, h * g.S, .30], WOOD, .012) for s in (-1, 1)]
up('Deficit Push-Up', hy=.10, low=.115, gear=two_blocks(.10, .27))
def medball(g): g.fix(2, .30 * g.S, .30 * g.S, 0x4A5560, V(0, 0, 0), V(0, .30 * g.S, 0))
def swiss_front(g): g.fix(2, .60 * g.S, .60 * g.S, BLUE, V(0, 0, .02), V(0, .60 * g.S, .02))
up('Medicine Ball Push-Up', 'tr ch.9 fd.7 co.7', wide=.078, hy=.285, el=(.5, .1, -.9), hand=dict(hy=24), low=.20, arm=.534, gear=medball)
up('Stability Ball Push-Up', 'ch tr.9 fd.7 co.8', wide=.130, hy=.578, el=(.55, .1, -.9), low=.21, arm=.541, gear=swiss_front)
def strap_back(g):
    """A band from hand to hand across the upper back."""
    b = lambda s, k: (lambda i: g.at('shoulder' + k, i) + g.M[i][1][:, :3] @ (V(-s * .03, .0, -.088) * g.S))
    for s, k in SIDES: g.wrap(b(s, k), lambda i, k=k: g.grip(k, i) + V(0, -.02, 0), V(s, 0, 0), .035)
    g.stretch(b(-1, 'L'), b(1, 'R'), .035)
def plate_on_back(g):
    """on_back(), lying closer: with straight arms the back falls away towards the hips, and the plate tips with it."""
    def at(i):
        C = g.M[i][1][:, :3]; back = float(np.clip(np.mean([-(C.T @ (g.at('elbow' + k, i) - g.at('shoulder' + k, i)))[2] for k in 'LR']) / (.28 * g.S), 0, 1))
        top = float(np.clip(np.mean([(C.T @ (g.at('elbow' + k, i) - g.at('shoulder' + k, i)))[2] for k in 'LR']) / (.28 * g.S), 0, 1))
        return C @ pitch(-8 * top), g.at('waist', i) + C @ ((V(0, .235, -.130) - V(0, 0, .05 * back)) * g.S)
    g.carry('gym-held-plate', at)
vary('Push Up', 'Weighted Push-Up', also=plate_on_back); vary('Push Up', 'Band Push-Up', also=strap_back)
gripped('Knuckle Push-Up', PU + ' fa.4', .25, .045, (0, 0, 1), (.7, .1, -.75), low=.22, prop=None, held=None, wrong=PUF)
gripped('Ring Push-Up', 'ch tr.8 fd.8 co.7', .25, .20, (0, 0, 1), (.55, .1, -.9), prop=None, held=None, gear=rings(2.3, .95), camera=(1, .3, .55), wrong=PUF)
# forearms on the floor, then only the hands
ex('Sphinx Push-Up', 'tr ch.5 fd.6 co.6', [dict(lean=84.0, ap=-18.0), dict(lean=80.3, ap=-14.3)], 3.2, REP, {'h': (.19, 0, 0), 'el': (.15, -.2, -1), 'pin': (0, 0, -1.645), 'kb': 3, 'ha': 2.5, 'nod': -10}, root='pin', at='tips', leg='fk', arm='flat', camera=(1, .25, .35), wrong=[*PUF[:2], MK('flare', 'Elbows flare out', 'elbows', 'high', add(1, 1, el=(1.2, .2, .8)))])
# one knee to the elbow of the same side, low
a_, b_, l_ = plank(0, 0, .512); a2, _, _ = plank(0, 0, .205, share=.3); TOPP = dict(lean=90 - a_, ap=a_ - 24); LOWP = dict(lean=90 - a2, ap=a2 - 24); PIN = (0, 0, -b_ - l_); PB_ = {'h': (.27, 0, 0), 'el': (.75, .1, -.75), 'pin': PIN, 'hf': 0, 'kb': 3, 'ha': 2.5, 'nod': -10}
a1, _, _ = plank(0, 0, .40, share=.3); MIDP = dict(lean=90 - a1, ap=a1 - 24); OUTL, INL = {**MIDP, 'hfL': 88, 'haL': 72, 'hrL': -34, 'kbL': 88, 'apL': -8, 'side': -3}, {**LOWP, 'hfL': 157, 'haL': 55, 'hrL': -70, 'kbL': 115, 'apL': 12, 'side': -7}      # the knee opens to the side before it comes forward: under the body there is no room for the foot
ex('Spiderman Push-Up', 'ch tr.8 fd.7 ob.7 hf.6 co.6', [TOPP, TOPP, OUTL, INL, INL, OUTL, TOPP, TOPP, mirror(OUTL), mirror(INL), mirror(INL), mirror(OUTL)], 5.4, [0, .03, .13, .24, .28, .38, .48, .53, .63, .74, .78, .88], PB_, flow=True, root='pin', at=standing, axes=(0, 1, 1), leg='fk', arm='flat', camera=(-1, .3, .5), wrong=PUF)
ex('Typewriter Push-Up', 'ch tr.8 fd.7 co.6', [dict(lean=90 - plank(0, 0, .45)[0], ap=plank(0, 0, .45)[0] - 24, pin=(0, 0, -plank(0, 0, .45)[1] - plank(0, 0, .45)[2])), arch(-1), arch(1)], 6.4, [(0, 0), (.03, 0), (.20, 1), (.25, 1), (.45, 2), (.52, 2), (.72, 1), (.77, 1), (.97, 0), (1, 0)], {'h': (.43, 0, 0), 'hy': -30, 'el': (.7, .3, -.7), 'kb': 3, 'ha': 5, 'nod': -10}, root='pin', at='tips', leg='fk', arm='flat', camera=(.8, .3, .8), wrong=[*PUF[:2], half('Not far enough to the side', 'torso', .5, 'high', only=('pin',))])
tap = lambda k, s: [{**UPH(k), 'twist': -2 * s}, {**TAPS(k), 'twist': -4 * s, 'pturn': -2 * s}, {**UPH(k), 'twist': -2 * s}]
ex('Push-Up with Shoulder Tap', 'ch tr.8 fd.7 co.7 ob.6', [dict(), {**LOWP}, dict(), *tap('L', 1), dict(), {**LOWP}, dict(), *tap('R', -1)], 6.0, [0, .11, .23, .29, .355, .42, .50, .61, .73, .79, .855, .92], {**HP, 'ha': 9, 'h': (-.355, .02, .085), 'hw': (.17, 0, 0), 'fl': 1, 'th': (-.2, 1, .1), 'hy': 0}, flow=True, root='pin', at='tips', leg='fk', arm='mix', palm=True, af='c', rig='palm-flat', gear=MATP, camera=(.8, .24, .6), wrong=[TWISTP, *PUF[:1], TEMPO])
# hands on a wall
WP = {'fw': .06, 'fo': 0, 'fz': -.16, 'nod': -6, 'fl': 1, 'hw': (.22, 1.30, .62), 'el': (.8, -.8, -.5)}
ex('Wall Push-Up', 'ch tr.7 fd.7 co.3', [dict(hip=(0, .940, .030), lean=11), dict(hip=(0, .895, .175), lean=23, fp=9)], 3.2, REP, WP, root='fix', arm='mix', palm=True, onto=ONTO_FRONT, rig='palm-flat', gear=AT_WALL(.62), camera=(1, .16, -.22), real=('hw',), wrong=[MK('sag', 'Hips drop', 'hips', 'side', add(1, .6, lean=-9, hip=(0, -.01, .05))), MK('flare', 'Elbows flare out', 'elbows', 'home', add(1, .2, el=(.8, .9, .6))), half('Not low enough', 'elbows', .45)])
# --- through the hands: dog, push-up, open chest
DGP = dict(root='fix', arm='flat', rig='palm-flat', camera=SIDECAM, gear=matf(-.35, 1.65)); LONG = {'h': (.19, 0, 1.352), 'el': (.7, .3, -.7), 'fw': .06, 'fo': 1, 'fz': 0, 'nod': -10}
PLK = dict(hip=(0, .405, .857), lean=78, fp=62); DWN = dict(hip=(0, .212, .879), lean=89.5, fp=68); DOGL = dict(hip=(0, .713, .531), lean=123.3, bend=-7, nod=9, fp=19.3)      # the way goes on between two of them: up to .752, .490 and 129
ex('Push-Up to Down Dog', 'ch tr.8 fd.8 la.5 h.5 co.5', [PLK, DWN, PLK, DOGL, DOGL], 5.6, [0, .22, .44, .66, .76], LONG, flow=True, wrong=[MK('sag', 'Hips drop', 'hips', 'side', each(lambda k, x: k.update(hip=num(k['hip']) + V(0, -.07, 0), bend=num(k['bend']) - 12) if num(k['hip'])[1] < .5 else None)), MK('short', 'Hips stop too low', 'hips', 'side', each(lambda k, x: k.update(hip=num(k['hip']) + V(0, -.13, .10)) if num(k['hip'])[1] > .6 else None)), TEMPO], **DGP)
SHORT_ = {**LONG, 'h': (.18, 0, 1.27), 'el': (.45, .2, -1)}; DG = dict(hip=(0, .800, .460), lean=130, bend=-8, nod=10, fp=6); DIVE = dict(hip=(0, .455, .800), lean=124, bend=-6, nod=-16, fp=42); LOWC = dict(hip=(0, .235, .870), lean=92, bend=-14, nod=-14, fp=62); OPEN = dict(hip=(0, .215, .860), lean=64, bend=-42, nod=-8, fp=64)
STIFF = [MK('back', 'Back stays straight', 'back', 'side', each(lambda k, x: k.update(bend=num(k['bend']) * .1, hip=num(k['hip']) + V(0, .10, 0)) if num(k['bend']) < -20 else None)), MK('flare', 'Elbows flare out', 'elbows', 'high', add(1, 1, el=(1., .2, .8))), TEMPO]
ex('Hindu Push-Up', 'ch fd.9 tr.8 la.5 lb.4 co.4', [DG, DG, DIVE, LOWC, OPEN, OPEN], 5.0, [0, .08, .30, .42, .58, .68], SHORT_, flow=True, wrong=STIFF, **DGP)
ex('Dive-Bomber Push-Up', 'ch fd.9 tr.9 la.5 lb.4 co.5', [DG, DIVE, LOWC, OPEN, LOWC, DIVE], 5.6, [0, .18, .30, .46, .66, .80], SHORT_, flow=True, wrong=STIFF, **DGP)
# roll down, walk out, two push-ups, walk back, roll up
def fit_(t, a, b, c, d): return c + (t - a) / (b - a) * (d - c)
way = [(t, k) for t, k in WO if t <= .46]; HL = {**way[-1][1]}; DN = {**HL, **DWN, 'el': (.15, .1, -1)}
SEQ = [(fit_(t, 0, .46, 0, .34), k) for t, k in way] + [(.41, DN), (.47, HL), (.53, DN), (.59, HL)] + [(fit_(t, 0, .46, 1, .66), k) for t, k in way[:0:-1]]
seq('Pilates Push-Up', 'ch co.9 tr.8 fd.7 h.4', SEQ, 11.0, {**BU, 'fz': 0}, **{**BK, 'fast': 90}, wrong=[MK('sag', 'Hips drop', 'hips', 'side', each(lambda k, x: k.update(hip=num(k['hip']) + V(0, -.06, 0), bend=-12) if num(k['hip'])[1] < .5 else None)), TEMPO], gear=matf(-.35, 1.65))
# --- upside down
vary('Wall Handstand Push-Up', 'Freestanding Handstand Push-Up', 'fd tr.9 tp.6 co.8 fa.5', gear=matf(-.75, .75))
ex('Elevated Pike Push-Up', 'fd sd.7 tr.8 tp.4 co.4', [dict(lean=160, hip=(0, 1.027, -.175)), dict(lean=166, hip=(0, .862, -.090), nod=-22)], 3.4, (.05, .46, .52, .93), {'h': (.23, 0, .03), 'el': (.7, .3, -.8), 'fw': .06, 'fo': 2, 'fy': .42, 'fp': 58, 'fz': -.96, 'kn': (.05, -.2, 1), 'nod': -12}, root='fix', arm='flat', camera=(1, .25, .4), gear=feet_bench(.42), wrong=faults('Pike Push-Up'))
# --- planches: the shoulders lean out until the weight is over the hands
PLN = dict(h=(.19, 0, .0), hy=-70, el=(.5, .2, -1), nod=-14, sh=(-.01, 0, .03)); BENT = MK('bent', 'Elbows bend', 'elbows', 'home', add(1, 1, hip=(0, -.08, 0))); DROPP = MK('drop', 'Hips drop', 'hips', 'side', add(1, 1, lean=-16, hip=(0, -.09, .02)))
def planche(name, m, legs, lean=86, bend=12, z=-.30, y=.490, **kw): ex(name, m, [dict(), dict(bend=bend + 2, hip=(0, y + .006, z))], 4.0, HOLD, {**PLN, 'hip': (0, y, z), 'lean': lean, 'bend': bend, **legs}, **{**LS, 'gear': matf(-1.45, .75), 'wrong': [BENT, DROPP], **kw})
planche('Tuck Planche', 'fd co.9 ch.7 tr.7 bi.5', dict(hf=50, kb=138, ha=3, ap=74), bend=22, z=-.235, y=.624)
planche('Advanced Tuck Planche', 'fd co.9 ch.7 tr.7 bi.5 g.4', dict(hf=24, kb=128, ha=3, ap=74), bend=8, z=-.200, y=.600, lean=90)
planche('Straddle Planche', 'fd co.9 ch.7 tr.8 bi.5 g.7', dict(hf=-91, kb=3, ha=38, ap=66), bend=4, z=-.090, y=.450, camera=(.8, .3, .8))
# --- dips
PB = 'Parallel Bar Dips'
vary(PB, 'Weighted Dips', also=belt_plate)
vary(PB, 'Triceps Dips', 'tr ch.6 fd.6', base=dict(h=(.255, 1.20, 0), el=(.2, .1, -1), kb=58, hf=2), all=dict(hf=2), low=dict(hip=(0, 1.020, -.115), lean=10, nod=0))
def knee_band(g):
    a, b = (g.grip(k, 0) + V(0, 0, .02) for k in 'LR'); g.belt(a, b, lambda i: (g.limb('L', .10, 0, i) + g.limb('R', .10, 0, i) - a - b) / 2, .035, names=('thighL', 'thighR', 'shinL', 'shinR'))
vary(PB, 'Band-Assisted Dips', also=knee_band, base=dict(kb=80))
def knee_pad(g):
    k = lambda i: (g.at('kneeL', i) + g.at('kneeR', i)) / 2 + V(0, -.075, -.10); z = g.grip('L', 0)[2] - .75
    g.move(1, .36, .30, PAD, lambda i: k(i) + V(0, -.07, 0), k); g.move(1, .06, .06, FRAME, lambda i: k(i) + V(0, -.10, 0), lambda i: V(0, k(i)[1] - .10, z)); g.beam([0, 0, z], [0, 1.9, z], .08); g.box([0, .03, z + .2], [.62, .06, .9]); g.tower(z - .08, .5, height=1.9)
vary(PB, 'Machine-Assisted Dips', also=knee_pad, base=dict(hf=0, kb=88, ap=50), all=dict(hf=0))
BD = 'Bench Dips'
def heel_bench(h, d=.34):
    def g_(g): z = (g.sole('L', 0, 0, -.12) + g.sole('R', 0, 0, -.12))[2] / 2; g.slab([0, h * g.S, z], UP_, (.95, d, .09)); [(g.beam([s * .34, 0, z], [s * .34, h * g.S - .08, z], .05), g.box([s * .34, .02, z], [.05, .04, .42])) for s in (-1, 1)]
    return g_
vary(BD, 'Feet-Elevated Bench Dips', 'tr fd.6 ch.4 co.3', base=dict(fy=.42, fz=1.0, kn=(.05, 1, 0)), also=heel_bench(.42)); vary('Feet-Elevated Bench Dips', 'Weighted Bench Dips', base=dict(fz=1.02), top=dict(hip=(0, .55, .150), lean=-8), low=dict(hip=(0, .30, .160), lean=-12), also=thigh_plate(.90, .30))
SH = 'Parallel Bar Support Hold'
vary(SH, 'Scapular Dips', 'tp la.6 ub.5 tr.3', keys=[dict(hip=(0, 1.328, 0), lean=1, sh=(0, -.012, 0)), dict(hip=(0, 1.268, 0), lean=1, sh=(0, .046, 0))], times=(.05, .45, .52, .92), seconds=2.8, wrong=[MK('bent', 'Elbows bend', 'elbows', 'home', add(1, 0, hip=(0, -.06, -.02))), TEMPO])
vary(PB, 'Ring Dip', 'ch tr.9 fd.8 co.5', base=dict(h=(.250, 1.20, 0)), gear=rings(2.75))
SB = dict(hf=4, kb=22, ha=2, ap=30)
pullup('Straight-Bar Dip', 'tr ch.9 fd.7 co.4', keys=[dict(bar=(-.60, .135), lean=9, hf=2, kb=14, el=(.35, .3, -1)), dict(bar=(-.21, .205), lean=32, hf=24, kb=30, el=(.4, .7, -1), nod=-8)], sec=3.4, times=LOWER, base={**SB, 'pin': (0, 1.32, 0)}, gw=.150, gear=low_rack, camera=(1, .15, .7), wrong=faults(PB))
pullup('Korean Dip', 'tr rd.5 ch.7 fd.6 la.4 co.4', keys=[dict(bar=(-.585, -.135), lean=2, hf=6, kb=8, el=(.3, .2, -1)), dict(bar=(-.33, -.270), lean=12, hf=26, kb=10, el=(.3, .5, -1), nod=-4)], sec=3.4, times=LOWER, base={**SB, 'pin': (0, 1.45, 0)}, gw=.150, th=IN, gear=low_rack, camera=(1, .15, .7), wrong=faults(PB))
