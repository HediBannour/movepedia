"""Packs TTF1 clips (TalktoFit 3D, MIT) into Movepedia motion files (MVM1).

usage: python3 tools/motion/pack.py <clips folder> <output folder> [id ...]

MVM1, gzip compressed: "MVM1", uint32 header length, JSON header, payload of int16 arrays.
Every array is stored as differences over time, channel after channel, low bytes before high bytes.
  q     19 joints x 4   rotation from the rest pose, 1/32767
  p     3               middle between the hips, 1/5000 m
  s     2 x 3           shift of the shoulders (L, R) in the axes of the chest, 1/5000 m
  grasp 2               how far the hands are closed (L, R), 1/32767, only where flat hands also take hold of something
  bar   3, parts 6 x n  1/5000 m;  rigid 7 x n: position 1/5000 m, turn 1/32767
packages/player/settle/settle.ts then adds what feet, hands and the rest of the body lie on.
"""
import gzip, json, multiprocessing as mp, struct, sys
from pathlib import Path
import numpy as np
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools/motion/engine'))
from rig import Rig            # noqa: E402
from body import Body          # noqa: E402

JOINTS = ['pelvis', 'chest', 'head'] + [n + s for s in 'LR' for n in ('thigh', 'shin', 'foot', 'upper', 'fore0', 'fore1', 'fore2', 'grip')]
PARENT = {'chest': ('pelvis', 'waist'), 'head': ('chest', 'neck')}
for s in 'LR':
    PARENT.update({'thigh' + s: ('pelvis', 'hip' + s), 'shin' + s: ('thigh' + s, 'knee' + s), 'foot' + s: ('shin' + s, 'ankle' + s), 'upper' + s: ('chest', 'shoulder' + s)})
LEN, ROT = 5000, 32767
BODIES = {}

def body(rig):
    if rig not in BODIES: BODIES[rig] = Body(Rig(rig, ROOT / '.sources/talktofit/data/rigs'))
    return BODIES[rig]

def quaternions(M):
    m = M.reshape(-1, 3, 3); K = np.zeros((len(m), 4, 4)); g = lambda i, j: m[:, i, j]
    K[:, 0, 0] = g(0, 0) - g(1, 1) - g(2, 2); K[:, 1, 1] = g(1, 1) - g(0, 0) - g(2, 2); K[:, 2, 2] = g(2, 2) - g(0, 0) - g(1, 1); K[:, 3, 3] = g(0, 0) + g(1, 1) + g(2, 2)
    for a, b, v in ((0, 1, g(0, 1) + g(1, 0)), (0, 2, g(0, 2) + g(2, 0)), (1, 2, g(1, 2) + g(2, 1)), (0, 3, g(2, 1) - g(1, 2)), (1, 3, g(0, 2) - g(2, 0)), (2, 3, g(1, 0) - g(0, 1))): K[:, a, b] = K[:, b, a] = v
    return np.linalg.eigh(K)[1][:, :, 3]

def smooth_signs(q):
    for t in range(1, len(q)): s = (q[t] * q[t - 1]).sum(-1) < 0; q[t][s] *= -1
    return q

def encode(x):
    x = np.asarray(x); x = x.reshape(len(x), -1); assert abs(x).max(initial=0) <= 32767, 'out of range'
    d = np.diff(x.astype('<i2'), axis=0, prepend=np.zeros((1, x.shape[1]), '<i2')).T.astype('<i2')
    return np.frombuffer(d.tobytes(), 'u1').reshape(-1, 2).T.tobytes()

def read(path):
    raw = path.read_bytes(); n = struct.unpack('<I', raw[4:8])[0]; h = json.loads(raw[8:n])
    return h, lambda k: np.frombuffer(raw[n:], '<f4', h['layout'][k][1] // 4, h['layout'][k][0]).astype(float)

def pack(path):
    h, arr = read(path); name, sex = path.stem.rsplit('-', 1); b = body(h['rig']); names = b.rig.joints; ix = [names.index(j) for j in JOINTS]
    head = {'v': 1, 'id': name, 'sex': sex, 'hand': h['rig'].replace('body-', '').replace('-' + sex, ''), 'fps': h['fps'], 'forms': h['paths']}
    for k in ('prop', 'propJoints', 'stationary', 'pieces', 'rigid', 'parts', 'water', 'camera', 'guides', 'bounds', 'shadows'):
        if h.get(k): head[k] = h[k]
    layout, blob, worst = {}, b'', 0.
    def add(key, x, scale):
        nonlocal blob
        x = np.asarray(x); x = x.reshape(len(x), -1); e = encode(np.round(x * scale)); layout[key] = [len(blob), len(x), x.shape[1]]; blob += e
    depth = arr('depth'); add('depth', depth[:, None], ROT)
    moving = sum(len(p) == 4 for p in h.get('parts', []))
    for key in dict.fromkeys(h['paths'].values()):
        a = arr(key).reshape(-1, len(names), 3, 4)[:, ix]; T = len(a)
        for k in 'LR': a[:, JOINTS.index('grip' + k), :, :3] = a[:, JOINTS.index('grip' + k), :, :3] @ b.p['gripR' + k].T     # like the others: the turn away from the rest pose
        q = smooth_signs(quaternions(a[:, :, :, :3]).reshape(T, 19, 4)); add(key + '.q', q, ROT)
        at = lambda j, p: np.einsum('tij,j->ti', a[:, JOINTS.index(j), :, :3], p) + a[:, JOINTS.index(j), :, 3]
        add(key + '.p', at('pelvis', b.p['hips']), LEN)
        C = a[:, 1, :, :3]; add(key + '.s', np.concatenate([np.einsum('tji,tj->ti', C, at('upper' + k, b.p['shoulder' + k]) - at('chest', b.p['shoulder' + k])) for k in 'LR'], 1), LEN)
        if h.get('prop') and not h.get('propJoints'): add(key + '.bar', arr(key + 'Bar').reshape(T, 3), LEN)
        if key + 'Grasp' in h['layout']: add(key + '.grasp', arr(key + 'Grasp').reshape(T, 2), ROT)
        if moving: add(key + '.parts', arr(key + 'Parts').reshape(T, -1), LEN)
        if h.get('rigid'):
            r = arr(key + 'Rigid').reshape(T, -1, 7); r[:, :, 3:] = smooth_signs(r[:, :, 3:].copy()); r = r * np.array([LEN] * 3 + [ROT] * 4); add(key + '.rigid', r.reshape(T, -1), 1)
    head['layout'] = layout; j = json.dumps(head, separators=(',', ':')).encode(); return name, sex, gzip.compress(b'MVM1' + struct.pack('<I', len(j)) + j + blob, 9, mtime=0)

def job(args):
    path, out = args
    try: name, sex, data = pack(path)
    except AssertionError as e: raise AssertionError(f'{path.stem}: {e}') from None
    f = out / sex[0] / (name + '.mvm'); f.parent.mkdir(parents=True, exist_ok=True); f.write_bytes(data); return len(data)

if __name__ == '__main__':
    src, out, only = Path(sys.argv[1]), Path(sys.argv[2]), set(sys.argv[3:])
    files = [f for f in sorted(src.glob('*.bin')) if not only or f.stem.rsplit('-', 1)[0] in only]
    with mp.get_context('fork').Pool(8) as pool: size = pool.map(job, [(f, out) for f in files], chunksize=16)
    print(len(size), 'files, %.1f MB, median %.1f kB, max %.1f kB' % (sum(size) / 1e6, np.median(size) / 1e3, max(size) / 1e3))
