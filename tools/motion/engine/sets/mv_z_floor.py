"""Between the floor and standing, rolls, a throw on one leg and the neck held still. Written for Movepedia."""
import lib
from lib import *
from extra import *
from flow import laid, onto
from gear import BLUE, WOOD
from mistakes import M, TEMPO, add, each, num, put, slouch
from sets.i_raise import SEATB
from sets.mv_a_yoga import SHRUG
from sets.mv_c_office import chair
from sets.mv_d_gymnastics import ROLLM, SEATD, SQT, STD, BACKR, f as gym
from sets.mv_z_loads import between
from sets.n_power import thrown

# --- squat, roll back, roll up, stand
AHEAD = dict(u=(.06, -.05, 1), eb=8); DS = {**SQT, 'u': (.06, -.05, 1), 'eb': 8}; ROCK = dict(hip=(0, 0, -.40), lean=8, bend=34, nod=6, hf=122, kb=137, ap=-14, u=(.06, -.20, 1), eb=10)
gym('Deck Squat', 'q g.9 co.8 hf.6 h.4', [{**STD, **AHEAD}, DS, SEATD, BACKR, BACKR, {**SEATD, 'lean': -8}, ROCK, DS], 5.6, [0, .20, .30, .42, .48, .60, .66, .74], {'ha': 5, 'el': (1, 0, .1), 'tw': 90}, ROLLM, [M('drop', 'Dropping onto the floor', 'hips', 'side', each(lambda k, x: k.update(lean=num(k['lean']) - 16, bend=num(k['bend']) - 30) if num(k['hf']) > 105 and num(k['hf']) < 180 else None)), M('knees', 'Knees cave in', 'knees', 'front', add(1, 1, ha=-9)), TEMPO], flow=True, id='deck-squat')

# --- on one leg, the other one passes behind to the far side
def behind(d, pole=(.2, -.2, 1), ap=20): return leg_to(d, pole, 'L', apL=ap)
DR0 = dict(drop=.006, lean=3, **behind((.0, -.80, -.06), ap=6)); DR1 = dict(drop=.110, lean=22, pturn=-14, twist=10, **behind((-.10, -.50, -.53), (.3, -.3, 1), 24)); DR2 = dict(drop=.360, lean=50, pturn=-28, twist=22, nod=-22, pside=-6, **behind((-.76, -.235, -.12), (.1, .3, 1), 8))
ex('Dragon Squat', 'q g.9 ad.6 ab.7 ca.5 co.6 hf.4', [DR0, DR1, DR2, DR2, DR1], 5.6, [0, .20, .46, .55, .80], dict(fwR=.012, foR=6, knR=(.10, 0, 1), u=(.10, -.06, 1), el=(.9, -.5, 0), eb=10, tw=100), flow=True, root='balx', stand='R', legL='fk', lf='w', above=.003, camera=(.8, .20, 1), wrong=[M('knee', 'Standing knee falls inwards', 'knees', 'front', each(lambda k, x: k.update(knR=(-.45, 0, 1)) if num(k['drop']) > .08 else None)), M('heel', 'Heel comes off the floor', 'feet', 'side', each(lambda k, x: k.update(fpR=22) if num(k['drop']) > .2 else None)), TEMPO])

# --- from the floor to standing, by the side, the knees and one foot
SIDE_ = dict(hip=(.24, .135, -.14), lean=22, bend=8, pside=-12, side=10, twist=20, turn=14, fzL=-.32, fzR=-.50, fwL=.12, fwR=.07, fp=150, fo=-20, knL=(.9, -.05, 1), knR=(-.8, -.05, 1), flR=1, hwR=(.52, 0, -.03), hyR=-30, hwL=(-.08, 0, .30), flL=1, hyL=30)
ROLL_ = dict(hip=(.08, .505, -.20), lean=70, bend=2, nod=-18, fwL=.09, fwR=.075, fz=-.51, fp=100, knL=(.3, -.7, .8), knR=(-.1, -.7, .8), fl=1, hwL=(.14, 0, .40), hwR=(.27, 0, .38), hy=0)      # over the knees, which stay on the floor
ALL4 = dict(hip=(0, .515, -.06), lean=84, bend=-2, nod=-26, fw=.075, fz=-.52, fp=84, kn=(.05, -.9, .6), fl=1, hw=(.19, 0, .47), hy=0)
HALF_ = dict(hip=(0, .540, -.02), lean=12, fwL=.075, fzL=-.50, fpL=80, knL=(.05, -.8, 1), fwR=.075, fzR=.44, fpR=0, knR=(.12, .3, 1), fl=1, hwL=(-.070, .630, .33), hwR=(.115, .604, .28), hy=70)
MIDW = dict(hip=(0, .50, -.05), lean=77, bend=10, nod=-26, fwL=.075, fzL=-.51, fpL=82, knL=(.05, -.8, 1), fwR=.10, fzR=.06, fyR=.09, fpR=16, knR=(.6, .3, 1), fl=1, hw=(.19, 0, .47), hy=0)
RISE_ = dict(hip=(0, .74, .24), lean=30, fwL=.075, fzL=-.26, fpL=62, knL=(.1, -.5, 1), fwR=.075, fzR=.44, knR=(.12, .1, 1), fl=1, hwL=(-.070, .655, .53), hwR=(.115, .628, .483), hy=70)
UPR_ = dict(hip=(0, .945, .42), lean=1, fw=.075, fz=.44, fl=0, h=(.08, -.60, .02)); STEP_ = dict(hip=(0, .90, .38), lean=10, fwL=.075, fzL=.20, fyL=.06, fpL=22, fwR=.075, fzR=.44, fl=0, h=(.12, -.50, .22))
LIFT_ = dict(hip=(0, .520, -.035), lean=44, bend=5, nod=-12, fwL=.075, fzL=-.505, fpL=81, knL=(.05, -.8, 1), fwR=.085, fzR=.30, fyR=.05, fpR=6, knR=(.3, .3, 1), fl=1, hwL=(.02, .44, .47), hwR=(.27, .38, .44), hy=35)      # the hands come up in front of the knee and beside it
UPW = [SIDE_, SIDE_, ROLL_, ALL4, ALL4, MIDW, LIFT_, HALF_, HALF_, RISE_, STEP_, UPR_, UPR_]; TW = [0, .025, .08, .115, .15, .195, .23, .265, .29, .345, .395, .445, .51]
ex('Floor to Stand', 'q g.9 co.7 tr.5 hf.5 ab.4', UPW + UPW[10:0:-1], 14.0, TW + [.565, .615, .67, .695, .73, .765, .81, .845, .885, .935], dict(el=(.7, -.6, -.6), th=(0, 0, 1), fo=6, bend=0, side=0, pside=0, twist=0, turn=0, nod=0), flow=True, root='fix', arm='mix', palm=True, rig='palm-flat', gear=lambda g: (g.mat(-1.0, .72), None)[1], camera=(1, .22, .7), wrong=[M('knee', 'Front knee falls inwards', 'knees', 'front', each(lambda k, x: k.update(knR=(-.5, .1, 1)) if abs(num(k.get('fzR', 0)) - .44) < .01 and num(k['hip'])[1] < .8 else None)), M('round', 'Back rounds on the way up', 'back', 'side', each(lambda k, x: k.update(bend=34) if .6 < num(k['hip'])[1] < .92 else None)), TEMPO])

# --- hollow, over one side, arched, and back
RH = dict(pturn=0, hip=(-.27, 0, 0), bend=20, nod=10, hf=15, kb=3, u=(.10, 1, -.10)); RS_ = dict(pturn=90, hip=(0, 0, 0), bend=0, nod=0, hf=2, kb=2, side=-5, uL=(.06, 1, 0), uR=(-.10, 1, .02)); RT_ = {**RS_, 'uR': (-.13, 1, .02)}; RA = dict(pturn=180, hip=(.27, 0, 0), bend=-18, nod=-8, hf=-14, kb=3, u=(.10, 1, .10))
ex('Hollow Body Roll', 'co ob.9 hf.7 lb.8 g.7 la.4 ub.4', [RH, RH, RS_, RA, RA, RT_], 7.6, [0, .08, .28, .47, .58, .78], dict(lean=-90, ha=1, ap=30, u=(.10, 1, .06), el=(1, 0, .1), eb=6, tw=90), flow=True, root='rest', on=('pelvis', 'chest', 'thigh', 'upper'), leg='fk', lf='p', af='c', above=.003, rig='palm', gear=lambda g: g.box([0, .006, 0], [1.6, .012, 2.3], BLUE, .005), camera=(.55, .42, 1), wrong=[M('touch', 'Feet and hands touch the floor', 'feet', 'home', add(1, 1, hf=-12)), M('knees', 'Knees bend', 'knees', 'home', add(1, 1, kb=44, hf=12)), TEMPO])

# --- on two low bars, the legs go through the arms and back
PB_, BARX = .30, .25
def on_bars(k, sw, p): s = -1 if k == 'L' else 1; return V(s * BARX, PB_, 0) * p['S'], Z
def low_bars(g):
    for s in (-1, 1): x = s * BARX * g.S; y = PB_ * g.S; g.tube([x, y, -.24], [x, y, .24], .018, WOOD); [(g.beam([x, .015, z], [x, y, z], .030), g.beam([x - .11, .015, z], [x + .11, .015, z], .030)) for z in (-.17, .17)]
    g.mat(-1.35, 1.15, .9)
PLK_ = dict(hip=(0, .600, -.375), lean=60, bend=2, nod=-14, up=0, fz=-1.04, fp=56, hf=1, kb=3, ap=20); TUK_ = dict(hip=(0, .622, -.145), lean=38, bend=28, nod=-4, up=1, fz=-.40, fp=30, fy=.10, hf=106, kb=132, ap=10); LST_ = dict(hip=(0, .470, .045), lean=2, bend=8, nod=-2, up=1, hf=92, kb=3, ap=24, fz=.4, fp=0); THR_ = dict(hip=(0, .535, -.04), lean=18, bend=26, nod=0, up=1, hf=112, kb=122, ap=12, fz=.1, fp=10)
ex('Parallette L-Sit to Tuck', 'co tr.9 hf.9 fd.7 ch.5 la.5 q.5', [PLK_, PLK_, TUK_, THR_, LST_, LST_, THR_, TUK_], 6.4, [0, .06, .20, .29, .42, .60, .72, .82], dict(ha=1, fw=.055, fo=0, kn=(.05, -.3, 1), el=(.5, 0, -1), sh=(0, -.02, 0)), flow=True, root='fix', leg='mix', lf='w', arm='on', hold=on_bars, rig='grip', gear=low_bars, camera=(1, .20, .40), wrong=[M('drop', 'Legs drop in the L', 'hips', 'side', each(lambda k, x: k.update(hf=66) if num(k['kb']) < 10 and num(k['up']) > .5 else None)), SHRUG, TEMPO])

# --- a light ball at the wall, on one leg
TB = [dict(h=(-.060, -.13, .34)), dict(h=(-.060, -.10, .30), drop=.030, lean=2), dict(h=(-.075, .03, .56), drop=.012, lean=5), dict(h=(-.02, .02, .52), drop=.012, lean=4), dict(h=(-.03, .00, .52), drop=.014, lean=4), dict(h=(-.075, -.02, .50), drop=.022, lean=4)]
ex('Single-Leg Ball Toss', 'ca ab.9 g.8 co.7 fd.6 q.5', TB, 2.6, [0, .14, .30, .38, .58, .72], dict(fwR=.012, foR=4, knR=(.10, 0, 1), hfL=28, kbL=102, haL=3, apL=8, drop=.014, th=(-.35, 1, 0), el=(.7, -1, .1), nod=-2), flow=True, root='balx', stand='R', legL='fk', lf='w', arm='ik', round=.115, hand='sh', soft=True, rig='palm', gear=lambda g: thrown((.31, .72), lambda g: V(0, 1.42 * g.S, 1.55), r=.115, color=0xD8683C, wall=2.1)(g), camera=(1, .16, -.5), wrong=[M('hip', 'Hip drops on the free side', 'hips', 'front', add(1, 1, pside=8)), M('knee', 'Standing knee falls inwards', 'knees', 'front', add(1, 1, 'R', kn=(-.55, 0, 0))), TEMPO])

# --- the head pushes, the hand holds: nothing moves
NAPE = V(0, .566, -.044)      # where the head turns, from the hips: the hand goes with a head that gives way
def head_hold(places):
    """places(k, t) -> (where on the head, from the hips; the way out of it; where the fingers point; how much the hand is there)."""
    def hold(k, sw, p):
        s = -1 if k == 'L' else 1; h = V(*p['hip']); S = p['S']; at, n, f, u = places(k, p['t']); T = roll(p['tilt']) @ pitch(p['nod']); at, n, f = NAPE + V(s, 1, 1) * (T @ (V(at[0] * s, at[1], at[2]) - NAPE)), V(s, 1, 1) * (T @ (V(*n) * V(s, 1, 1))), V(s, 1, 1) * (T @ (V(*f) * V(s, 1, 1))); lap = laid(p, k, (h + V(s * .115, .082, .30)) * S, onto((0, 1, .05), (0, 0, 1))); side = (h + V(s * .34, .60, .20)) * S; q = laid(p, k, (h + V(at[0] * s, at[1], at[2])) * S, onto((n[0] * s, n[1], n[2]), (f[0] * s, f[1], f[2]))); u = float(np.clip(u, 0, 1)); a = between(lap, q, u); bow = 4 * u * (1 - u) * .55; return a[0] + (side - (lap[0] + q[0]) / 2) * bow, a[1], a[2]
    return hold
def window(t, a, b, w=.07): return min((t - a) / w, (b - t) / w)
def front_back(k, t):
    back = window(t, .52, .97); front = window(t, .02, .47) if k == 'L' else -1; return ((.005, .755, .098), (0, .12, 1), (-1, .10, 0), front) if t < .5 else ((.020, .700, -.128), (0, .05, -1), (-.9, .5, 0), back)
def sides_of(k, t): return (.083, .730, .005), (1, .10, 0), (0, .85, -.5), window(t, .02, .47) if k == 'L' else window(t, .52, .97)
for n, f, m, w, i in (('Isometric Neck Flexion and Extension', front_back, 'ne tp.6 ub.4', M('move', 'Head moves', 'neck', 'side', put(.7, 0, nod=20)), 'neck-front-back-isometric'), ('Isometric Neck Side Bend', sides_of, 'ne tp.6', M('move', 'Head tilts', 'neck', 'front', put(.65, 0, tilt=22)), 'neck-side-isometric')):
    ex(n, m, [dict(), dict(sh=(0, .004, 0)), dict(), dict(sh=(0, .004, 0))], 9.0, [0, .25, .5, .75], {**SEATB, 'lean': 0, 'el': (1, -.35, .1)}, flow=True, root='fix', above=.003, arm='on', hold=head_hold(f), rig='palm-flat', gear=chair, camera=(.75, .14, 1) if 'Flexion' in n else (.25, .12, 1), wrong=[w, slouch(26, 1.), SHRUG], id=i)
