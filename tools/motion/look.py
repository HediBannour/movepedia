"""A quick look at movements before they are built: python3 tools/motion/look.py out.jpg id,id,… [t,t,…] [size] [columns] [view]

Solves only a few poses on one body and draws them as points: a few seconds for ten movements, no browser.
view: home (the camera of the movement, default), side, front, back, top, or two of them joined with +
id!mistake shows a mistake of the movement: goblet-squat!knees
Prints what is under the floor, and how far the wrists and elbows are bent.  SEX=female, POSES=24, JOBS=6
"""
import os, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from types import SimpleNamespace
START = Path.cwd(); HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE / 'engine')); os.chdir(HERE / 'engine')
import numpy as np
from PIL import Image, ImageDraw
import build, lib, mistakes
from body import unit
from gym import matrix, part, spread, surface

SEX, POSES = os.environ.get('SEX', 'male'), int(os.environ.get('POSES', 24))
VIEWS = dict(side=(-1, .06, .02), other=(1, .06, .02), front=(.02, .06, 1), back=(.02, .06, -1), top=(.02, 1, .02), high=(.6, .8, .7))
LIGHT = unit(np.array([.35, .8, .55]))

def look(job):
    name, times, size, views = job; ident, _, slip = name.partition('!'); ex = next(e for e in lib.ALL if e['id'] == ident)
    try:
        b = build.body(ex['rig'], SEX)[0]; rig = b.rig; b.stands = {}; Ms, Ws, bars = live = build.solve(b, ex, ex['spec'], POSES); gear = build.equip(b, ex, live)
        if slip: Ms, Ws, bars = bad = build.solve(b, ex, mistakes.spoil(b, ex, next(m for m in mistakes.of(ex) if m[0] == slip)), POSES); gear = build.equip(b, ex, live, bad, gear.good)
    except Exception as e: return name, None, f'{name}: {type(e).__name__} {e}'
    own = rig.weight.argmax(1); at = [min(POSES, round(t * POSES)) for t in times]; skins = {i: rig.pose(Ms[i]) for i in at}; notes = []; cells = []
    room = build.ground(SimpleNamespace(pieces=gear.pieces, rigid=[], ways=[]))
    if gear.mesh.v: v, _, t, _, _ = gear.mesh.merged(); room.append(spread(v, t.reshape(-1, 3), .035))
    room += [part(*f[:3], np.array(f[4:7]), np.array(f[7:10]), .018) for f in gear.fixed]
    solid = np.concatenate(room)[:, :3] if room else np.zeros((0, 3))
    if len(solid) > 9000: solid = solid[:: len(solid) // 9000 + 1]
    def things(i):
        out = [solid] + [part(*p[:3], e[i][:3], e[i][3:], .018) for p, e in zip(gear.moving, gear.ends)]
        for n, w in zip(gear.rigid, gear.ways): q = surface(n)[::2]; out.append(q @ matrix(w[i][3:]).T + w[i][:3])
        if ex['prop'] and not ex['spec']['modes'].get('ghost'):
            q = np.concatenate(build.shapes_of(ex['prop'])); q = q[:: max(1, len(q) // 2500)]
            out += [np.concatenate([q, np.ones((len(q), 1))], 1) @ Ms[i][rig.joints.index('grip' + k)].T for k in ex['held']] if ex['held'] else [q + bars[i]]
        return np.concatenate([q for q in out if len(q)] or [np.zeros((0, 3))])
    every = np.concatenate([*skins.values(), solid[(np.abs(solid[:, 0]) < 1.1) & (np.abs(solid[:, 2]) < 1.4)]]) if len(solid) else np.concatenate(list(skins.values()))
    sided = np.array([(-1 if j.endswith('L') else 1 if j.endswith('R') else 0) for j in rig.joints])[own]
    for v in views:
        d = unit(np.array(VIEWS[v] if v in VIEWS else ex['camera'], float)); right = unit(np.cross([0, 1, 0], d)); up = np.cross(d, right); flat = np.stack([every @ right, every @ up], 1); lo, hi = flat.min(0), flat.max(0); lo[1] = min(lo[1], -.06); mid = (lo + hi) / 2; scale = (size - 8) / max((hi - lo).max(), 1.0)
        for i in at:
            img = np.full((size, size, 3), 255, np.uint8); q = skins[i]; tri = rig.tri; n = np.cross(q[tri[:, 1]] - q[tri[:, 0]], q[tri[:, 2]] - q[tri[:, 0]]); c = q[tri].mean(1); s = np.clip(n @ LIGHT / np.maximum(np.linalg.norm(n, axis=1), 1e-9), -.2, 1); side = sided[tri[:, 0]]
            shade = (120 + 100 * s)[:, None] * np.where(side[:, None] < 0, [[.82, .92, 1.08]], np.where(side[:, None] > 0, [[1.08, .95, .82]], [[.95, .95, .95]])); shade[c[:, 1] < -.008] = (230, 30, 30)
            t = things(i); P = np.concatenate([c, t]); C = np.concatenate([np.clip(shade, 0, 255), np.tile([[60., 110., 70.]], (len(t), 1)) + 50 * np.clip((t[:, 1:2] / 2), 0, 1)]).astype(np.uint8)
            x = ((P @ right - mid[0]) * scale + size / 2).astype(int); y = (size / 2 - (P @ up - mid[1]) * scale).astype(int); order = np.argsort(P @ d); x, y, C = x[order], y[order], C[order]
            if abs(d[1]) < .5: g = int(size / 2 + mid[1] * scale); img[np.clip(g, 0, size - 1), :] = (190, 190, 190)
            for dx in (0, 1):
                for dy in (0, 1): m = (x + dx >= 0) & (x + dx < size) & (y + dy >= 0) & (y + dy < size); img[y[m] + dy, x[m] + dx] = C[m]
            cells.append((img, i))
    low, bends, far = {}, [], (0, 0)
    for i in at:
        q, w, t = skins[i][:, 1], Ws[i], i / POSES
        for j in np.nonzero(q < -.012)[0]:
            n = rig.joints[own[j]]
            if q[j] < low.get(n, (0, 0))[0]: low[n] = q[j], t
        for k in 'LR':
            wrist = np.degrees(np.arccos(np.clip(unit(w['wrist' + k] - w['elbow' + k]) @ unit(w['grip' + k] - w['wrist' + k]), -1, 1))); elbow = np.degrees(np.arccos(np.clip(unit(w['shoulder' + k] - w['elbow' + k]) @ unit(w['wrist' + k] - w['elbow' + k]), -1, 1)))
            if wrist > 70: bends.append((wrist, f'wrist{k} {wrist:.0f} at {t:.2f}'))
            if elbow < 25: bends.append((180 - elbow, f'elbow{k} {elbow:.0f} at {t:.2f}'))
        far = max(far, (w['slack'], t))
        if os.environ.get('AT'): notes.append(f'{t:.2f} ' + ' '.join(f"{p}({', '.join(f'{100 * x:.0f}' for x in w[p])})" for p in os.environ['AT'].split(',')))      # AT=hips,shoulderL prints where these are, in cm
    text = [f'{n} {100 * y:.0f} cm at {t:.2f}' for n, (y, t) in sorted(low.items(), key=lambda a: a[1])[:3]] + [max(bends)[1] for _ in bends[:1]] + [f'reach {100 * far[0]:.1f} cm at {far[1]:.2f}'] * bool(far[0] > .01)
    if text or notes: notes.insert(0, f"{name}: {', '.join(text)}")
    return name, cells, '\n'.join(notes)

def main():
    out, ids = START / sys.argv[1], sys.argv[2].split(','); a = sys.argv[3:] + [''] * 4; times = [float(x) for x in (a[0] or '0,.5').split(',')]; size = int(a[1] or 150); columns = int(a[2] or 10); views = (a[3] or 'home').split('+')
    ids = [i for n in ids for i in ([e['id'] for e in lib.ALL if e['set'] == n[4:]] if n.startswith('set:') else [n])]; jobs = [(n, times, size, views) for n in ids]; cells = []
    with ProcessPoolExecutor(int(os.environ.get('JOBS', 6))) as pool:
        for name, found, text in pool.map(look, jobs):
            if text: print(text)
            for img, i in found or []: cells.append((name, i, img))
    rows = -(-len(cells) // columns); sheet = Image.new('RGB', (columns * size, rows * (size + 13)), 'white'); draw = ImageDraw.Draw(sheet)
    for j, (name, i, img) in enumerate(cells): x, y = (j % columns) * size, (j // columns) * (size + 13); sheet.paste(Image.fromarray(img), (x, y + 13)); draw.text((x + 2, y + 1), f'{name[-(size // 6 - 4):] if "!" in name else name[: size // 6 - 4]} {i / POSES:.2f}'.replace('0.', '.'), fill='black'); draw.rectangle((x, y, x + size - 1, y + size + 12), outline=(225, 225, 225))
    sheet.save(out, quality=88); print(out, sheet.size)

if __name__ == '__main__': main()
