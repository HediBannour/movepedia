# File formats of the 3D

Movepedia has two small binary formats of its own, because a page must show a movement on a slow telephone: one movement weighs about 9 KB and one body between 0.5 and 0.9 MB. Both can be read with a few lines of code and no library except meshoptimizer for the meshes. The reader in this repository is [`packages/player/src/files.ts`](../packages/player/src/files.ts).

If you only need a file for another program, export GLB, MP4 or GIF from any exercise page.

## What both have in common

1. The file is compressed with gzip. A server may already have unpacked it: test the first two bytes (`1f 8b`).
2. Four letters: `MVM1` or `MVB1`. The digit changes when an old reader could no longer read a new file.
3. The length of the header, as an unsigned 32-bit number, low byte first.
4. The header: JSON in UTF-8.
5. The arrays. Every position in the header is counted from the end of the header.

Units are metres and degrees do not appear: turns are quaternions `x, y, z, w`. The axes are right-handed: `x` to the left side of the body, `y` up, `z` to the front. The floor is `y = 0`.

## Movements: MVM1

| In the header | Meaning |
|---|---|
| `id`, `sex` | Name of the movement and body it was calculated for: `male` or `female` |
| `hand` | Shape of the hands: `grip`, `overhead`, `palm` or `palm-flat` |
| `fps` | Frames each second. The last frame joins the first |
| `forms` | `good` and each mistake, with the prefix of its arrays. Two forms may share a prefix: that mistake is the good form done too fast |
| `prop`, `propJoints`, `stationary`, `pieces`, `rigid`, `parts`, `water` | The equipment: names of MVB1 files and how they follow the arrays |
| `camera`, `guides`, `bounds`, `shadows` | Where to look from, and what touches the floor |
| `free` | `true` when what the hands hold moves with the body: a bar, dumbbells. Otherwise the hands stay where they are when `<form>.up` moves the hips |
| `hooked` | `true` when rollers hold the feet, as on a bench that slopes down to the head: the feet stay where they are when the hips are moved |
| `moments` | Three moments of the film that tell the most, from 0 to 1 and in order: the start, and the two that differ most from it and from each other. The strips of pictures show them |
| `peak` | The one moment to show when nothing may move: the bottom of a squat, the top of a jump, the bar on the floor of a deadlift rather than someone who only stands there |
| `layout` | For each array: `[position, rows, columns]` |

A path is stored once and played with `depth`: a squat goes down and up the same path, so its arrays only hold one way. Between two rows, mix the two nearest.

| Array | Columns | Content | Step |
|---|---|---|---|
| `depth` | 1 | One row for each frame: where the body is on its path, from 0 (first row of the arrays below) to 1 (last row) | 1/32767 |
| `<form>.q` | 19 × 4 | Turn of each joint away from the rest pose, in world axes | 1/32767 |
| `<form>.p` | 3 | Middle between the two hips | 1/5000 m |
| `<form>.s` | 2 × 3 | Shift of shoulder `L`, then `R`, in the axes of the chest | 1/5000 m |
| `<form>.l` | 6 or 10 | What is under the feet: for foot `L`, then `R`, how far the sole is above it, then how high it is under the ball and under the heel. With 10 columns, the same for each flat hand: how far above, how high | 1/5000 m |
| `<form>.up` | 1 | How much higher the hips go so that our bodies, which are thicker than the one that was calculated, lie on the floor and on the equipment without sinking in. Not there when it is not needed | 1/5000 m |
| `<form>.tip` | 2, 8 or 10 | For a body that lies down. First by how much its trunk, `pelvis` and `chest` together, turns about the middle of the shoulders, so that shoulders and hips both rest: above 0 the hips come down. Then by how much the head turns about the neck to rest too: above 0 it comes down. The trunk turns around the level line across the spine, the head around the level line across itself: they are not the same when somebody lies on one side and looks elsewhere. From 8 columns, how far each hand then goes along with the thigh, the belly or the bar that it lies on: `x y z` for hand `L`, then `R`. With 10 columns, by how much thigh `L`, then `R`, comes down around its hip, for a body on its belly: the shin keeps its direction | 1/32767 rad, 1/5000 m |
| `<form>.grasp` | 2 | For movements with flat hands that also take hold of something: how far hand `L`, then `R`, is closed, from 0 to 1 | 1/32767 |
| `<form>.bar` | 3 | Middle of a bar held in both hands | 1/5000 m |
| `<form>.parts` | 6 or more | Ends of cables, bands and other lines | 1/5000 m |
| `<form>.rigid` | 7 for each piece | Position, then turn, of the pieces that move. Between two rows more than 150° apart, show the nearer one: another piece lies there now, like the next tyre on the way | 1/5000 m, 1/32767 |

The 19 joints, in order: `pelvis chest head thighL shinL footL upperL fore0L fore1L fore2L gripL`, then the same eight with `R`. Beware: `L` is the side where `x` is negative, which is the **right** side of the person, on the left of the picture when you face them. The bodies name their bones by the person's own side: `thighL` moves `thigh_r`. The forearm has three, because it twists along its length.

Every array holds signed 16-bit numbers. To unpack one column: read all its low bytes, which come first, then its high bytes; each value is the difference from the frame before, and sums wrap round at 16 bits. In the file, all rows of the first column come first, then the second column.

```js
for (let c = 0, k = at; c < columns; c++)
  for (let r = 0, sum = 0; r < rows; r++, k++) {
    sum = (sum + (bytes[k] | (bytes[k + rows * columns] << 8))) & 0xffff
    data[r * columns + c] = sum // an Int16Array
  }
```

A body of any size can play a movement: only turns are stored, except for the hips. The player then moves the hips by `up`, tips a lying trunk by `tip`, and puts the feet and the flat hands back on what is under them, using `l`: fully up to 3 cm above it, not at all from 8 cm. When the legs of a body on its belly are brought down, `l` already says how far its toes may stay above the floor.

A signed 16-bit number of 1/5000 m reaches 6.5 m. A ball that flies further is not drawn beyond 6.4 m.

## Meshes: MVB1

| In the header | Meaning |
|---|---|
| `kind` | `anatomy`, `equipment`, or `smooth` for a dressed body without muscles under the skin |
| `min`, `size` | Corner and side of the box that holds the mesh: position = `min + value / 65535 × size` |
| `count` | Number of points |
| `layout` | For each array: position `at`, `bytes`, and for the points `items`, `size` and `type` |

`index` holds triangles, counterclockwise when seen from outside, packed with `encodeIndexBuffer` of [meshoptimizer](https://github.com/zeux/meshoptimizer). The others are packed with `encodeVertexBuffer`:

| Array | Type | Content |
|---|---|---|
| `pos` | 4 × Uint16 | Position; the fourth number is not used |
| `nor` | 4 × Int8 | Direction of the surface; for equipment the fourth number is the colour, in `colors` |
| `joints` | 4 × Uint8 | Bodies only: bones that move the point, in `bones` |
| `weights` | 4 × Uint8 | Bodies only: share of each bone, out of 255 |
| `paint` | 2 × Uint16 | Bodies only: cell of the muscle or bone, then shade out of 255 |

A body also names its `bones` with their rest position, the points of its feet and hands that may touch something (`soles`, `palms`), its `structures` (257 muscles, bones and tendons, and four without a shape of their own, the skin of the hands and feet; on a `smooth` body, zones of the skin and the clothes) with the cell that colours each of them, and the credit of its authors, which must stay with it.

A bone follows the body in one of these ways: `of` one segment; `mix`, a share of the way from one segment to another; `wrap`, the same for the muscle around the shoulder, which keeps its place when a low arm turns on itself; `finger` or `toes`. A share of a turn has two ways round: [`pose.ts`](../packages/player/src/pose.ts) says which one to take, because the shortest one jumps in a plank, where the forearm is turned by half a circle.

## Exercises

One YAML file for each exercise in `data/exercises`, described by a JSON Schema: `/data/v1/schema-source.json` on the site. The files that people download have every word written out (names of muscles, instructions, mistakes); their shape is `/data/v1/schema.json`. The source of both, with comments, is [`packages/data/src/schema.ts`](../packages/data/src/schema.ts). Any JSON Schema validator can check a file, without our code.
