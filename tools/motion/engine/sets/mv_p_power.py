"""More fast lifts: cleans, snatches and jerks with a bar, dumbbells and kettlebells, and jumps that carry a load. Written for Movepedia."""
import lib
import numpy as np
from lib import *
from extra import bells, blocks, faults
from mistakes import M as MK, TEMPO, add, each, num, stiff
from sets.h_press import KBO
from sets.n_power import CB, CM, D1, D2, D3, D4, D5, DIPJ, DOWNS, DRIVE, DRS, DS, EXT, FLOOR_, HIGH, JM, KNEE, KR, KS, LOWR, OA, OH, OL, PCM, POWER, PRESSM, R1, RACK, REC, SCATCH, SE, SF, SHI, SH_, SK, SM_, SN, SP, SPLT, ST_, TALL, TURN, catch, jump, onearm, seq, soh
CLW, SNW, JKW = faults('Hang Clean'), faults('Hang Snatch'), faults('Push Jerk')
def plates_up(g): blocks(max(.06, min(b[1] for b in g.bars) - .225))(g)
# --- the bar to the shoulders
def clean(name, start, low=.28, m=CM, tail=(), sec=5.8, t=0., **kw):
    """start: the key poses before the drive. low: how deep the catch is."""
    n = len(start); s = [(j * .115, k) for j, k in enumerate(start)]; a = .115 * n - .02
    s += [(a, POWER), (a + .06, EXT), (a + .115, HIGH), (a + .215, catch(low - .01, 16 if low > .15 else 6)), (a + .28, catch(low, 16 if low > .15 else 6)), (a + .43, RACK), (a + .51, RACK)]; b = a + .51; r = (1 - b) / (len(tail) + 1)
    seq(name, m, s + [(b + r * (j + 1) * .92, k) for j, k in enumerate(tail)], sec, CB, **{**OL, 'wrong': CLW, 'quick': [(a, a + .215)], **kw})
clean('Squat Clean', [FLOOR_, KNEE], tail=(LOWR, TALL, KNEE), sec=6.0)
clean('Clean from Blocks', [KNEE], tail=(LOWR, TALL), sec=5.0, gear=plates_up)
clean('Power Clean from Blocks', [KNEE], .075, tail=(LOWR, TALL), sec=4.6, gear=plates_up)
clean('Hang Clean below the Knees', [TALL, {**KNEE, 'drop': .082, 'lean': 61}], tail=(LOWR,), sec=5.2)
MUS = dict(drop=.004, lean=-2, bar=(-.10, .22), el=(1, .3, .2), sh=(0, .03, 0))
seq('Muscle Clean', 'tp g.9 ub.8 h.7 q.6 fd.5 bi.4', [(0, FLOOR_), (.15, KNEE), (.25, POWER), (.32, EXT), (.39, HIGH), (.46, MUS), (.55, RACK), (.66, RACK), (.78, LOWR), (.87, TALL), (.94, KNEE)], 5.2, CB, **OL, quick=[(.25, .46)], wrong=CLW)
SPC = {**catch(.13, 2), **{k: v for k, v in SPLT.items() if k not in ('drop', 'lean')}}; SPR = {**RACK, 'fzR': .12, 'fzL': -.10, 'drop': .012, 'fpL': 8}
seq('Split Clean', CM, [(0, FLOOR_), (.12, KNEE), (.20, POWER), (.25, EXT), (.30, HIGH), (.38, SPC), (.47, SPC), (.60, SPR), (.68, RACK), (.75, RACK), (.84, LOWR), (.90, TALL), (.95, KNEE)], 6.0, CB, **OL, quick=[(.20, .38)], wrong=CLW)
seq('Tall Clean', 'tp q.9 ub.8 g.7 ca.6 fd.5', [(0, TALL), (.16, TALL), (.27, {**EXT, 'lean': -2, 'drop': -.020}), (.35, HIGH), (.46, catch(.25, 16)), (.54, catch(.26, 16)), (.70, RACK), (.79, RACK), (.90, LOWR)], 4.4, CB, **OL, quick=[(.16, .46)], wrong=CLW)
# pulls that stop on the way
PULLW = [MK('arms', 'Arms pull too early', 'elbows', 'side', each(lambda k, x: k.update(bar=num(k['bar']) + V(.09, 0), el=(1, -.2, -.6)) if num(k['bar'])[0] < -.55 else None)), MK('back', 'Back rounds', 'back', 'side', each(lambda k, x: k.update(bend=26 * float(np.clip(num(k['lean']) / 50, 0, 1)), lean=num(k['lean']) - 6 * float(np.clip(num(k['lean']) / 50, 0, 1))))), TEMPO]
SHR = dict(drop=-.022, lean=-5, fp=26, bar=(-.60, .10), el=(1, 0, -.3), sh=(0, .058, 0))
seq('Clean Shrug', 'tp g.7 ub.6 ca.5 q.5 h.4', [(0, TALL), (.18, dict(drop=.045, lean=22, bar=(-.66, .06))), (.36, SHR), (.50, {**SHR, 'bar': (-.595, .10)}), (.70, TALL)], 2.6, CB, **OL, quick=[(.18, .36)], wrong=PULLW)
seq('Snatch Shrug', 'tp g.7 ub.7 ca.5 q.5 h.4', [(0, ST_), (.18, dict(drop=.045, lean=22, bar=(-.60, .06))), (.36, {**SHR, 'bar': (-.54, .10)}), (.50, {**SHR, 'bar': (-.535, .10)}), (.70, ST_)], 2.6, SN, **OL, quick=[(.18, .36)], wrong=PULLW)
seq('Clean High Pull', 'tp g.9 ub.8 sd.7 h.7 q.7 ca.4', [(0, FLOOR_), (.18, KNEE), (.31, POWER), (.385, EXT), (.46, {**HIGH, 'bar': (-.16, .18)}), (.58, {**TALL, 'bar': (-.52, .12), 'el': (1, .2, -.3)}), (.68, TALL), (.83, KNEE)], 4.0, CB, **OL, quick=[(.31, .46)], wrong=PULLW)
seq('Clean Deadlift', 'g h.8 q.8 lb.8 ub.6 tp.6 fa.5', [(0, FLOOR_), (.22, KNEE), (.40, {**POWER, 'drop': .03, 'lean': 8, 'bar': (-.66, .08)}), (.48, TALL), (.58, TALL), (.82, KNEE)], 4.4, CB, **OL, wrong=[PULLW[1], MK('hips', 'Hips rise first', 'hips', 'side', each(lambda k, x: k.update(lean=num(k['lean']) + 16, drop=num(k['drop']) - .055) if .05 < num(k['drop']) < .15 else None)), TEMPO])
# --- the bar over the head from the floor or the thighs
seq('Hang Power Snatch', SM_, [(0, ST_), (.14, SH_), (.24, SP), (.30, SE), (.355, SHI), (.41, TURN), (.49, soh(.075, 7, -.06)), (.63, soh()), (.75, soh()), (.88, DOWNS)], 4.6, SN, **OL, quick=[(.24, .49)], wrong=SNW)
seq('Power Snatch from Blocks', SM_, [(0, SK), (.10, SK), (.21, SP), (.27, SE), (.325, SHI), (.38, TURN), (.46, soh(.075, 7, -.06)), (.60, soh()), (.72, soh()), (.84, DOWNS), (.93, ST_)], 4.8, SN, **OL, quick=[(.21, .46)], gear=plates_up, wrong=SNW)
seq('Hang Snatch below the Knees', SM_, [(0, ST_), (.13, {**SK, 'drop': .092, 'lean': 67}), (.23, SP), (.285, SE), (.335, SHI), (.39, {**TURN, 'drop': .14, 'lean': 10}), (.46, soh(.26, 19, -.12)), (.52, soh(.265, 19, -.12)), (.67, soh()), (.77, soh()), (.88, DOWNS)], 5.4, SN, **OL, quick=[(.23, .46)], wrong=SNW)
SPS = {**soh(.12, 1, -.03), **{k: v for k, v in SPLT.items() if k not in ('drop', 'lean')}}; SSR = {**soh(.012, 1), 'fzR': .12, 'fzL': -.10, 'fpL': 8}
seq('Split Snatch', SM_, [(0, SF), (.12, SK), (.20, SP), (.25, SE), (.295, SHI), (.345, TURN), (.42, SPS), (.51, SPS), (.63, SSR), (.71, soh()), (.77, soh()), (.86, DOWNS), (.91, ST_), (.955, SK)], 6.2, SN, **OL, quick=[(.20, .42)], wrong=SNW)
seq('Tall Snatch', 'tp ub.9 q.8 sd.7 g.7 ca.6', [(0, ST_), (.16, ST_), (.27, {**SE, 'lean': -2, 'drop': -.020}), (.35, SHI), (.41, {**TURN, 'drop': .14, 'lean': 10}), (.48, soh(.25, 18, -.12)), (.55, soh(.255, 18, -.12)), (.70, soh()), (.80, soh()), (.91, DOWNS)], 4.6, SN, **OL, quick=[(.16, .48)], wrong=SNW)
# from the back into the overhead squat
NK = dict(drop=.004, lean=2, bar=(.045, -.075), el=(.3, -1, -.35)); NB = {**OL, 'shy': False}; BAL = 'q g.9 sd.7 fd.6 tr.6 ub.6 co.6'
BALW = [MK('soft', 'Elbows bend in the catch', 'elbows', 'home', each(lambda k, x: k.update(bar=num(k['bar']) + V(-.12, 0)) if num(k['bar'])[0] > .4 else None)), MK('forward', 'Bar drifts forward', 'shoulders', 'side', each(lambda k, x: k.update(bar=num(k['bar']) + V(-.02, .14)) if num(k['bar'])[0] > .4 else None)), TEMPO]
seq('Snatch Balance', BAL, [(0, NK), (.16, NK), (.26, {**NK, 'drop': .055, 'lean': 2}), (.33, {**NK, 'drop': -.004, 'fp': 10, 'bar': (.17, -.06), 'el': (1, -.9, -.1)}), (.42, soh(.26, 19, -.12)), (.50, soh(.265, 19, -.12)), (.66, soh()), (.77, soh()), (.89, {**NK, 'drop': .03})], 4.2, SN, **NB, quick=[(.26, .42)], wrong=BALW)
seq('Drop Snatch', BAL, [(0, NK), (.24, NK), (.33, {**NK, 'drop': .07, 'lean': 8, 'bar': (.30, -.07), 'el': (1, -.8, 0)}), (.42, soh(.26, 19, -.12)), (.50, soh(.265, 19, -.12)), (.66, soh()), (.77, soh()), (.89, {**NK, 'drop': .03})], 4.0, SN, **NB, quick=[(.24, .42)], wrong=BALW)
# --- jerks
DEEP = {**OH, 'drop': .25, 'lean': 14, 'bar': (.61, -.09)}
seq('Squat Jerk', JM + ' ub.5', [(0, RACK), (.12, RACK), (.22, DIPJ), (.30, DRIVE), (.40, DEEP), (.48, {**DEEP, 'drop': .255}), (.66, OH), (.76, OH), (.89, {**RACK, 'drop': .02})], 4.4, CB, **NB, quick=[(.22, .40)], wrong=JKW)
seq('Jerk Dip Squat', 'q g.7 co.6 ub.4 ca.3', [(0, RACK), (.15, RACK), (.45, {**DIPJ, 'drop': .085}), (.62, {**RACK, 'drop': -.018, 'fp': 20}), (.76, RACK)], 2.6, CB, **NB, wrong=[MK('lean', 'Trunk tips forward', 'torso', 'side', each(lambda k, x: k.update(lean=num(k['lean']) + 170 * max(0., float(num(k['drop'])) - .01), bar=num(k['bar']) + V(0, 0)))), MK('elbows', 'Elbows drop', 'elbows', 'side', add(1, 1, el=(0, -.2, -.9))), TEMPO])
NJ = {**NK, 'bar': (.045, -.078)}
seq('Behind-the-Neck Jerk', JM + ' ub.5', [(0, NJ), (.12, NJ), (.22, {**NJ, 'drop': .055}), (.30, {**NJ, 'drop': -.020, 'fp': 22, 'bar': (.24, -.06), 'el': (1, -.9, 0)}), (.38, SCATCH), (.48, SCATCH), (.62, REC), (.71, OH), (.78, OH), (.90, {**NJ, 'drop': .02})], 4.6, {**CB, 'gw': .185}, **{**NB, 'root': 'high'}, quick=[(.22, .38)], wrong=JKW)
seq('Barbell Cluster', PCM + ' co.5', [(0, FLOOR_), (.10, KNEE), (.17, POWER), (.215, EXT), (.26, HIGH), (.33, catch(.27, 16)), (.38, catch(.28, 16)), (.48, {**RACK, 'drop': -.008, 'fp': 12}), (.53, {**PRESSM, 'drop': .0}), (.59, OH), (.68, OH), (.725, PRESSM), (.77, RACK), (.805, RACK), (.87, LOWR), (.91, TALL), (.96, KNEE)], 7.0, CB, **OL, quick=[(.17, .33)], wrong=[*CLW[:2], TEMPO])
# --- two dumbbells
NEU = (-.1, 0, 1); DB = {'fw': .090, 'fo': 13, 'kn': (.35, 0, 1), 'th': NEU, 'el': (.9, 0, -.5)}; DM = dict(arm='ik', root='bal', prop='dumbbell', held='LR', rig='grip', load=.2, least=.0775, fast=True)
DF = dict(drop=.270, lean=68, h=(.075, -.60, .03), nod=-16); DH = dict(drop=.060, lean=42, h=(.070, -.60, .02), nod=-10); DP = dict(drop=.045, lean=16, h=(.065, -.60, .05)); DE = dict(drop=-.022, lean=-4, fp=24, h=(.06, -.50, .09), el=(1, .2, -.4), sh=(0, .05, 0)); DU = dict(drop=.0, lean=-1, fp=8, h=(.06, -.22, .24), el=(.9, .1, -.5), th=(-.1, .7, .7), sh=(0, .03, 0))
DT = dict(drop=.004, lean=0, h=(.070, -.60, .02)); DD = dict(drop=.02, lean=8, h=(.06, -.42, .22), el=(.7, -.6, -.5), th=(-.1, .55, .8)); RKD = dict(h=(.07, .05, .205), el=(.35, -1, .5), th=(-.3, .2, -1)); DR0 = dict(drop=.004, lean=0, **RKD)
def DC(d, l=6): return dict(drop=d, lean=l, **RKD)
O2 = dict(drop=.004, lean=0, h=(.0, .62, .02), th=(-.5, 0, -1), el=(1, -.4, .4), sh=(0, .03, 0)); DBW = [MK('arms', 'Arms pull too early', 'elbows', 'side', each(lambda k, x: k.update(h=num(k['h']) + V(.05, .13, -.02), el=(1, 0, -.9)) if num(k['h'])[1] < -.55 else None)), MK('back', 'Back rounds', 'back', 'side', PULLW[1][4][0]), stiff()]
seq('Dumbbell Hang Clean', CM + ' bi.4', [(0, DT), (.15, DH), (.27, DP), (.335, DE), (.395, DU), (.48, DC(.07)), (.62, DR0), (.74, DR0), (.87, DD)], 3.6, DB, **DM, quick=[(.27, .48)], wrong=DBW)
seq('Dumbbell Power Clean', CM + ' bi.4', [(0, DF), (.17, DH), (.27, DP), (.33, DE), (.385, DU), (.46, DC(.07)), (.58, DR0), (.68, DR0), (.79, DD), (.90, DH)], 4.2, DB, **DM, quick=[(.27, .46)], wrong=DBW)
seq('Dumbbell Squat Clean', CM + ' bi.4', [(0, DF), (.15, DH), (.24, DP), (.295, DE), (.345, DU), (.43, DC(.235, 16)), (.49, DC(.245, 16)), (.64, DR0), (.72, DR0), (.82, DD), (.91, DH)], 4.8, DB, **DM, quick=[(.24, .43)], wrong=DBW)
seq('Dumbbell Cluster', PCM + ' bi.4', [(0, DF), (.12, DH), (.195, DP), (.24, DE), (.285, DU), (.355, DC(.235, 16)), (.41, DC(.245, 16)), (.52, {**DR0, 'drop': -.008, 'fp': 10}), (.60, O2), (.69, O2), (.79, DR0), (.86, DD), (.93, DH)], 5.8, DB, **DM, quick=[(.195, .355)], wrong=DBW)
DDIP, DDRV, DCAT = {**DR0, 'drop': .055, 'lean': 2}, dict(drop=-.018, fp=20, lean=-1, h=(.05, .32, .14), th=(-.4, .1, -1), el=(1, -.7, .4)), {**O2, 'drop': .060, 'lean': 4}
seq('Dumbbell Push Jerk', JM, [(0, DR0), (.14, DR0), (.26, DDIP), (.35, DDRV), (.44, DCAT), (.58, O2), (.70, O2), (.85, {**DR0, 'drop': .02})], 3.4, DB, **DM, quick=[(.26, .44)], wrong=[JKW[0], stiff()] if JKW else None)
seq('Dumbbell Clean and Jerk', PCM + ' bi.4', [(0, DF), (.11, DH), (.18, DP), (.225, DE), (.27, DU), (.33, DC(.07)), (.42, DR0), (.48, DR0), (.545, DDIP), (.595, DDRV), (.65, DCAT), (.73, O2), (.79, O2), (.875, DR0), (.92, DD), (.96, DH)], 6.4, DB, **DM, quick=[(.18, .33), (.545, .65)], wrong=DBW)
PRN = {**DB, 'th': (-1, 0, .15)}; PT = dict(drop=.004, lean=0, h=(-.02, -.57, .15)); PH = dict(drop=.055, lean=36, h=(-.01, -.59, .10), nod=-8); PE = dict(drop=-.020, lean=-4, fp=22, h=(.0, -.44, .17), el=(1, .4, -.3), sh=(0, .05, 0)); PU_ = dict(drop=.0, lean=-1, fp=6, h=(.06, -.12, .21), el=(1, .7, -.2), sh=(0, .04, 0))
seq('Dumbbell High Pull', 'tp ub.9 sd.9 g.7 h.6 bi.4', [(0, PT), (.22, PH), (.36, PE), (.48, PU_), (.56, PU_), (.76, PT)], 2.6, PRN, **DM, quick=[(.22, .48)], wrong=[MK('low', 'Elbows stay low', 'elbows', 'home', each(lambda k, x: k.update(el=(.4, -.9, -.6)) if num(k['h'])[1] > -.3 else None)), DBW[1], TEMPO])
SX = lambda d, x: {**d, 'h': (x, *num(d['h'])[1:])}; S0 = dict(drop=.185, lean=68, h=(.0, -.61, .03), nod=-16)
seq('Double Dumbbell Snatch', SM_, [(0, S0), (.17, SX(D1, .01)), (.25, SX(D2, .03)), (.325, SX(D3, .05)), (.41, {**D4, 'drop': .06}), (.54, D5), (.66, D5), (.78, DR0), (.89, dict(drop=.06, lean=22, h=(.01, -.56, .20)))], 4.2, {**{k: v for k, v in DS.items() if k[-1] != 'R'}}, **{**DM, 'load': .25}, quick=[(.17, .41)], wrong=DBW)
seq('Dumbbell Hang Snatch', 'g sd.8 tp.8 h.7 q.6 fd.6 co.4', onearm([(0, dict(drop=.004, lean=0, h=(-.06, -.58, .15))), (.16, dict(drop=.06, lean=40, h=(-.08, -.61, .10), nod=-8)), (.26, D1), (.335, D2), (.40, D3), (.48, D4), (.60, D5), (.72, D5), (.84, {**DRS}), (.93, dict(drop=.02, lean=8, h=(-.02, -.42, .24)))]), 3.8, DS, **OA, quick=[(.26, .48)], wrong=faults('Single Arm Dumbbell Snatch'))
# --- kettlebells
KBW = [MK('back', 'Back rounds', 'back', 'side', PULLW[1][4][0]), MK('far', 'Bell swings far from the body', 'arms', 'side', add(1, .4, h=(0, 0, .10))), TEMPO]
B0 = dict(drop=.055, lean=58, h=(-.10, -.53, -.32), el=(.4, 0, -1), nod=-14); B1 = dict(drop=.012, lean=8, h=(-.05, -.58, .20)); B2 = dict(drop=.0, lean=-2, h=(.0, -.28, .28), el=(.7, -.6, -.5), th=(-.15, 1, -.2)); BR = dict(drop=.025, lean=0, **KR); BS = dict(drop=.004, **KR); BO = dict(drop=.004, lean=0, **KBO[1]); BDN = dict(drop=.02, lean=14, h=(-.05, -.56, .22))
ONEK = lambda k, x=-.150: {**k, 'h': (x, *num(k['h'])[1:])} if num(k['h'])[1] < -.4 else k
K1 = {**OA, 'prop': 'kettlebell-rack'}; KS1 = {**KS, 'fw': .155, 'fo': 20, 'th': (-.3, 0, 1), **R1}; one_ = lambda s: onearm([(t, ONEK(k)) for t, k in s])
K1B = {**{k: v for k, v in OA.items() if k not in ('prop', 'held')}, 'give': .992}; K2B = dict(arm='ik', root='bal', rig='grip', load=.25, fast=True, give=.992); KS2 = {**KS, 'fw': .205, 'fo': 32, 'kn': (.6, 0, 1), 'th': (-.3, 0, 1)}; TWOK = lambda s: [(t, ONEK(k, -.085)) for t, k in s]
KCL = 'g h.8 ub.7 bi.5 fa.6 co.5 q.4'; KSN = 'g h.8 ub.8 sd.7 tp.6 fa.6 co.6'; KJ = 'fd q.8 g.7 tr.8 sd.7 co.5 ca.4'
seq('Kettlebell Clean', KCL, one_([(0, B0), (.19, B1), (.31, B2), (.43, BR), (.57, BS), (.75, BS), (.82, B2), (.89, BDN)]), 2.8, KS1, **K1B, **bells('L', (.19, .46), (.80, .89), quick=[(.19, .43)]), wrong=KBW)
seq('Double Kettlebell Clean', KCL, TWOK([(0, B0), (.19, B1), (.31, B2), (.43, BR), (.57, BS), (.75, BS), (.82, B2), (.89, BDN)]), 2.8, KS2, **K2B, **bells('LR', (.19, .46), (.80, .89), quick=[(.19, .43)]), wrong=KBW)
B3 = dict(drop=-.004, lean=-2, fp=6, h=(.01, .02, .33), el=(1, -.2, -.5), th=(-.8, .1, .3)); B4 = dict(drop=.01, lean=0, h=(.0, .42, .24), el=(1, -.3, .1), th=(-.9, 0, -.1)); BC = {**BO, 'drop': .03}
SNK = [(0, B0), (.17, B1), (.27, B3), (.33, B4), (.40, BC), (.52, BO), (.66, BO), (.76, B4), (.83, B3), (.92, BDN)]
seq('Kettlebell Snatch', KSN, one_(SNK), 3.2, KS1, **K1B, **bells('L', (.26, .46), (.74, .86), quick=[(.17, .40)]), wrong=KBW); seq('Double Kettlebell Snatch', KSN, TWOK(SNK), 3.2, KS2, **K2B, **bells('LR', (.26, .46), (.74, .86), quick=[(.17, .40)]), wrong=KBW)
BHP = dict(drop=.004, lean=-3, h=(.12, .0, .19), el=(1, -.02, -.7), th=(-.8, 0, -.55)); seq('Kettlebell High Pull', 'ub g.9 h.8 rd.7 tp.6 bi.4 co.4', one_([(0, B0), (.24, B1), (.40, {**B3, 'h': (.0, -.06, .42), 'el': (1, -.18, -.5), 'th': (-.9, 0, -.35)}), (.52, BHP), (.62, {**B3, 'h': (.0, -.06, .42), 'el': (1, -.18, -.5), 'th': (-.9, 0, -.35)}), (.80, BDN)]), 2.2, KS1, **K1B, **bells('L'), wrong=KBW)
KDIP, KDRV, KCAT = {**BS, 'drop': .055, 'lean': 1}, dict(drop=-.018, fp=20, lean=-2, h=(.03, .34, .16), th=(-.8, .05, -.6), el=(1, -.7, .4)), {**BO, 'drop': .060, 'lean': 4}; JKS = [(0, BS), (.14, BS), (.25, KDIP), (.33, KDRV), (.42, KCAT), (.55, BO), (.68, BO), (.84, {**BS, 'drop': .025})]
seq('Single-Arm Kettlebell Jerk', KJ + ' ob.5', one_(JKS), 3.2, KS1, **K1, quick=[(.25, .42)], wrong=[JKW[0], stiff()])
seq('Kettlebell Long Cycle', KJ + ' h.6 ub.5', TWOK([(0, B0), (.09, B1), (.145, B2), (.20, BR), (.28, BS), (.37, BS), (.43, KDIP), (.475, KDRV), (.525, KCAT), (.60, BO), (.68, BO), (.77, {**BS, 'drop': .025}), (.84, BS), (.885, B2), (.93, BDN)]), 5.6, KS2, **K2B, **bells('LR', (.09, .21), (.87, .93), quick=[(.09, .20), (.43, .525)]), wrong=KBW)
seq('Kettlebell Clean and Press', 'fd g.8 sd.7 tr.7 h.7 co.6 ub.5', one_([(0, B0), (.13, B1), (.21, B2), (.29, BR), (.38, BS), (.46, BS), (.60, BO), (.69, BO), (.80, BS), (.855, B2), (.91, BDN)]), 4.4, KS1, **K1B, **bells('L', (.13, .31), (.835, .91), quick=[(.13, .29)]), wrong=KBW)
BF = dict(drop=.265, lean=52, h=(-.165, -.52, .06), th=(-.8, 0, .5), nod=-14); seq('Kettlebell Dead Clean', KCL + ' q.6', one_([(0, BF), (.05, BF), (.10, BF), (.27, B1), (.37, B2), (.47, BR), (.60, BS), (.74, BS), (.81, {**B2, 'drop': .035, 'lean': 10}), (.88, {**BDN, 'drop': .10, 'lean': 34}), (.95, BF)]), 3.4, KS1, **K1B, **bells('L', (.27, .50), (.79, .88), stand=lambda t: 1 - abs((t + .45) % 1 - .5) / .12, quick=[(.10, .47)]), wrong=KBW)
BHG = dict(drop=.045, lean=36, h=(-.165, -.60, .02), nod=-8); seq('Kettlebell Hang Clean', KCL, one_([(0, dict(drop=.004, lean=0, h=(-.10, -.55, .23))), (.16, BHG), (.30, B1), (.40, B2), (.50, BR), (.63, BS), (.77, BS), (.835, B2), (.90, BDN)]), 3.0, KS1, **K1B, **bells('L', (.30, .53), (.815, .90), quick=[(.16, .50)]), wrong=KBW)
# --- jumps that carry a load
JLOW, JUP = dict(drop=.17, lean=30), dict(drop=-.016, lean=7, fp=28); JAIR = dict(drop=-.15 / 1.82 - .060, fy=.15, fp=34, lean=3); JLND = dict(drop=.05, lean=12, fp=12)
jump('Dumbbell Jump Squat', [(0, {**JLOW, 'drop': .19}), (.24, JUP), (.40, JAIR), (.55, JLND)], 1.8, 'q g.9 ca.7 h.4 fa.3', {**HANG}, prop='dumbbell', held='LR', rig='grip', wrong=faults('Jump Squats'))
jump('Kettlebell Goblet Jump Squat', [(0, {**JLOW, 'drop': .22, 'lean': 22}), (.24, JUP), (.40, JAIR), (.55, JLND)], 1.8, 'q g.9 ca.7 h.4 co.4', {**{k: v for k, v in GOBLET.items()}, 'fw': .10, 'fo': 16}, prop='goblet-kettlebell-up', arm='ik', af='c', rig='grip', wrong=faults('Jump Squats'))
vary('Trap Bar Deadlift', 'Trap Bar Jump', 'q g.95 ca.7 h.5 tp.4 fa.4', keys=[dict(drop=.13, lean=34, nod=-6), dict(drop=-.014, lean=6, fp=26), dict(drop=-.14 / 1.82 - .058, fy=.14, fp=34, lean=2), dict(drop=.055, lean=14, fp=10)], times=[0, .26, .42, .57], seconds=1.9, flow=True, fit=None, fast=True, wrong=faults('Jump Squats'))
