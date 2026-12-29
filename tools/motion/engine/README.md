# How the movements are made

One line of code describes one exercise: a few key poses, their timing, what the hands hold and which muscles work. The rest is calculated. [docs/MOVEMENTS.md](../../../docs/MOVEMENTS.md) shows how to write one.

- `sets/*.py`: the exercises, grouped by movement. Those whose name begins with `mv_` were written for Movepedia.
- `lib.py`: how an exercise is written down (`ex`, `vary`, `fit`), and the equipment that is held.
- `flow.py`: turns key poses into motion. It keeps the balance over the feet, the hands on the bar, the feet on the floor, and hands and weights out of the body. Every word of the key poses is explained at its head.
- `gear.py`, `shapes.py`, `things.py`: draw cables, bands, weights, simple benches, skis, skates and boards around the finished movement.
- `route.py`: runs with changes of direction, seen by a camera that goes along.
- `gym.py`, `gym/`: put a machine from [gym3d](https://github.com/devteamdrew/gym3d) in place and move its parts along.
- `split.py`: cuts a machine that was exported in one block, when one of its parts has to move on its own: `"cut"` in `gym/<machine>.info.json`.
- `mistakes.py`: two or three common mistakes for every exercise, made from the correct form.
- `muscles.py`: the muscle areas on the skin.
- `names.txt`: the names of the exercises that came from TalktoFit.

You need Python 3.10 or newer, numpy, and the bodies of TalktoFit: see the head of [`make.py`](../make.py). From the top folder:

```sh
python3 tools/motion/look.py out.jpg barbell-squat          # a picture of a few moments, in seconds; nothing is written in data/
python3 tools/motion/make.py barbell-squat set:mv_a_yoga    # the files of the site
python3 tools/motion/stale.py                               # after a change of the engine: the films that no longer show what their set describes
MOTION_WORK=$PWD/build/motion python3 tools/motion/engine/check.py barbell-squat    # the plain body in its equipment, just after make.py
```

What may be used, and where it comes from: [PROVENANCE.md](PROVENANCE.md).
