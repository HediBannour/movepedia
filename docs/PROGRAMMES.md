# How programmes are built

Movepedia builds a programme with rules that anyone can read. There is no AI in it and no network: the same answers always give the same programme, on your own device. The code is in [`packages/coach/src/program.ts`](../packages/coach/src/program.ts), and [its tests](../packages/coach/test/program.test.ts) build several hundred programmes at every change.

No professional has reviewed these rules yet. If you are one, your remarks are welcome: see [REVIEW.md](REVIEW.md).

## Who gets no programme

Somebody who ticks pain, an injury, an illness, chest pain or fainting during effort, a pregnancy or a recent birth, or medical advice to limit effort gets no programme. The page says to see a professional. The same goes for people under 18, who are sent to a parent, a teacher or a club. The rules are in [`safety.ts`](../packages/coach/src/safety.ts).

## The week

| Sessions a week | What each session holds |
| --- | --- |
| 1 to 3 | The whole body, in a different order each time |
| 4 | Legs and trunk, upper body, legs and trunk, upper body |
| 5 | Legs and trunk, upper body, whole body, legs and trunk, upper body |
| 6 | Legs and trunk, then upper body, three times |

Every session starts with a warm-up of up to five easy movements, then the main exercises, then the others.

Each session is a list of jobs: bend the knees, bend the hips, push, pull, hold the trunk, then calves, shoulders, arms, side of the hips, carrying, balance. The first five come back every week as long as the equipment allows it. When it does not, the page says what is missing and what would fill the gap.

The first press of the week goes forward, because only that one gives the chest its work. The next one goes overhead, and so on.

## The dose

| Goal | Main exercises | Other exercises |
| --- | --- | --- |
| To feel fit | 2 sets of 8 to 12, rest 75 s | 2 sets of 10 to 15, rest 60 s |
| To get stronger | 3 sets of 4 to 6, rest 150 s | 2 sets of 8 to 10, rest 90 s |
| To build muscle | 3 sets of 8 to 12, rest 90 s | 2 sets of 10 to 15, rest 60 s |
| To last longer (its strength sessions) | 2 sets of 12 to 20, rest 45 s | 2 sets of 15 to 20, rest 40 s |

- Without a load that can grow, sets go from 8 repetitions up. Movements that are very hard by themselves, such as an archer pull-up, go from 3 to 6.
- Beginners get sets of 8 repetitions or more, even to get stronger.
- Positions that are held last 15 to 30 seconds for a beginner, 30 to 45 for an intermediate, 40 to 60 for an advanced person. Stretches last 30 to 60 seconds.
- The length of a set is counted from the film of the movement. No set lasts more than 80 seconds on one side, so slow movements such as a Turkish get-up get fewer repetitions.

The sets then grow until the session has the length that you asked for: the main exercises first, up to five sets (four to feel fit), then the others, up to four. What is left goes into the rests. A session lasts what you asked for, within a tenth.

## Which exercise

For each job, every exercise that you can do gets points, and the best one is taken. An exercise is out if it needs equipment that you do not have, if its level is above yours, if you refused it, if it jumps when you asked for quiet, if it is a gesture of a sport or a dance step, if it has no film, or if it still waits for a professional.

What gives points:

- being well known, and being one of the [movements that a coach teaches first](../packages/coach/src/program.ts) (`BASICS`);
- being one of your favourites;
- having a load that can grow, when the goal is strength or muscle. Weights and machines come before elastic bands, and a bar to hang from before the floor.

What takes points away:

- having been done already this week, or working muscles that are already tired in this session;
- being the same kind of movement as another one of the session or of the week;
- being much easier than your level, without a load;
- asking for a difficult technique, especially from a beginner;
- working mostly something else than the job;
- being held still, when the job is to move.

A small number drawn from the "another version" button separates equally good exercises. The same number always gives the same choice.

## Endurance and mobility

**To last longer**: mostly easy sessions, at a pace that still lets you talk. From three sessions a week, one of them is strength work for the whole body; from five, two. From three sessions a week, people who are not beginners also get one session of intervals: 90 seconds hard for an intermediate, 120 for an advanced person, with at least 45 seconds easy in between.

**To move more freely**: gentle movements and stretches in turn, on both sides, with a little balance and trunk work.

## What comes from research, and what is our choice

| Rule | Where it comes from |
| --- | --- |
| Every large muscle group, twice a week or more | ACSM 2026; ACSM 2011; WHO 2020 |
| Heavy loads, few repetitions, main lifts first, to get stronger | ACSM 2026: "heavier loads (≥80% one-repetition maximum), through a complete range of motion, for 2-3 sets, at the beginning of training sessions, and ≥2 sessions/wk" |
| Ten sets a week or more for each large region, to build muscle, from three sessions of 45 minutes on | ACSM 2026: "higher volumes (≥10 sets/wk)" |
| Stop two or three repetitions before failure | ACSM 2026; Grgic 2022: failure is not needed |
| Weights, bands and the body itself are all accepted | ACSM 2026: the type of equipment "did not consistently impact training outcomes" |
| 150 to 300 minutes of moderate activity a week | WHO 2020 |
| Easy pace at which one can still talk | Reed 2014, the talk test |
| **The rests, the exact repetitions, the points, the order of the jobs, eight weeks before a new version** | **Our choice.** Research gives no clear number: the 2026 summary did not find that short or long rests change strength |

Sources: [Currier et al., position stand of the American College of Sports Medicine, 2026](https://doi.org/10.1249/MSS.0000000000003897), a summary of 137 systematic reviews. [Garber et al., 2011](https://doi.org/10.1249/MSS.0b013e318213fefb). [Bull et al., World Health Organization, 2020](https://doi.org/10.1136/bjsports-2020-102955). [Grgic et al., 2022](https://doi.org/10.1016/j.jshs.2021.01.007). [Reed and Pipe, 2014](https://doi.org/10.1097/HCO.0000000000000097).

## What a rule cannot do

- It does not see you move. It cannot correct your technique or notice that you are tired.
- It does not know how much weight you lift. It gives a number of repetitions, and you find the weight that leaves you two or three in hand.
- It counts a set for the muscles that an exercise works most. Muscles that only help are not counted.
- It is made for healthy adults. The research behind it is too.

## Changing a rule

Change `program.ts`, run `npx vitest run packages/coach`, and look at a few programmes on the page before proposing the change. The tests refuse, among others: equipment that the person does not have, a level that is too high, a session that is a tenth too long or too short, an exercise that comes twice in one session, and a week that forgets a large muscle group without saying so.
