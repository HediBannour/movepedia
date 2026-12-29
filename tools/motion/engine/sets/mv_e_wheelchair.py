"""Movements in a wheelchair. The legs rest on the footplate all the time. Written for Movepedia.
Hidden on the site until a professional has read them (audience: wheelchair)."""
from lib import *
import numpy as np
from mistakes import M, TEMPO, add, each, half, num, put, slouch
from sets.a_squat import UP_
from sets.q_mobility import SLOW
from sets.mv_a_yoga import FAR, NECK, SHRUG, ARCH
from sets.mv_c_office import FORWARD, LEANB
from gear import STEEL, DARK, RUBBER
CLOTH = 0x39434F; PAINT = 0x2F6F9F; R, RIM, HX = .300, .262, .285
def ring(g, c, r, w, color, n=36):
    p = [c + V(0, r * np.cos(a), r * np.sin(a)) for a in np.linspace(0, 2 * np.pi, n + 1)]
    for a, b in zip(p, p[1:]): g.tube(a, b, w, color)
def axle(g): return V(0, R, round((g.at('hips')[2] + .015) / .03) * .03)
def wheelchair(turn=None):
    """turn(i): how far the wheels have turned, in degrees. Without it they stand still."""
    def draw(g):
        A = axle(g); y = np.sort(g.skin(('pelvis', 'thigh'))[:, 1])[40] + .008; y = round(y / .012) * .012; f = (g.at('ankleL') + g.at('ankleR')) / 2; b = A[2] - .17; e = A[2] + .24
        g.slab(V(0, y, A[2] + .04), UP_, (.40, .42, .05), CLOTH); g.box([0, y + .20, b - .02], [.38, .26, .035], CLOTH, .015)
        for s in (-1, 1):
            C = A + V(s * HX, 0, 0); ring(g, C, R - .012, .013, RUBBER); ring(g, C + V(s * .035, 0, 0), RIM, .007, STEEL); g.tube(C - V(s * .055, 0, 0), C + V(s * .012, 0, 0), .020, DARK)
            for j in range(4):
                w = (lambda i, j=j: np.radians(45 * j + (turn(i / (g.n - 1)) if turn else 0))); d = (lambda i, w=w: V(0, np.cos(w(i)), np.sin(w(i))) * (R - .015))
                if turn: g.move(0, .006, .006, STEEL, lambda i, C=C, d=d: C - d(i), lambda i, C=C, d=d: C + d(i))
                else: g.tube(C - d(0), C + d(0), .003, STEEL)
            x = s * .205; g.tube([x, y - .06, b], [x, y - .06, e], .014, PAINT); g.tube([x, R, A[2]], [x, y - .06, A[2]], .014, PAINT); g.tube([x, y - .06, b], [x, y + .33, b - .03], .013, PAINT); g.tube([x, y + .33, b - .03], [x, y + .33, b - .12], .013, DARK)
            g.tube([x, y - .06, e], [x * .8, f[1] - .06, f[2] - .02], .013, PAINT); q = V(x, .065, e - .02); ring(g, q, .050, .014, RUBBER, 16); g.tube(q, [x, y - .06, e - .06], .012, PAINT)
        g.tube([-.205, R, A[2]], [.205, R, A[2]], .013, PAINT); g.box([0, f[1] - .092, f[2] + .07], [.34, .014, .24], DARK, .005)
    return draw
WC = dict(hip=(0, .595, -.30), lean=-2, fw=.050, fo=4, fz=.17, fy=.125, kn=(.06, .4, 1)); LAP = dict(u=(.16, -1, .30), el=(.5, -.1, -1), eb=48, tw=170)
still = wheelchair()
def wc(name, m, keys, sec=3.4, times=REP, base={}, wrong=(), gear=still, camera=(.75, .2, 1), **kw): ex('Wheelchair ' + name, m, keys, sec, times, {**WC, **LAP, **base}, **{'root': 'fix', 'rig': 'grip' if kw.get('prop') or kw.get('fist') else 'palm', 'gear': gear, 'camera': camera, 'wrong': list(wrong), **{k: v for k, v in kw.items() if k != 'fist'}})
SWAY = M('swing', 'Body swings to help', 'back', 'side', add(1, 0, lean=-12), add(0, 1, lean=6)); SLO = slouch(26, 1.)
# --- pushing the wheels: the hands follow the rims from behind the top to the front, then swing back
def rim(a, out=.012, up=0.): return dict(h=((HX + .035 + out) / 1.0, .300 + (RIM + up) * np.cos(np.radians(a)), -.285 + (RIM + up) * np.sin(np.radians(a))))
PUSH = [(0, dict(rim(-28), lean=2)), (.16, dict(rim(2), lean=6)), (.32, dict(rim(34), lean=10)), (.46, dict(rim(62), lean=12)), (.60, dict(h=(.37, .33, -.12), lean=9)), (.74, dict(h=(.38, .32, -.30), lean=4)), (.88, dict(h=(.36, .43, -.46), lean=1))]
def glide(t): return 180 * (np.interp(t, [0, .10, .46, 1.], [0, .06, .52, 1]))
wc('Propulsion', 'fd ch.8 tr.8 bi.4 rd.4', [k for _, k in PUSH], 1.6, [t for t, _ in PUSH], dict(th=(0, .2, 1), el=(.9, -.1, -.8)), [M('short', 'Short, choppy pushes', 'wrists', 'home', each(lambda k, x: k.update(h=(k['hL'][0], k['hL'][1], -.24 + .45 * (k['hL'][2] + .24))) if False else None)), SHRUG], wheelchair(glide), (.9, .2, .75), arm='ik', hand='w', soft=True, flow=True, fist=True, fast=80)
ALL[-1]['wrong'] = [SHRUG, M('lean', 'Torso falls forward with each push', 'torso', 'side', add(1, .3, lean=20))]
wc('Push-Up', 'tr ch.7 la.6 fd.5', [dict(hip=(0, .595, -.30), h=(.285, .612, -.24)), dict(hip=(0, .765, -.284), h=(.285, .612, -.24), sh=(0, -.035, 0), lean=4)], 3.6, (.08, .42, .62, .94), dict(th=(0, 0, 1), el=(.5, .1, -1), sh=(0, .02, 0)), [SHRUG, half('Not high enough', 'elbows', .4), M('drop', 'Dropping onto the seat', 'hips', 'side', add(0, 1, lean=-5, bend=16, nod=8), dict(times=[(0, 0), (.08, 0), (.42, 1), (.74, 1), (.80, 0), (1, 0)]))], arm='ik', hand='w', soft=True, fist=True)
# --- shifting the weight off the seat
wc('Forward Lean', 'lb g.6 h.4', [dict(), dict(lean=58, bend=30, nod=-6, u=(.20, -1, .10), el=(1, 0, -.3), eb=60, tw=100)], 7.0, SLOW, wrong=[M('half', 'Not far enough', 'torso', 'side', put(.45, 0, lean=-2, bend=0)), TEMPO], above=.10, camera=(1, .18, .55))
wc('Side Lean', 'ob lb.5 la.4', [dict(), dict(side=20, pside=11, uL=(.85, -.55, .10), ebL=20)], 7.0, SLOW, dict(uR=(.62, -1, .02), elR=(.4, .2, -1), ebR=42, twR=120), [FORWARD, FAR()], camera=(.35, .16, 1))
# --- the trunk
CROSSED = dict(uL=(.10, -.69, .70), uR=(.10, -.57, .87), el=(1, -.5, .1), ebL=128, ebR=111, tw=60)      # one forearm in front of the other
wc('Trunk Rotation', 'ob co.6 lb.4', [dict(twist=-34, look=-12), dict(twist=34, look=12)], 4.4, REP, CROSSED, [SLO, M('arms', 'Only the head turns', 'neck', 'home', each(lambda k, x: k.update(twist=.15 * num(k['twist']), look=3.6 * num(k['look']))))], af='c')
wc('Side Bend', 'ob la.6', [dict(uR=(.12, 1, .02)), dict(side=22, tilt=6, uR=(-.10, 1, .02))], 5.0, SLOW, dict(elR=(1, .1, .2), ebR=14, twR=90, uL=(.45, -1, .02), elL=(.4, 0, -1), ebL=34, twL=120), [FORWARD, FAR()], camera=(.35, .16, 1))
wc('Chest Opener', 'ub ch.6 rd.5', [dict(u=(.35, -.35, 1), eb=30, bend=8, nod=4), dict(u=(1, -.12, -.30), eb=12, bend=-14, nod=-6, sh=(0, -.01, -.03))], 5.0, SLOW, dict(el=(.1, -.6, -1), tw=40), [SHRUG, NECK(-28, 'Head is thrown back')])
# --- shoulders and arms without equipment
wc('Shoulder Blade Squeeze', 'ub tp.5 rd.5', [dict(sh=(0, 0, .022)), dict(sh=(0, -.012, -.040))], 3.4, REP, dict(u=(.24, -1, -.10), el=(.3, 0, -1), eb=92, tw=90), [SHRUG, ARCH(-18)], af='c')
CI = lambda a: dict(u=(1, .02 + .16 * np.cos(np.radians(a)), .10 + .16 * np.sin(np.radians(a))))
wc('Arm Circles', 'sd fd.6 rd.6 tp.4', [CI(0), CI(90), CI(180), CI(270)], 1.8, None, dict(el=(0, -.3, -1), eb=6, tw=170), [SHRUG, M('drop', 'Arms go too low', 'shoulders', 'home', add(1, 1, u=(0, -.5, 0)))], flow=True, camera=(.45, .16, 1))
JAB = lambda k: {'u' + k: (-.10, .02, 1), 'eb' + k: 8, 'tw' + k: 176, 'el' + k: (1, -.2, 0)}; GU = dict(u=(.14, -.80, .55), el=(.5, -1, 0), eb=132, tw=100)
wc('Punches', 'fd ch.6 tr.6 ob.6', [dict(twist=0), dict(twist=-16, **JAB('L')), dict(twist=0), dict(twist=16, **JAB('R'))], 1.6, None, GU, [M('drop', 'Guard hand drops', 'wrists', 'home', add(1, 1, 'R', u=(.1, -.5, -.5))), SLO], af='c', flow=True, fist=True, fast=140)
wc('Cross-Body Shoulder Stretch', 'rd ub.6', [dict(uL=(-.10, -.12, 1)), dict(uL=(-.80, -.08, .60), twist=3)], 5.6, SLOW, dict(elL=(.6, -1, 0), ebL=8, twL=140, uR=(.05, -.85, .50), elR=(.4, -1, -.2), ebR=105, twR=90), [SHRUG, M('rotate', 'Torso turns with the arm', 'torso', 'home', add(1, 0, twist=24))], camera=(.4, .16, 1))
# --- dumbbells
DB = dict(prop='dumbbell-small', held='LR')
wc('Dumbbell Overhead Press', 'fd sd.8 tr.7 tp.4', [dict(h=(.09, .06, .10)), dict(h=(.02, .60, .02), el=(1, -.4, .4), sh=(0, .03, 0))], 3.4, REP, dict(th=(-1, 0, 0), el=(.7, -1, .3)), [ARCH(-20), LEANB, half('Not high enough', 'elbows', .6)], arm='ik', **DB)
wc('Dumbbell Lateral Raise', 'sd tp.4', [dict(u=(.42, -1, .06), eb=14), dict(u=(1, -.04, .16), eb=12)], 3.2, REP, dict(el=(.2, -.2, -1), tw=170), [SHRUG, SWAY], camera=(.4, .16, 1), **DB)
wc('Dumbbell Front Raise', 'fd ch.3 tp.3', [dict(u=(.10, -1, .62), eb=34), dict(u=(.14, .02, 1), eb=8)], 3.2, REP, dict(el=(1, -.2, -.3), tw=172), [SHRUG, SWAY], **DB)
wc('Dumbbell Curl', 'bi fa.5', [dict(u=(.34, -1, .02), eb=16), dict(u=(.32, -1, .12), eb=132)], 3.0, REP, dict(el=(.2, 0, -1), tw=8), [SWAY, M('forward', 'Elbows drift forward', 'elbows', 'side', add(1, 0, u=(0, .1, .5))), TEMPO], **DB)
wc('Dumbbell Triceps Extension', 'tr', [dict(eb=112), dict(eb=10)], 3.2, REP, dict(u=(.12, 1, .10), el=(.25, 0, 1), tw=92), [ARCH(-20), M('flare', 'Elbows flare out', 'elbows', 'front', add(1, 1, u=(.55, 0, 0)))], **DB)
# --- bands
def band_to(p, chair_=still):
    """Band from a fixed point (metres of the room) to both hands."""
    def draw(g):
        chair_(g); P = V(*p) * V(1, g.S, 1)
        if p[2] > .5: g.beam([0, 0, P[2] + .04], [0, max(2.05, P[1] + .1), P[2] + .04], .06); g.box([0, .02, P[2] + .06], [.5, .04, .5])
        for k in 'LR': g.stretch(P, lambda i, k=k: g.grip(k, i), .018); g.handle(k)
    return draw
wc('Band Row', 'ub la.8 bi.6 rd.5', [dict(h=(.0, -.24, .54)), dict(h=(.05, -.34, .06), sh=(0, -.01, -.035))], 3.2, REP, dict(th=(0, 1, .1), el=(.35, -.5, -1)), [SWAY, SHRUG, half('Not far enough', 'elbows', .5)], band_to((0, .98, 1.05)), arm='ik', fist=True)
wc('Band Pulldown', 'la ub.6 bi.6', [dict(h=(.02, .46, .34)), dict(h=(.10, -.10, .16), sh=(0, -.02, -.02))], 3.2, REP, dict(th=(-1, 0, .1), el=(.7, -1, -.4)), [LEANB, SHRUG, half('Not far enough', 'elbows', .5)], band_to((0, 1.98, .72)), arm='ik', fist=True)
def behind(g):
    still(g); A = axle(g); z = A[2] - .23; y = g.at('shoulderL')[1] - .13 * g.S; x = .185 * g.S; g.stretch([-x, y, z], [x, y, z], .018)
    for s, k in ((-1, 'L'), (1, 'R')): q = [s * x, y, g.at('shoulder' + k)[2] + .02]; g.stretch([s * x, y, z], q, .018); g.stretch(q, lambda i, k=k: g.grip(k, i), .018); g.handle(k)      # round the back, under the arms
wc('Band Chest Press', 'ch fd.7 tr.7', [dict(h=(.13, -.16, .16)), dict(h=(-.02, -.08, .59))], 3.2, REP, dict(th=(-1, .1, 0), el=(1, -.45, -.5)), [SHRUG, half('Not far enough', 'elbows', .55), LEANB], behind, arm='ik', fist=True)
def held_band(g): still(g); g.wrap(lambda i: g.grip('L', i), lambda i: g.grip('R', i), lambda i: g.M[i][1][:, :3] @ Z, .024)
wc('Band Pull-Apart', 'rd ub.9 tp.4', [dict(u=(.10, -.10, 1)), dict(u=(1, -.08, .12), sh=(0, -.01, -.025))], 3.0, REP, dict(el=(.4, -1, -.2), eb=10, tw=172), [SHRUG, half('Not far enough', 'elbows', .5, 'home'), ARCH(-18)], held_band, camera=(.5, .18, 1), af='c', fist=True)
wc('Band External Rotation', 'rd ub.5', [dict(el=(.05, 0, -1)), dict(el=(-.80, 0, -1), sh=(0, -.01, -.015))], 3.0, REP, dict(u=(.12, -1, 0), eb=90, tw=8), [M('flare', 'Elbows leave the sides', 'elbows', 'home', add(1, 0, u=(.55, 0, 0))), SHRUG], held_band, camera=(.45, .2, 1), af='c', fist=True)
