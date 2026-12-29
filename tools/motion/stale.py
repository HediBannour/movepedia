"""Finds the movements whose file no longer shows what their set describes, after a change of the engine or of a set:
python3 tools/motion/stale.py [id | set:name ...]        nothing: all of them (about half an hour)

Solves the good form of both bodies again and compares it, and the equipment, with data/motions.
Prints one line per difference and ends with the names to give to make.py.  JOBS=8, SEX=male, FAR=1.5 (centimetres)
WRONG=1 also solves every mistake again (three times as long).
"""
import gzip, json, os, struct, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[1]; sys.path.insert(0, str(HERE / 'engine')); sys.path.insert(0, str(HERE)); os.chdir(HERE / 'engine')
import numpy as np
import build, lib, mistakes
from body import V
from pack import JOINTS

FAR = float(os.environ.get('FAR', 1.5)) / 100

def film(name, sex):
    raw = gzip.decompress((ROOT / f'data/motions/{sex[0]}/{name}.mvm').read_bytes()); n = struct.unpack('<I', raw[4:8])[0]; h = json.loads(raw[8:8 + n])
    def track(key):
        at, rows, cols = h['layout'][key]; size = rows * cols; b = np.frombuffer(raw, 'u1', 2 * size, 8 + n + at).reshape(2, -1).T
        return np.cumsum(np.frombuffer(b.tobytes(), '<i2').reshape(cols, rows).T.astype(np.int64), 0).astype('<i2').astype(float)
    return h, track

def turns(q):
    q = q / np.linalg.norm(q, axis=-1, keepdims=True); x, y, z, w = np.moveaxis(q, -1, 0)
    return np.stack([np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], -1), np.stack([2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], -1), np.stack([2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], -1)], -2)

def points(p, R, hips, shift):
    """Joints, toes, heels and fingers of the plain body, from the turns of its parts."""
    at = lambda j, a, b, c: c + np.einsum('tij,j->ti', R[JOINTS.index(j)], p[b] - p[a] if isinstance(b, str) else b); out = {'hips': hips}
    waist = at('pelvis', 'hips', 'waist', hips); out['neck'] = at('chest', 'waist', 'neck', waist); out['head'] = at('head', '', V(0, .20, .05), out['neck'])
    for i, k in enumerate('LR'):
        hip = at('pelvis', 'hips', 'hip' + k, hips); out['knee' + k] = at('thigh' + k, 'hip' + k, 'knee' + k, hip); out['ankle' + k] = at('shin' + k, 'knee' + k, 'ankle' + k, out['knee' + k]); out['toes' + k] = at('foot' + k, '', V(0, -.06, .20), out['ankle' + k])
        sh = waist + np.einsum('tij,tj->ti', R[1], p['shoulder' + k] - p['waist'] + shift[:, 3 * i:3 * i + 3]); out['elbow' + k] = at('upper' + k, 'shoulder' + k, 'elbow' + k, sh); out['wrist' + k] = at('fore0' + k, 'elbow' + k, 'wrist' + k, out['elbow' + k]); out['fingers' + k] = at('grip' + k, 'wrist' + k, 'grip' + k, out['wrist' + k]) if 'grip' + k in p else out['wrist' + k]
    return out

def before(b, h, track, form, poses):
    """Where the points of the body are in the file, at each pose."""
    rows = h['layout'][form + '.q'][1]; t = np.linspace(0, rows - 1, poses + 1); lo = np.floor(t).astype(int).clip(0, rows - 2); w = (t - lo)[:, None]; q = track(form + '.q').reshape(rows, 19, 4)
    two = [points(b.p, np.moveaxis(turns(q[r]), 1, 0), track(form + '.p')[r] / 5000, track(form + '.s')[r] / 5000) for r in (lo, lo + 1)]; return {k: two[0][k] * (1 - w) + two[1][k] * w for k in two[0]}

def after(b, M):
    """The same points, from the poses that were just solved."""
    J = b.rig.joints; own = {j: M[:, J.index(j), :, :3] @ b.p['gripR' + j[-1]].T if j[:4] == 'grip' else M[:, J.index(j), :, :3] for j in JOINTS}
    C = own['chest']; at = lambda j, p: np.einsum('tij,j->ti', M[:, J.index(j), :, :3], p) + M[:, J.index(j), :, 3]
    return points(b.p, np.stack([own[j] for j in JOINTS]), at('pelvis', b.p['hips']), np.concatenate([np.einsum('tji,tj->ti', C, at('upper' + k, b.p['shoulder' + k]) - at('chest', b.p['shoulder' + k])) for k in 'LR'], 1))

def apart(old, new, slide):
    far = {k: np.linalg.norm(old[k] - new[k] - np.array([0, 0, slide]), axis=1) for k in new}; k = max(far, key=lambda k: far[k].max()); return k, far[k].max(), far[k].argmax() / (len(far[k]) - 1)

def look(job):
    name, sex = job; ex = next(e for e in lib.ALL if e['id'] == name)
    try:
        h, track = film(name, sex); b = build.body(ex['rig'], sex)[0]; b.stands = {}; live, POSES = build.good_form(b, ex); gear = build.equip(b, ex, live); head, extra = gear.arrays()
    except Exception as e: return name, sex, f'{type(e).__name__} {e}'
    rows = h['layout']['good.q'][1]; t = np.linspace(0, rows - 1, POSES + 1); lo = np.floor(t).astype(int).clip(0, rows - 2); w = (t - lo)[:, None]; pick = lambda a: a[lo] * (1 - w) + a[lo + 1] * w
    old, new = before(b, h, track, 'good', POSES), after(b, live[0]); slide = np.mean([(old[k] - new[k])[:, 2] for k in new]); k, far, when = apart(old, new, slide); notes = [f'{k} {100 * far:.0f} cm at {when:.2f}'] if far > FAR else []
    shown = mistakes.of(ex)
    if sorted(m[0] for m in shown) != sorted(x for x in h['forms'] if x != 'good'): notes.append('other mistakes')
    elif os.environ.get('WRONG'):
        for m in shown:
            if m[4] is None: continue
            n = POSES if len(ex['spec']['keys']) > 5 or ex['spec']['modes'].get('timed') else max(18, round(POSES * .6)); wrong = build.solve(b, ex, mistakes.spoil(b, ex, m), n); k, far, when = apart(before(b, h, track, m[0], n), after(b, wrong[0]), slide)
            if far > FAR: notes.append(f'{m[0]}: {k} {100 * far:.0f} cm at {when:.2f}')
    if [p[:3] for p in head.get('parts', [])] != [p[:3] for p in h.get('parts', [])] or head.get('rigid', []) != h.get('rigid', []) or [p[0] for p in head.get('pieces', [])] != [p[0] for p in h.get('pieces', [])]: notes.append('other equipment')
    else:
        d = [abs(np.array(a[1:4]) + V(0, 0, slide) - np.array(c[1:4])).max() for a, c in zip(head.get('pieces', []), h.get('pieces', []))] + [abs(np.array(a[4:10]) + np.array([0, 0, slide] * 2) - np.array(c[4:10])).max() for a, c in zip(head.get('parts', []), h.get('parts', [])) if len(a) > 4]
        for key, n in (('Parts', 6), ('Rigid', 7)):
            if 'good' + key in extra and 'good.' + key.lower() in h['layout']:
                a = np.asarray(extra['good' + key], float).reshape(POSES + 1, -1, n)[:, :, :3 if n == 7 else 6]; c = pick(track('good.' + key.lower())).reshape(POSES + 1, -1, n)[:, :, :a.shape[2]] / 5000; a = a + np.array([0, 0, slide] * (a.shape[2] // 3)); seen = abs(a) < 6
                d.append((abs(a - c) * seen).max())
        if d and max(d) > FAR: notes.append(f'equipment {100 * max(d):.0f} cm')
    if gear.mesh.v:
        v = np.concatenate(gear.mesh.v) + V(0, 0, slide); f = ROOT / 'data/equipment' / (h.get('stationary', '') + '.mvb')
        if not f.exists(): notes.append('no built equipment')
        else:
            raw = gzip.decompress(f.read_bytes()); n = struct.unpack('<I', raw[4:8])[0]; m = json.loads(raw[8:8 + n]); off = max(abs(v.min(0) - np.array(m['min'])).max(), abs(np.ptp(v, axis=0).max() - m['size']))
            if off > FAR: notes.append(f'built equipment {100 * off:.0f} cm')
    return name, sex, ', '.join(notes)

def main():
    want = sys.argv[1:]; ids = [e['id'] for e in lib.ALL if not want or e['id'] in want or 'set:' + e['set'] in want]; old = []
    with ProcessPoolExecutor(int(os.environ.get('JOBS', 8))) as pool:
        for name, sex, note in pool.map(look, [(i, s) for i in ids for s in os.environ.get('SEX', 'male female').split()], chunksize=4):
            if note: print(f'{name} {sex}: {note}', flush=True); old.append(name)
    print(len(dict.fromkeys(old)), 'of', len(ids), 'to build again'); print(' '.join(dict.fromkeys(old)))

if __name__ == '__main__': main()
