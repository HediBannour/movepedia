# Write a movement as text

A movement is two or three key poses. The program finds everything between them: it keeps the feet on the floor and the weight over the feet, bends the knees and elbows as needed, and makes the same movement for the male and the female body. You do not need a 3D program, a camera or a recording, and we never accept a movement that was traced from the film of somebody else.

## An example

Create `tools/motion/engine/sets/c_yourname.py`:

```python
"""Movements written by Your Name for Movepedia."""
from lib import *
from mistakes import back, heels, knees

ex('Squat With Arms Overhead', 'q g.8 ad.5 co.3',
   [dict(drop=.01), dict(drop=.21, lean=32)],
   4.0, LOWER,
   dict(u=(.14, 1, .1), el=(1, 0, .2), eb=6, tw=90, fw=.095, fo=16, kn=(.35, 0, 1)),
   wrong=[knees(), heels(), back(26, 0)])
```

| Part | Meaning |
|---|---|
| `'Squat With Arms Overhead'` | The English name. The file will be called `squat-with-arms-overhead` |
| `'q g.8 ad.5 co.3'` | Muscles: quads fully, glutes, adductors, core. These shares only decide which ones are "main"; readers never see them |
| `[pose, pose]` | What changes: standing, then hips lower by 21 % of the height with the trunk 32° forward |
| `4.0` | Seconds for one repetition |
| `LOWER` | The rhythm: slow down, short stop, up. `REP` begins with the effort. Or your own list: `[(0, 0), (.4, 1), (.6, 1), (1, 0)]` is "first pose, second pose from 40 % to 60 %, first pose" |
| `dict(...)` | What stays the same in every pose: arms up, feet apart, toes out, knees over the toes |
| `wrong=[...]` | At least one mistake, made from the good form |

## The words that you need most

Directions are three numbers: *out* to the side, *up*, *forward*. Write one side, the other one follows. To move one side only, end the word with `L` or `R` (`L` is the right side of the body: the left of the picture when you face it).

| Word | Meaning |
|---|---|
| `lean`, `bend`, `side`, `twist` | Trunk forward, back rounded (or arched with a minus), to the side, turned. Degrees |
| `nod`, `look`, `tilt` | Head down, turned, to the side |
| `drop` | How far the hips go down, as a share of the height |
| `fw`, `fo`, `fz`, `fp` | Feet: half of their distance, toes out, forward, heel up |
| `kn` | Where the knees point |
| `u`, `el`, `eb`, `tw` | Upper arm, point of the elbow, bend of the elbow, forearm (0 palm up, 90 thumb up, 180 palm down) |
| `h`, `th`, `el` | With `arm='ik'`: the place of the fist from the shoulder, where the thumb points, where the elbow points |

`root=` says what holds the body: `'bal'` standing (nothing to write), `'fix'` hips at a place, `'pin'` a point that does not move (a knee, a hand, the shoulders), `'rest'` lying on the floor, `'hang'` below a bar. `leg='fk'` lets you give the angles of the legs instead of the place of the feet. `prop='dumbbell', held='LR'` puts a dumbbell in each hand. Three more, for the hands: `round=.012` with `arm='ik'` joins them palm to palm (add `fingers=(0, 1, .55)` to point them up, as in a prayer), `hand='lap'` rests them on the thighs, and `arm='flat'` puts them open on the floor.

**A load that is lifted from the floor.** Write the lean of the trunk, and let the program find how low the hips go: `fit={0: ('hands', .225)}` lowers the first pose until the hands are 22.5 cm above the floor, where a bar with full-size plates waits, for the tall body and for the small one. `hinge=.3` makes the legs straighten first and the trunk follow, as people do. Look at the angles of the first pose before you go on: the hips are above the knees and below the shoulders, and the bar is against the shins.

**A leg that leaves the floor.** The weight has to be over the other foot first. With `root='bal'` the program does it. In kicks and balances whose hips you place yourself, add the name of the exercise to `POISED` in `lib.py`: the hips then lean just enough for the body to stand. To lift a knee, lead the leg by the thigh: `leg='mix'`, and in the pose with the knee up `upL=1, hfL=92, kbL=95`. If you give the place of the foot instead, the knee has nowhere to go and swings out to the side.

**A knee or a heel that rests on the floor.** If it hangs a few centimetres above it on our bodies, although your text puts it there, add the name of the exercise to `packages/player/settle/down.ts`: the program brings that part down.

**The thumb goes with the forearm.** A fist closes across the forearm, so `th` is close to a right angle with the line from the elbow to the hand. If the two do not agree, the wrist would have to bend hard: the program then turns the elbow, up to 90°, until the wrist is at ease, and the elbow ends where nobody asked for it. `make.py` prints `SWING` when this happens. Change `th` first, not `el`; `stiff=True` turns the rule off for a movement where the wrist is meant to bend.

**A bar on the front of the shoulders.** Copy `front_bar()` in `lib.py`: `hook=1` lets the hand lie back under the bar, so that the elbow can stand in front of it, where `el` points. A wrist bends 88° at most: then the program brings the elbow down.

The complete list is at the top of [`flow.py`](../tools/motion/engine/flow.py), and the best way to learn is to read a movement close to yours in [`sets/`](../tools/motion/engine/sets).

## See it

You need Python 3 with numpy and Pillow, Node, and one copy of the bodies:

```sh
git clone --depth 1 --branch v2.0.0 https://github.com/cihataykas/talktofit-3d-exercises .sources/talktofit
python3 tools/motion/look.py out.jpg squat-with-arms-overhead
```

`look.py` draws a few moments in seconds, with points instead of a skin, and says what is under the floor. Change the text and look again until the movement is right. `squat-with-arms-overhead!knees` shows a mistake, and `python3 tools/motion/look.py out.jpg squat-with-arms-overhead 0,.25,.5 220 3 side` chooses the moments, the size, the columns and the view. Then build it:

```sh
python3 tools/motion/make.py squat-with-arms-overhead
pnpm contribution
```

`make.py` prints a line when something looks wrong:

| Word | Meaning |
|---|---|
| `FAIL` | The text cannot be read, with the reason |
| `REACH` | A hand or a foot cannot get where you want it |
| `FLOOR` | A part of the body goes below the floor, in millimetres |
| `WRIST` | The wrist bends too far |
| `SWING` | The thumb and the forearm do not agree: the elbow was turned by that many degrees |
| `TWIST`, `JERK` | A joint turns too far, or a part of the body jumps |
| `SAME`, `MISS` | A mistake that looks like the good form, or that has no effect |

`pnpm contribution` draws `build/contribution/squat-with-arms-overhead.jpg`: the good form on the first line, one mistake on each of the others. **Look at every picture.** Would a coach show it to a beginner? Do the feet stay still? Is the mistake visible at first sight?

Then write the page in `data/exercises/squat-with-arms-overhead.yaml` ([how](../CONTRIBUTING.md#a-new-exercise)), with

```yaml
animation:
  file: squat-with-arms-overhead
  seconds: 4
  angles: {knee: [5, 100], hip: [0, 95]}
  source: movepedia
```

`seconds` is the length of one repetition: the programmes count with it. You do not have to measure anything: `npx tsx packages/player/check/ranges.ts` reads the angles and the length in the movement itself, then `npx tsx tools/content/angles.ts` puts them in the page. Joints that move by less than 15° are left out.

Send only the two text files. The files in `data/motions` and `data/pictures` are made again by a maintainer, because nobody can check a file that is not text.

## For maintainers

A set is a small program, and the next commands run it on your computer, with your files around it. **Read every line of it first.** The robot ran it in a machine that was then thrown away, and its report has a part called “Reading the set” with the lines that do more than describe a movement. It only reads words: an empty list proves nothing. If you do not understand a line, ask its author, or do not run it.

Then, after looking at the pictures:

```sh
python3 tools/motion/make.py set:c_yourname
pnpm data && pnpm files
npx vite --config packages/player/lab/vite.config.ts &
node tools/pictures.mjs --only squat-with-arms-overhead
```

`make.py` also chooses from where each mistake is shown (`packages/player/settle/guides.ts`): the angle at which it differs most from the good form, with the whole body in the picture and nothing in front of it. If a mistake still cannot be seen from any side, it is too small: make it larger.

Commit the text, `data/motions`, `data/pictures`, and `data/equipment` if the movement needed something new.

After a change of the engine, or of a set that others borrow from:

| Command | What it finds |
|---|---|
| `python3 tools/motion/stale.py` | Movements whose file no longer shows what their set describes. It ends with the names to give to `make.py`. About half an hour |
| `npx tsx packages/player/check/all.ts male 0 1`, then `node packages/player/check/report.mjs` | Feet, hands, backs and seats that float above what they rest on, or sink into it, on our own bodies. `all.ts female 1 4` does the second quarter for the other body |
| `npx tsx packages/player/check/lying.ts male` | Bodies that lie on one end only: shoulders on the bench and hips in the air. A bridge or a plank is meant to |
| `npx tsx packages/player/check/through.ts male` | What goes through the body: a bench in a shin, a plate in a hand. Below 2 cm, soft skin explains it |
| `npx tsx packages/player/check/self.ts male` | The body through itself: a forearm in the chest, a hand in the head, all along the film. Up to 3 cm, flesh gives way |
| `npx tsx packages/player/check/jumps.ts male` | A joint that is suddenly elsewhere, and a knee, an elbow or a hand that swings out and comes back at once. Jumping jacks and kicks do it on purpose |
| `npx tsx packages/player/check/steady.ts male` | A part of the skin or a muscle that flicks from one picture to the next, while the limbs beside it move calmly. An arm that goes all the way round, as in the crawl, always gives a quick passage |
| `npx tsx packages/player/check/balance.ts male only name,name` | Bodies that would fall over, that float, or that slide on the foot that carries them. `balance.ts male 0 1` writes all of them to `build/check` |
| `npx tsx packages/player/check/across.ts male` | What is held or moves, inside what stands still: a bar in the middle of a bench, a ski under the snow. `across.ts male 1 4` does the second quarter |
| `npx tsx packages/player/check/apart.ts male` | Left and right limbs that go through one another: two hands in front of the chest, crossed forearms, a foot behind a calf. Clasped hands are meant to be |
| `npx tsx packages/player/check/grip.ts male` | Closed hands that hold nothing. Some are empty on purpose: boxing, running |
| `npx tsx packages/player/check/same.ts 4` | Mistakes that stay within 4 cm of the good form: nobody would see them |
| `npx tsx packages/player/check/straight.ts male` | Pages that say "straight arms" or "straight legs" over a movement that never shows them |
| `npx tsx packages/player/check/walls.ts male` | Parts of the body inside a wall |
| `npx tsx packages/player/check/limits.ts --wrong` | Joints that go further than a supple person can: a turn written the wrong way round |
| `npx tsx packages/player/check/shapes.ts male-large 0 1`, then `… gather` | Movements that a body of another shape cannot show |
| `npx tsx packages/player/check/position.ts` | Pages whose position does not match the movement |
| `npx tsx packages/player/check/views.ts male` | Movements that open behind a wall, a post or a plate, and the nearest view that shows them. The view goes in `sets/z_views.py` |

Equipment that a set draws itself is saved once, under its own name, in `data/equipment`. After a change of its shape, delete that file and the ones with the same name in `build/motion/data/equipment`, or the old shape stays.

These checks find what a program can see. They do not say that a movement is well done: somebody still has to look at it.
