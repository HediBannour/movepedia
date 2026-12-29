"""Fits a body of another shape (tools/body/shapes.py) to the joints of the movements, dresses it, and gives it the muscles of the anatomical body as zones.

The bones, the hands and the names come from the anatomical body of the same sex, so every movement plays on it unchanged.
usage: python3 tools/body/soft.py build/anny/shapes.npz build/body [name ...]       after fit.py; then node tools/encode-meshes.mjs body
"""
import json, sys
from pathlib import Path
import numpy as np
from scipy.sparse import coo_matrix, diags
from scipy.spatial import cKDTree
ROOT = Path(__file__).resolve().parents[2]
sys.path[:0] = [str(ROOT / 'tools/body'), str(ROOT / 'tools/motion/engine')]
from rig import Rig; from body import Body, turn, unit       # noqa: E402
ALL, OUT = np.load(sys.argv[1]), Path(sys.argv[2]); LABELS = [str(x) for x in ALL['b']]; Y, Z = np.array([0, 1., 0]), np.array([0, 0, 1.])
SHIRT, SHORTS = .42, .12                    # how dark the clothes are next to the skin
side = {'r': 'L', 'l': 'R'}; big = {'r': '.R', 'l': '.L'}
smooth = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def group(n):
    """The part of the body that a bone of Anny belongs to."""
    stem, s = (n[:-2], '_r' if n.endswith('.R') else '_l') if n[-2:] in ('.L', '.R') else (n, '')
    if stem.startswith('finger'): a, b = stem[6:].split('-'); return ('thumb', 'index', 'middle', 'ring', 'little')[int(a) - 1] + '_0' + b + s
    for start, name in (('upperleg', 'thigh'), ('lowerleg', 'shin'), ('foot', 'foot'), ('toe', 'toes'), ('clavicle', 'clavicle'), ('shoulder', 'scapula'), ('upperarm', 'upper_arm'), ('lowerarm', 'forearm'), ('wrist', 'hand'), ('metacarpal', 'hand')):
        if stem.startswith(start): return name + s
    return 'neck' if stem.startswith('neck') else 'head' if stem in ('head', 'eye') else 'trunk'

def ring(faces, n):
    """Average of the neighbours of every point."""
    e = np.concatenate([faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]])
    A = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr(); A.data[:] = 1
    return diags(1 / np.maximum(1, A.sum(1).A1)) @ A

def normals(V, faces):
    n = np.cross(V[faces[:, 1]] - V[faces[:, 0]], V[faces[:, 2]] - V[faces[:, 0]]); out = np.zeros_like(V)
    for c in range(3): np.add.at(out, faces[:, c], n)
    return out / np.maximum(1e-12, np.linalg.norm(out, axis=1, keepdims=True))

def split(V, W, extra, faces):
    """Every triangle becomes four."""
    e = np.sort(np.concatenate([faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]]]), 1); u, back = np.unique(e, axis=0, return_inverse=True); back = back.reshape(-1)
    n, k = len(V), len(faces); a, b, c = (n + back[i * k:(i + 1) * k] for i in range(3)); mid = lambda X: np.concatenate([X, (X[u[:, 0]] + X[u[:, 1]]) / 2])
    return mid(V), mid(W), mid(extra), np.concatenate([np.stack(t, 1) for t in ((faces[:, 0], a, c), (a, faces[:, 1], b), (c, b, faces[:, 2]), (a, b, c))])

def make(name):
    sex = name.split('-')[0]; H = json.load(open(OUT / f'{sex}.json')); blob = (OUT / f'{sex}.bin').read_bytes()
    get = lambda k: np.frombuffer(blob, H['arrays'][k][1], H['arrays'][k][2], H['arrays'][k][0])
    EV = get('pos').reshape(-1, 3) / 65535 * H['size'] + np.array(H['min']); names = [b['name'] for b in H['bones']]; at = {b['name']: np.array(b['at']) for b in H['bones']}; col = {n: i for i, n in enumerate(names)}
    b = Body(Rig('body-grip-' + sex, ROOT / '.sources/talktofit/data/rigs')); p = b.p; hips = p['hips']
    up = lambda X: np.stack([X[:, 0], X[:, 2], -X[:, 1]], 1).astype(float)
    V0, heads = up(ALL[name + '/v']), up(ALL[name + '/h']); F = ALL['f'].astype(int)
    # --- the skin alone: eyes, teeth and tongue are separate pieces
    root = np.arange(len(V0))
    while True:
        low = np.minimum.reduce([root[F[:, 0]], root[F[:, 1]], root[F[:, 2]]]); new = root.copy()
        for c in range(3): np.minimum.at(new, F[:, c], low)
        new = new[new]
        if (new == root).all(): break
        root = new
    keep = root == np.bincount(root).argmax(); F = F[keep[F].all(1)]; number = np.cumsum(keep) - 1; F = number[F]
    I, W0 = ALL['i'][keep], ALL['w'][keep].astype(float); groups = [group(n) for n in LABELS]; kinds = sorted(set(groups)); G = np.zeros((keep.sum(), len(kinds)))
    for c in range(I.shape[1]): np.add.at(G, (np.arange(len(I)), [kinds.index(groups[i]) for i in I[:, c]]), W0[:, c])
    G /= G.sum(1, keepdims=True); g = {k: G[:, i] for i, k in enumerate(kinds)}
    h = {n: heads[i] for i, n in enumerate(LABELS)}; far = lambda *n: sum(np.linalg.norm(h[a] - h[c]) for a, c in zip(n, n[1:]))
    S = (np.linalg.norm(p['hipL'] - p['kneeL']) + np.linalg.norm(p['kneeL'] - p['ankleL'])) / far('upperleg01.R', 'lowerleg01.R', 'foot.R')
    mid = (h['upperleg01.R'] + h['upperleg01.L']) / 2; e = lambda x: (x - mid) * S + hips
    X = e(V0[keep]); q = {k: e(v) for k, v in h.items()}
    # --- trunk, neck and head: same width, heights and depth shifted so that the shoulders and the neck meet
    sy, ny, top = q['upperarm01.R'][1], q['neck01'][1], X[:, 1].max(); ys = [hips[1] - .4, hips[1], sy, ny, top]; yt = [hips[1] - .4, hips[1], p['shoulderL'][1], p['neck'][1], p['neck'][1] + top - ny]
    zs = [hips[1], sy, ny]; dz = [0, .5 * (p['shoulderL'][2] - q['upperarm01.R'][2]) + .5 * (p['neck'][2] - q['neck01'][2]), p['neck'][2] - q['neck01'][2]]
    trunk = lambda X: np.stack([X[:, 0], np.interp(X[:, 1], ys, yt), X[:, 2] + np.interp(X[:, 1], zs, dz)], 1)
    def seg(a0, a1, f0, t0, t1, f1, twist=None):
        d0, d1 = a1 - a0, t1 - t0; u = unit(d0); k = np.linalg.norm(d1) / np.linalg.norm(d0); A = turn(d0, f0, d1, f1) @ (np.eye(3) + np.outer(u, u) * (k - 1)); axis = unit(d1)
        def go(X):
            r = (X - a0) @ A.T
            if twist is not None:            # the palm turns forward little by little between elbow and wrist
                a = twist * smooth((X - a0) @ u / np.linalg.norm(d0), 0, 1)[:, None]; r = r * np.cos(a) + np.cross(axis, r) * np.sin(a) + axis * (r @ axis)[:, None] * (1 - np.cos(a))
            return r + t0
        return go
    M = {'trunk': trunk, 'neck': trunk, 'head': trunk}; fingers = {}
    for r, k in side.items():
        s = big[r]; o = '_' + r
        M['thigh' + o] = seg(q['upperleg01' + s], q['lowerleg01' + s], Z, p['hip' + k], p['knee' + k], Z); M['shin' + o] = seg(q['lowerleg01' + s], q['foot' + s], Z, p['knee' + k], p['ankle' + k], Z)
        ball = np.mean([q[f'toe{i}-1{s}'] for i in (1, 2, 3)], 0) - q['foot' + s]; goal = at['toes' + o] - p['ankle' + k]; mine = g['foot' + o] + g['toes' + o] > .6; sole = X[mine][:, 1].min()
        flat = lambda v: np.array([v[0], 0, v[2]]); long = np.linalg.norm(flat(goal)) / np.linalg.norm(flat(ball)); R = turn(flat(ball), Y, flat(goal), Y)
        A = np.diag([min(long, 1.12), (p['ankle' + k][1] - .002) / (q['foot' + s][1] - sole), long]) @ R; M['foot' + o] = M['toes' + o] = (lambda A, c, t: lambda X: (X - c) @ A.T + t)(A, q['foot' + s], p['ankle' + k])
        sh, el, wr = q['upperarm01' + s], q['lowerarm01' + s], q['wrist' + s]; hinge = np.cross(el - sh, wr - el); hinge = unit(hinge) * (1 if hinge @ np.array([1, 0, 0]) < 0 else -1); M['upper_arm' + o] = seg(sh, el, np.cross(hinge, el - sh), p['shoulder' + k], p['elbow' + k], Z)
        along, across = q['finger3-1' + s] - wr, q['finger2-1' + s] - q['finger5-1' + s]; palm = np.cross(across, along) * (1 if r == 'r' else -1); gr = p['gripR' + k]
        size = np.linalg.norm(at['middle_01' + o] - at['hand' + o]) / np.linalg.norm(along); R = turn(along, palm, gr[:, 1], Z) * size; M['hand' + o] = (lambda A, c, t: lambda X: (X - c) @ A.T + t)(R, wr, p['wrist' + k])
        front = np.cross(hinge, wr - el); fore = seg(el, wr, front, p['elbow' + k], p['wrist' + k], Z); d = unit(p['wrist' + k] - p['elbow' + k]); flat2 = lambda v: unit(v - d * (v @ d))
        now, want = flat2(fore(np.stack([wr + unit(palm) * .01]))[0] - p['wrist' + k]), flat2(R @ palm); M['forearm' + o] = seg(el, wr, front, p['elbow' + k], p['wrist' + k], Z, float(np.arctan2(np.cross(now, want) @ d, now @ want)))
        base = trunk(sh[None])[0]; move = p['shoulder' + k] - base; root_x, end_x = abs(q['clavicle' + s][0]), abs(sh[0]); M['scapula' + o] = (lambda m: lambda X: trunk(X) + m)(move); M['clavicle' + o] = (lambda m, a, z: lambda X: trunk(X) + m * np.clip((abs(X[:, :1]) - a) / (z - a), 0, 1))(move, root_x, end_x)
        for i, f in enumerate(('thumb', 'index', 'middle', 'ring', 'little'), 1):
            pts = [M['hand' + o](q[f'finger{i}-{j}{s}'][None])[0] for j in (1, 2, 3)]
            for j in (1, 2, 3): M[f'{f}_0{j}{o}'] = M['hand' + o]; way = unit(pts[min(j, 2)] - pts[min(j, 2) - 1]); fingers[f'{f}_0{j}{o}'] = (pts[j - 1], unit(np.cross(way, unit(R @ palm))) if f != 'thumb' else None)
        print(name, k, 'scale', round(S, 3), 'hand', round(size, 3), 'foot', round(long, 3), 'shoulder moved by', np.round(move, 3))
    V = sum(G[:, [i]] * M[k](X) for i, k in enumerate(kinds))
    # --- no face: the smooth head of the anatomical body, reached from its centre in every direction
    face = g['head']; Ecell = get('cell'); skull = EV[Ecell == next(s['cell'] for s in H['structures'] if s['id'] == 'head')]; c = (skull.min(0) + skull.max(0)) / 2
    er = skull - c; en = np.linalg.norm(er, axis=1); ways = cKDTree(er / en[:, None]); t = smooth(face, .35, .95)[:, None]; A = ring(F, len(V))
    def out(P): r = P - c; u = r / np.linalg.norm(r, axis=1, keepdims=True); d, i = ways.query(u, 12); wide = np.maximum(d, .05) ** -2.; return c + u * ((en[i] * wide).sum(1) / wide.sum(1))[:, None]
    for _ in range(10): V = V * (1 - t) + out(V) * t; V = V + .6 * smooth(face, .9, 1)[:, None] * (A @ V - V)       # lips and eyelids flatten
    V = V * (1 - t) + out(V) * t; n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); F = F[~((face[F].min(1) > .97) & ((n * (V[F].mean(1) - c)).sum(1) <= 0))]   # nor the inside of the mouth
    A = ring(F, len(V)); t = smooth(face + g['neck'], .5, 1)[:, None] * (1 - smooth(face, .97, 1))[:, None]
    for _ in range(14): V = V + .5 * t * (A @ V - V)                                   # no fold between jaw and neck
    # --- which bone moves which point
    N = len(V); W = np.zeros((N, len(names))); rest = np.zeros(N)
    def chain(bones, place, weight):
        """Shares a weight between two bones of a row; place runs from 0 to the last one."""
        i = np.clip(place.astype(int), 0, len(bones) - 2); f = np.clip(place - i, 0, 1); ids = np.array([col[b] for b in bones]); np.add.at(W, (np.arange(N), ids[i]), weight * (1 - f)); np.add.at(W, (np.arange(N), ids[i + 1]), weight * f)
    y0, y1 = at['spine_01'][1] - .01, at['spine_05'][1] + .02; steps = [0, *(b['mix'][2] for b in H['bones'] if b['name'].startswith('spine'))]; high = np.interp(np.clip((V[:, 1] - y0) / (y1 - y0) + .10, 0, 1), steps, np.arange(6))
    body_ = ['pelvis', *(f'spine_0{i}' for i in range(1, 6))]
    for r in 'rl':
        o = '_' + r; own = sum(g[k + o] for k in ('upper_arm', 'forearm', 'hand')) + sum(g[k] for k in kinds if k.endswith(o) and k[:5] in ('thumb', 'index', 'middl', 'ring_', 'littl'))
        blade = g['scapula' + o] + g['clavicle' + o]; m = g['upper_arm' + o]; share = m / np.maximum(1e-9, m + blade + g['trunk']); part = np.where(own > .999, 1, share); soft = m * (part < .999)
        chain(['scapula' + o, 'upper_arm_ease1' + o, 'upper_arm_ease2' + o, 'upper_arm' + o], part * 3, m); W[:, col['scapula' + o]] += g['scapula' + o]; W[:, col['clavicle' + o]] += g['clavicle' + o]
        m = g['forearm' + o]; d = p['wrist' + side[r]] - p['elbow' + side[r]]; along = np.clip((V - p['elbow' + side[r]]) @ d / (d @ d), 0, 1); near = m / np.maximum(1e-9, m + g['upper_arm' + o]); bent = np.clip(near * 2, 0, 2)
        elbow = np.where(near < .999, m, 0); chain(['upper_arm' + o, 'forearm_ease1' + o, 'forearm' + o], bent, elbow); chain(['forearm' + o, 'radius_ease1' + o, 'radius_ease2' + o, 'radius' + o], along * 3, m - elbow); W[:, col['hand' + o]] += g['hand' + o]
        for k in kinds:
            if k.endswith(o) and k.split('_')[0] in ('thumb', 'index', 'middle', 'ring', 'little'): W[:, col[k]] += g[k]
        m = g['thigh' + o]; share = m / np.maximum(1e-9, m + g['trunk']); chain(['pelvis', 'thigh_ease1' + o, 'thigh_ease2' + o, 'thigh' + o], share * 3, m)
        m = g['shin' + o]; share = m / np.maximum(1e-9, m + g['thigh' + o]); chain(['thigh' + o, 'shin_ease1' + o, 'shin' + o], share * 2, m); W[:, col['foot' + o]] += g['foot' + o]; W[:, col['toes' + o]] += g['toes' + o]
    chain(body_, high, g['trunk']); chain(['spine_05', 'neck_01', 'neck_02', 'head'], np.interp(V[:, 1], [p['neck'][1] - .03, at['neck_01'][1], at['neck_02'][1], at['head'][1]], [0, 1, 2, 3]), g['neck']); W[:, col['head']] += g['head']
    # --- clothes: a shirt with short sleeves and shorts
    waist = hips[1] + .075; arm = sum(g['upper_arm' + o] * smooth(np.linalg.norm(V - p['shoulder' + side[o[1]]], axis=1), .10, .22) + g['forearm' + o] * 2 + g['hand' + o] * 2 for o in ('_r', '_l')) + sum(g[k] * 2 for k in kinds if k[:5] in ('thumb', 'index', 'middl', 'ring_', 'littl'))
    leg = sum(g['thigh' + o] * np.clip((p['hipL'][1] - V[:, 1]) / (p['hipL'][1] - p['kneeL'][1]), 0, 1) + (g['shin' + o] + g['foot' + o] + g['toes' + o]) * 2 for o in ('_r', '_l'))
    V, W, extra, F2 = split(V, W, np.stack([arm, leg, g['neck'] + 2 * g['head'], g['head']], 1), F); A = ring(F2, len(V)); arm, leg, neck, face = extra.T
    shirt = (V[:, 1] >= waist) & (arm < .5) & (neck < .42) & (leg < .2); shorts = (V[:, 1] < waist) & (leg < .55) & (arm < .5); cloth = (shirt | shorts).astype(float); edge = cloth.copy()
    for _ in range(3): edge = .5 * edge + .5 * (A @ edge)
    for i in range(24):                      # cloth hides small shapes; skin only loses its facets
        d = A @ V - V; V = V + d * (.5 * edge + .25 * (i < 2) * (1 - edge))[:, None]
        if i % 2: V = V - (A @ d) * (.34 * edge)[:, None]
    V = V + normals(V, F2) * (.007 * edge)[:, None]; nor = normals(V, F2)
    bone_n = get('nor').reshape(-1, 3)[Ecell == next(s['cell'] for s in H['structures'] if s['id'] == 'head')] / 127; r = V - c; d, i = ways.query(r / np.linalg.norm(r, axis=1, keepdims=True), 12); wide = np.maximum(d, .05) ** -2.
    t = smooth(face, .6, .97)[:, None]; nor = nor * (1 - t) + (bone_n[i] * wide[:, :, None]).sum(1) / wide.sum(1, keepdims=True) * t; nor /= np.linalg.norm(nor, axis=1, keepdims=True)
    # --- zones: the nearest muscle of the anatomical body, limb by limb
    Ej, Ew, cell = get('joints').reshape(-1, 4), get('weights').reshape(-1, 4), get('cell'); own = [names[j] for j in Ej[np.arange(len(Ej)), Ew.argmax(1)]]; mine = [names[i] for i in W.argmax(1)]
    ARM, LEG = ('upper_arm', 'forearm', 'radius', 'hand', 'thumb', 'index', 'middle', 'ring', 'little'), ('thigh', 'shin', 'foot', 'toes')
    limb = lambda n: ('arm' if n.startswith(ARM) else 'leg' if n.startswith(LEG) else 'trunk') + (n[-2:] if n.startswith(ARM + LEG) else ''); El, Ml = np.array([limb(n) for n in own]), np.array([limb(n) for n in mine]); layer = np.full(max(cell.max(), 511) + 1, 'x', object)
    for s in H['structures']: layer[s['cell']] = s['layer']
    for c_, *_ in H['patches']: layer[c_] = 'muscles'
    skin = next(s['cell'] for s in H['structures'] if s['layer'] == 'shell'); kind = np.array([{'muscles': 1, 'x': 1, 'shell': 2}.get(layer[c_], 0) for c_ in cell]); zone = np.full(len(V), skin)
    for l in sorted(set(Ml)):
        o = l[-2:]; near = {'trunk': np.isin(El, ['trunk']) | (np.isin(El, ['arm_r', 'arm_l']) & (EV[:, 1] > p['shoulderL'][1] - .06)) | (np.isin(El, ['leg_r', 'leg_l']) & (EV[:, 1] > p['hipL'][1] - .10))}.get(l, (El == l) | ((El == 'trunk') & (np.sign(EV[:, 0]) == (-1 if o == '_r' else 1))))
        m = np.flatnonzero(Ml == l); flesh, hard = (np.flatnonzero(near & (kind == x)) for x in (1, 0)); P = V[m] + nor[m] * (.035 if l == 'trunk' else .015); d, i = cKDTree(EV[flesh]).query(P); d2, _ = cKDTree(EV[hard]).query(P)     # from outside: deep muscles do not count
        zone[m] = np.where(d < d2 + (.045 if l == 'trunk' else .018), cell[flesh[i]], skin)     # a thin tendon or a rib does not cut a muscle in two
    zone[neck > 1.2] = skin; seen, z = np.unique(zone, return_inverse=True); vote = coo_matrix((np.ones(len(V)), (np.arange(len(V)), z)), (len(V), len(seen))).toarray()
    for _ in range(36): vote = .3 * vote + .7 * (A @ vote)
    # Each triangle has one zone and one cloth: points on a border are doubled, so that the border is clean.
    wear = np.stack([1. - shirt - shorts, shirt, shorts], 1).astype(float)
    for _ in range(4): wear = .4 * wear + .6 * (A @ wear)
    tri = lambda f: (f[F2[:, 0]] + f[F2[:, 1]] + f[F2[:, 2]]).argmax(1); kind_ = tri(vote) * 3 + tri(wear); key = (F2.astype(np.int64) * 3 * len(seen) + kind_[:, None]).reshape(-1); u, back = np.unique(key, return_inverse=True)
    old, kind_ = u // (3 * len(seen)), u % (3 * len(seen)); V, W, nor, neck, F2 = V[old], W[old], nor[old], neck[old], back.reshape(-1, 3); zone, shade = seen[kind_ // 3], np.array([1., SHIRT, SHORTS])[kind_ % 3]; mine = [mine[i] for i in old]
    # --- write
    flat = Body(Rig('body-palm-flat-' + sex, ROOT / '.sources/talktofit/data/rigs')); drop = {}; dom = np.array(mine)
    for r, k in side.items():
        o = '_' + r; n = p['gripR' + k][:, 2]; thick = np.percentile((V[dom == 'hand' + o] - p['wrist' + k]) @ n, 98); R = turn(flat.p['gripR' + k][:, 1], n, Z, -Y); theirs = flat.lay(k, R, 0, 0)[1] - (R @ (flat.p['grip' + k] - flat.p['wrist' + k]))[1]; drop[k] = round(float(theirs - thick), 4)
    bones = [{**b_, 'at': np.round(fingers[b_['name']][0], 5).tolist(), **({'axis': np.round(fingers[b_['name']][1], 5).tolist()} if fingers[b_['name']][1] is not None else {})} if b_['name'] in fingers else b_ for b_ in H['bones']]
    order = np.argsort(-W, 1)[:, :4]; w4 = np.take_along_axis(W, order, 1); w8 = np.round(w4 / w4.sum(1, keepdims=True) * 255).astype(int); w8[:, 0] += 255 - w8.sum(1); lo, hi = V.min(0), V.max(0); size = float((hi - lo).max())
    raw = {'pos': np.round((V - lo) / size * 65535).astype('<u2'), 'nor': np.round(nor * 127).astype('i1'), 'cell': zone.astype('<u2'), 'shade': np.round(shade * 255).astype('u1'), 'joints': order.astype('u1'), 'weights': w8.astype('u1'), 'index': F2.reshape(-1).astype('<u4')}
    head = {**H, 'body': name, 'kind': 'smooth', 'min': np.round(lo, 6).tolist(), 'size': size, 'count': len(V), 'layers': [['shell', 0, F2.size]], 'bones': bones, 'hands': {k: {**H['hands'][k], 'drop': drop[k]} for k in 'LR'}, 'arrays': {},
            'attribution': 'Shape made with Anny (Naver, code Apache 2.0, shapes from MakeHuman, CC0). Muscle zones and joints from: ' + H['attribution']}
    blob = b''
    for k, x in raw.items(): blob += b'\0' * (-len(blob) % 4); head['arrays'][k] = [len(blob), x.dtype.str, x.size]; blob += x.tobytes()
    (OUT / (name + '.json')).write_text(json.dumps(head)); (OUT / (name + '.bin')).write_bytes(blob); print(name, len(V), 'points; floor', round(V[:, 1].min(), 4), 'top', round(V[:, 1].max(), 4), 'girth', np.round(np.ptp(V[(abs(V[:, 1] - 1.1) < .02) & (abs(V[:, 0]) < .3)], 0), 3), 'drop', drop)

for name in sys.argv[3:] or sorted({k.split('/')[0] for k in ALL.files if k.endswith('/v')}): make(name)
