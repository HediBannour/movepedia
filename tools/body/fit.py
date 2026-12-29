"""Fits the anatomical model (human-muscle-rig, CC BY 4.0) to the joints of the movements, once.

The movements are stored as turns of 19 segments away from a rest pose. Here every bone of the anatomical model is moved, turned and
slightly scaled so that its joints coincide with the joints of that rest pose. Feet and hands then land exactly where the movement puts them.

usage: python3 tools/body/fit.py male|female <out folder>       writes <sex>.json + <sex>.bin (raw, see encode.mjs)
"""
import json, sys
from pathlib import Path
import numpy as np
ROOT = Path(__file__).resolve().parents[2]
sys.path[:0] = [str(ROOT / 'tools/body'), str(ROOT / 'tools/motion/engine')]
from glb import Glb; from rig import Rig; from body import Body, turn, unit       # noqa: E402
SRC = {'male': ('.sources/rig/dist/human-muscle-rig.glb', '.sources/rig/x/human-muscle-rig-male-1.1.1/human-muscle-rig.json'),
       'female': ('.sources/rig/dist/human-muscle-rig.female.glb', '.sources/rig/fem/human-muscle-rig-female-1.1.1/human-muscle-rig.female.json')}
Z = np.array([0, 0, 1.]); Y = np.array([0, 1., 0])
sex, out = sys.argv[1], Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
b = Body(Rig('body-grip-' + sex, ROOT / '.sources/talktofit/data/rigs')); p = {k: v - 0 for k, v in b.p.items()}; hips = p['hips']
G = Glb(ROOT / SRC[sex][0]); META = json.load(open(ROOT / SRC[sex][1])); joint = {j['name']: j for j in META['joints']}; pos = {n: np.array(j['position']) for n, j in joint.items()}
prims = G.g['meshes'][0]['primitives']; cat = lambda k: np.concatenate([G.acc(q['attributes'][k]) for q in prims])
P, N, UV, J, W = (cat(k) for k in ('POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0')); names = [G.g['nodes'][i]['name'] for i in G.g['skins'][0]['joints']]
index = []; base = 0; layers = []
for q in prims: i = G.acc(q['indices']).astype(int) + base; layers.append([q['extras']['layer'], sum(len(x) for x in index), len(i)]); index.append(i); base += len(G.acc(q['attributes']['POSITION']))
index = np.concatenate(index)
side = {'r': 'L', 'l': 'R'}                                       # the anatomical right is the negative x of the movements
dist = lambda q, *n: sum(np.linalg.norm(q[a] - q[c]) for a, c in zip(n, n[1:]))
S = dist(p, 'hipL', 'kneeL', 'ankleL') / dist(pos, 'thigh_r', 'shin_r', 'foot_r'); mid = (pos['thigh_r'] + pos['thigh_l']) / 2
e = lambda x: (x - mid) * S + hips                                 # same size, hips together

# --- trunk, neck and head: one smooth map from the cross sections of both bodies
own = np.array(b.rig.joints)[b.rig.weight.argmax(1)]; dom = np.array(names)[J[np.arange(len(J)), W.argmax(1)]]
TB = b.rig.rest[np.isin(own, ['pelvis', 'chest', 'head'])] - hips; EB = e(P[np.array([d.startswith(('pelvis', 'spine', 'neck', 'head', 'clav', 'scap')) for d in dom])]) - hips
neck_e, sh_e = (e(pos['neck_01']) - hips)[1], (e(pos['upper_arm_r']) - hips)[1]; neck_t = (p['neck'] - hips)[1]; sh_t = (p['shoulderL'] - hips)[1]
top_e, top_t = EB[:, 1].max(), TB[:, 1].max(); ky = neck_t / neck_e; sh_mid = max(sh_t, sh_e * ky - .026)
YE = [-.4, 0, .30, sh_e - .09, sh_e, neck_e, top_e, top_e + .2]; YT = [-.4, 0, .30 * ky, (sh_e - .09) * ky - .008, sh_mid, neck_t, top_t, top_t + .2]
def section(X, y): m = (abs(X[:, 1] - y) < .02) & (abs(X[:, 0]) < .05); return X[m, 2].min(), X[m, 2].max()
grid = np.arange(.04, .80, .04); row = []
for y in grid:
    a, c = section(TB, np.interp(y, YE, YT)), section(EB, y); r = np.clip((a[1] - a[0]) / (c[1] - c[0]), .94, 1.14); back = a[0] - c[0] * r; front = a[1] - c[1] * r; row.append((r, .6 * back + .4 * front))
row = np.array(row); ker = np.array([1, 2, 3, 2, 1]) / 9; row = np.stack([np.convolve(np.pad(row[:, i], 2, 'edge'), ker, 'valid') for i in (0, 1)], 1)
def trunk(X):
    q = X - hips; y = np.interp(q[:, 1], YE, YT); r, s = np.interp(q[:, 1], grid, row[:, 0]), np.interp(q[:, 1], grid, row[:, 1]); return np.stack([q[:, 0], y, q[:, 2] * r + s], 1) + hips

# --- limbs: turned from bone to bone, scaled along the bone
def seg(a0, a1, f0, t0, t1, f1, across=1.):
    """A point near the bone a0-a1 (front f0) goes near t0-t1 (front f1)."""
    d0, d1 = a1 - a0, t1 - t0; R = turn(d0, f0, d1, f1); u = unit(d0); k = np.linalg.norm(d1) / np.linalg.norm(d0)
    A = R @ (np.eye(3) * across + np.outer(u, u) * (k - across)); return lambda X: (X - a0) @ A.T + t0
F, pivot, rule = {}, {}, {}
dof = lambda n, k: np.array(joint[n]['dof'][k], float)
for r, k in side.items():
    s = -1 if k == 'L' else 1; q = {n: e(pos[n + '_' + r]) for n in ('thigh', 'shin', 'foot', 'toes', 'scapula', 'clavicle', 'upper_arm', 'forearm', 'radius', 'hand', 'middle_01')}
    knee = dof('shin_' + r, 'flexion'); f = -np.cross(knee, q['shin'] - q['thigh']); F['thigh'] = seg(q['thigh'], q['shin'], f, p['hip' + k], p['knee' + k], Z)
    F['shin'] = seg(q['shin'], q['foot'], -np.cross(knee, q['foot'] - q['shin']), p['knee' + k], p['ankle' + k], Z)
    sole = e(P[dom == 'foot_' + r])[:, 1].min(); fwd = (q['toes'] - q['foot']) * (1, 0, 1); yawed = turn(fwd, Y, np.array([s * .12, 0, 1.]), Y); lift = (p['ankle' + k][1] - .002) / (q['foot'][1] - sole)
    A = np.diag([1.08, lift, 1.17 if sex == 'male' else 1.13]) @ yawed; F['foot'] = (lambda A, c, t: lambda X: (X - c) @ A.T + t)(A, q['foot'], p['ankle' + k])
    elbow = dof('forearm_' + r, 'flexion'); F['upper_arm'] = seg(q['upper_arm'], q['forearm'], np.cross(elbow, q['forearm'] - q['upper_arm']), p['shoulder' + k], p['elbow' + k], Z)
    F['forearm'] = F['radius'] = seg(q['forearm'], q['hand'], np.cross(elbow, q['hand'] - q['forearm']), p['elbow' + k], p['wrist' + k], Z)
    along = q['middle_01'] - q['hand']; palm = np.cross(dof('hand_' + r, 'flexion'), along); gr = p['gripR' + k]; HS = 1.10 if sex == 'male' else 1.04
    R = turn(along, palm, gr[:, 1], Z) * HS; F['hand'] = (lambda A, c, t: lambda X: (X - c) @ A.T + t)(R, q['hand'], p['wrist' + k])
    d = p['shoulder' + k] - trunk(q['upper_arm'][None])[0]; sc, x1 = trunk(q['clavicle'][None])[0], abs(p['shoulder' + k][0]) - .03
    F['scapula'] = (lambda d: lambda X: trunk(X) + d)(d)
    F['clavicle'] = (lambda d, x0, x1: lambda X: trunk(X) + d * np.clip((abs(X[:, :1]) - x0) / (x1 - x0), 0, 1))(d, abs(sc[0]), x1)
    print(sex, k, 'shoulder moved by', np.round(d, 3))
    for n in ('thigh', 'shin', 'foot', 'upper_arm', 'forearm', 'radius', 'hand', 'scapula', 'clavicle'): F[n + '_' + r] = F.pop(n)
    F['toes_' + r] = F['foot_' + r]
    for n in names:
        if n.endswith('_' + r) and n.split('_')[0] in ('index', 'middle', 'ring', 'little', 'thumb'): F[n] = F['hand_' + r]
parents = {j['name']: j.get('parent') for j in META['joints']}
def fit(n, X):
    if n in F: return F[n](X)
    ease = joint[n].get('ease')
    if ease: a = 'scapula_' + n[-1] if n.startswith('upper_arm') else parents[n]; return fit(a, X) * (1 - ease['share']) + fit(ease['of'], X) * ease['share']
    return trunk(X)
E_ = e(P); V = np.zeros_like(P, dtype=float); D = np.zeros((len(P), 3, 3)); eps = 1e-4
for i, n in enumerate(names):
    w = np.where(J == i, W, 0).sum(1); m = w > 0
    if not m.any(): continue
    X = E_[m]; V[m] += w[m, None] * fit(n, X)
    for c in range(3): h = np.zeros(3); h[c] = eps; D[m, :, c] += w[m, None] * (fit(n, X + h) - fit(n, X - h)) / (2 * eps)
nor = np.einsum('nji,nj->ni', np.linalg.inv(D), N); nor /= np.linalg.norm(nor, axis=1, keepdims=True)

# --- how each bone follows the 19 segments
place = {n: (fit(n if n not in joint or not joint[n].get('ease') else joint[n]['ease']['of'], e(pos[n])[None])[0]) for n in names}
axis = lambda n, k: (lambda d: d / np.linalg.norm(d))(fit(n, (e(pos[n]) + dof(n, k) * .01)[None])[0] - fit(n, (e(pos[n]) - dof(n, k) * .01)[None])[0])
bones = []; y0, y1 = place['spine_01'][1] - .01, place['spine_05'][1] + .02
for n in names:
    s = side.get(n[-1], '') if n[-2] == '_' else ''; stem = n[:-2] if s else n; at = np.round(place[n], 5).tolist(); q = {'name': n, 'at': at}
    if stem in ('root', 'pelvis'): q['of'] = 'pelvis'
    elif stem.startswith('spine'): t = float(np.clip((place[n][1] - y0) / (y1 - y0) + .10, 0, 1)); q.update(mix=['pelvis', 'chest', 1. if stem == 'spine_05' else round(t, 4)])
    elif stem.startswith('neck'): q.update(mix=['chest', 'head', 1 / 3 if stem == 'neck_01' else 2 / 3])
    elif stem == 'head': q['of'] = 'head'
    elif '_ease' in stem: j = joint[n]['ease']; of = j['of'][:-2]; seg_ = {'thigh': ('pelvis', 'thigh'), 'shin': ('thigh', 'shin'), 'upper_arm': ('scapula', 'upper'), 'forearm': ('upper', 'ulna'), 'radius': ('ulna', 'radius')}[of]; q.update(mix=[seg_[0] + (s if seg_[0] != 'pelvis' else ''), seg_[1] + s, round(j['share'], 4)])
    elif stem == 'toes': q['toes'] = s; q['axis'] = np.round(axis(n, 'extension'), 5).tolist()
    elif stem.split('_')[0] in ('index', 'middle', 'ring', 'little', 'thumb'): q['finger'] = [s, stem.split('_')[0], int(stem[-1])]; q['axis'] = np.round(axis(n, 'flexion' if 'flexion' in joint[n]['dof'] else list(joint[n]['dof'])[0]), 5).tolist(); q['parent'] = parents[n]
    else: q['of'] = {'thigh': 'thigh', 'shin': 'shin', 'foot': 'foot', 'upper_arm': 'upper', 'forearm': 'ulna', 'radius': 'radius', 'hand': 'hand', 'scapula': 'scapula', 'clavicle': 'clavicle'}[stem] + s
    if stem == 'scapula': q['axis'] = np.round(unit(dof(n, 'upward')), 5).tolist()
    bones.append(q)
# --- a flat hand: this palm is thinner than the palm of the movements, so the hand must come down by the difference
flat = Body(Rig('body-palm-flat-' + sex, ROOT / '.sources/talktofit/data/rigs')); DROP = {}
for r, k in side.items():
    u = p['gripR' + k][:, 2]; m = np.array([names[i] == 'hand_' + r for i in J[np.arange(len(J)), W.argmax(1)]]); mine = np.percentile((V[m] - p['wrist' + k]) @ u, 98)
    R = turn(flat.p['gripR' + k][:, 1], u, Z, -Y); theirs = flat.lay(k, R, 0, 0)[1] - (R @ (flat.p['grip' + k] - flat.p['wrist' + k]))[1]; DROP[k] = round(float(theirs - mine), 4)
print(sex, 'a flat hand comes down by', DROP)
pal = META['palette']; cell = np.minimum((UV[:, 0] * pal['width'] / pal['cellPixels']).astype(int), pal['cells'] - 1) if isinstance(pal['cells'], int) else (UV[:, 0] * pal['width'] / pal['cellPixels']).astype(int)
shade = pal['shadeMin'] + (1 - pal['shadeMin']) * np.clip((UV[:, 1] * pal['height'] - .5) / (pal['rows'] - 1), 0, 1)
order = np.argsort(-W, 1)[:, :4]; w4 = np.take_along_axis(W, order, 1); j4 = np.take_along_axis(J, order, 1); w8 = np.round(w4 / w4.sum(1, keepdims=True) * 255).astype(int); w8[:, 0] += 255 - w8.sum(1)
lo, hi = V.min(0), V.max(0); size = float((hi - lo).max())
raw = {'pos': np.round((V - lo) / size * 65535).astype('<u2'), 'nor': np.round(nor * 127).astype('i1'), 'cell': cell.astype('<u2'), 'shade': np.round(shade * 255).astype('u1'), 'joints': j4.astype('u1'), 'weights': w8.astype('u1'), 'index': index.astype('<u4')}
keep = ('id', 'base', 'cell', 'layer', 'side', 'group', 'names', 'origin')
head = {'body': sex, 'kind': 'anatomy', 'height': b.h, 'min': np.round(lo, 6).tolist(), 'size': size, 'count': len(V), 'layers': layers, 'bones': bones, 'hands': {k: {'at': np.round(p['grip' + k], 6).tolist(), 'R': np.round(p['gripR' + k], 6).tolist(), 'drop': DROP[k]} for k in 'LR'},
        'rest': {k: np.round(v, 6).tolist() for k, v in p.items() if v.shape == (3,)}, 'structures': [{k: s[k] for k in keep if k in s} for s in META['structures']], 'patches': [[q['cell'], q['covering'], q['deep']] for q in META['patches'] if 'full' in q['variants']], 'groups': [{k: g[k] for k in ('id', 'names', 'structures') if k in g} for g in META['groups']],
        'layerColors': {l['id']: l['defaultColor'] for l in META['layers']}, 'attribution': META['attribution'] + ' Proportions modified for Movepedia.', 'license': 'CC-BY-4.0', 'arrays': {}}
blob = b''
for k, x in raw.items(): blob += b'\0' * (-len(blob) % 4); head['arrays'][k] = [len(blob), x.dtype.str, x.size]; blob += x.tobytes()
(out / (sex + '.json')).write_text(json.dumps(head)); (out / (sex + '.bin')).write_bytes(blob)
print(sex, len(V), 'vertices', len(index) // 3, 'triangles', round(len(blob) / 1e6, 1), 'MB raw; floor', round(V[:, 1].min(), 4), 'top', round(V[:, 1].max(), 4), 'cells', cell.min(), cell.max())
