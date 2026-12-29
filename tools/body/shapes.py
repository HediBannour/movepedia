"""Makes the bodies of different shapes with Anny (code Apache 2.0, shapes CC0), once.

usage: build/anny/v/bin/python tools/body/shapes.py build/anny/shapes.npz
needs: uv venv build/anny/v; uv pip install torch anny==0.6.2        (never the "smplx" option: its licence forbids commerce)
"""
import sys
import anny, numpy as np, torch
FAT = {'large': {'stomach-tone-incr': -1., 'pelvis-tone-incr': -1., 'measure-waist-circ-incr': 1., 'measure-hips-circ-incr': .8, 'measure-bust-circ-incr': .5, 'torso-scale-depth-incr': .7, 'buttocks-volume-incr': .5, 'l-upperarm-fat-incr': 1., 'r-upperarm-fat-incr': 1.,
                 'l-lowerarm-fat-incr': .6, 'r-lowerarm-fat-incr': .6, 'l-upperleg-fat-incr': 1., 'r-upperleg-fat-incr': 1., 'l-lowerleg-fat-incr': .7, 'r-lowerleg-fat-incr': .7, 'neck-double-incr': .5, 'head-fat-incr': .7}}
SHAPES = {
    'male-large': (dict(gender=0., age=.67, muscle=.45, weight=1.), FAT['large']),
    'female-large': (dict(gender=1., age=.67, muscle=.4, weight=1.), FAT['large']),
    'male-old': (dict(gender=0., age=1., muscle=.3, weight=.5), {}),
    'female-old': (dict(gender=1., age=1., muscle=.28, weight=.55), {}),
    'female-pregnant': (dict(gender=1., age=.6, muscle=.45, weight=.55), {'stomach-pregnant-incr': 1.}),
    'male-child': (dict(gender=.5, age=.36, muscle=.5, weight=.5), {}),
}
changes = sorted({k for _, c in SHAPES.values() for k in c})
m = anny.Anny(local_changes=changes).to(dtype=torch.float32)
turn = torch.eye(4)[None, None].repeat(1, m.bone_count, 1, 1); out = {}
for name, (kind, local) in SHAPES.items():
    o = m(pose_parameters=turn, phenotype_kwargs={**{k: .5 for k in m.phenotype_labels}, **kind}, local_changes_kwargs=local)
    out[name + '/v'], out[name + '/h'] = o['rest_vertices'][0].numpy(), o['rest_bone_heads'][0].numpy()
    print(name, np.ptp(out[name + '/v'], 0).round(3))
out |= dict(f=m.faces.numpy(), w=m.vertex_bone_weights.numpy(), i=m.vertex_bone_indices.numpy(), b=np.array(m.bone_labels))
np.savez_compressed(sys.argv[1], **out)
