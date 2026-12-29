"""Cuts machines that gym3d exports in one piece, so that a seat can be set for each body.
In engine/gym/<piece>.info.json a group with "cut": {"from": mesh, "box": [low, high] or null} is made here:
the separate bodies of that mesh whose corners all lie in the box, or everything that no box of the piece holds.
"but": boxes inside that one, whose bodies stay with the rest."""
import json
from pathlib import Path
import numpy as np
HERE = Path(__file__).parent

def bodies(P, I):
    """For each triangle, the number of the separate body it belongs to."""
    corner = np.unique(np.round(P * 5e3).astype(int), axis=0, return_inverse=True)[1].ravel()[I]; up = np.arange(corner.max() + 1)
    def top(i):
        while up[i] != i: up[i] = up[up[i]]; i = up[i]
        return i
    for a, b, c in corner: r = top(a); up[top(b)] = r; up[top(c)] = r
    return np.array([top(a) for a in corner[:, 0]])

def save(folder, name, P, N, tri, colour, colours):
    """The triangles `tri` (n x 3 corners of P) with only the corners they use, one colour after the other."""
    use, I = np.unique(tri, return_inverse=True); I = I.reshape(-1, 3); layout, raw = {}, b''
    for k, a in (('positions', P[use].astype('<f4')), ('normals', N[use].astype('<f4')), ('indices', I.astype('<u2'))): b = a.tobytes(); layout[k] = [len(raw), len(b)]; raw += b + b'\0' * (-len(b) % 4)
    kept = [c for c in range(len(colours)) if (colour == c).any()]; (folder / f'{name}.bin').write_bytes(raw)
    (folder / f'{name}.json').write_text(json.dumps({'layout': layout, 'counts': [int(3 * (colour == c).sum()) for c in kept], 'colors': [colours[c] for c in kept]}, separators=(',', ':')))

def split(folder):
    for f in sorted((HERE / 'gym').glob('*.info.json')):
        cuts = [(g['mesh'], g['cut']) for g in json.loads(f.read_text())['groups'] if 'cut' in g]
        if not cuts or all((folder / f'{name}.json').exists() for name, _ in cuts): continue
        whole = folder / cuts[0][1]['from']; h = json.loads(whole.with_suffix('.json').read_text()); raw = whole.with_suffix('.bin').read_bytes()
        a = lambda k, t: np.frombuffer(raw, t, h['layout'][k][1] // np.dtype(t).itemsize, h['layout'][k][0])
        P, N, I = a('positions', '<f4').reshape(-1, 3), a('normals', '<f4').reshape(-1, 3), a('indices', '<u2').reshape(-1, 3).astype(int); colour = np.repeat(np.arange(len(h['counts'])), np.array(h['counts']) // 3)
        of = bodies(P, I); free = np.ones(len(I), bool)
        inside = lambda low, high: np.array([((P[I[of == b]] >= low) & (P[I[of == b]] <= high)).all() for b in np.unique(of)])[np.unique(of, return_inverse=True)[1].ravel()]
        for name, cut in sorted(cuts, key=lambda c: c[1]['box'] is None):      # the rest comes last
            mine = free.copy() if cut['box'] is None else free & inside(*cut['box'])
            for box in cut.get('but', []): mine &= ~inside(*box)
            free &= ~mine; save(folder, name, P, N, I[mine], colour[mine], h['colors'])
