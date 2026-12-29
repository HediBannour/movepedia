---
title: Open data and API
lead: The texts, the data and the animations are yours. Take them, change them, publish them, even in a product that you sell, and credit Movepedia.
---
## Download everything

| File | Content |
|---|---|
| [exercises.json](../../data/v1/exercises.json) | The {exercises} exercises, complete, in English and French |
| [exercises.csv](../../data/v1/exercises.csv) | The same in a table, for a spreadsheet |
| [movepedia.sqlite](../../data/v1/movepedia.sqlite) | The same in a database |
| [vocabulary.json](../../data/v1/vocabulary.json) | Muscles, equipment, common mistakes, instructions |
| [guides.json](../../data/v1/guides.json) | The guides and their quotations |
| [tests.json](../../data/v1/tests.json) | The fitness tests and their reference values |
| [references.json](../../data/v1/references.json) | The scientific publications that are cited |
| [sources.json](../../data/v1/sources.json) | The works of other authors, with their licences |
| [schema.json](../../data/v1/schema.json) | The exact shape of an exercise (JSON Schema) |

## Read an exercise from a program

Every exercise has a fixed address. You need no key and no account, and any page of the web may read it.

```
{site}/data/v1/exercises/push-up.json
```

The light list used for searching exists in two languages: `index.en.json` and `index.fr.json`. These addresses are plain files: keep a copy rather than reading them again and again. If their shape has to change, a new address `v2` will open and `v1` will stay in place for at least a year.

## Show an exercise on your site

Two lines are enough. The figure stays in 3D, without a cookie or an ad.

```html
<script type="module" src="{site}/player/v1/movepedia.js"></script>
<movepedia-exercise name="push-up" lang="en"></movepedia-exercise>
```

If your site does not accept scripts, use a frame:

```html
<iframe src="{site}/embed/?name=push-up&lang=en" width="480" height="480" style="border:0" title="Push-up"></iframe>
```

| Setting | Values |
|---|---|
| `name` | The name in the address of the page |
| `lang` | `en` or `fr` |
| `body` | `male` or `female`; and, where the exercise allows it, `male-large`, `female-large`, `male-old`, `female-old` |
| `view` | `best`, `front`, `side` or `back` |
| `mistake` | A mistake of the exercise, shown next to the good form |
| `background` | A colour, or `transparent` |
| `paused` | No value: the animation waits for a click |

On the page of each exercise, the part called “Reuse” prepares these lines for you. It also offers films and pictures to download, also on a transparent background.

## Connect an AI agent

Movepedia speaks the Model Context Protocol (MCP). An assistant that understands it can search for an exercise, read a page, find an alternative and build a programme for a healthy adult.

```
{site}/mcp
```

With Claude Code, for example:

```
claude mcp add --transport http movepedia {site}/mcp
```

The server only reads. It asks for no account and accepts 60 requests a minute from one address.

## Credit Movepedia

Texts, data and pictures follow the [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/) licence. You may do anything, on one condition: say where it comes from and point out what you changed. One line is enough:

> Movepedia ({site}), CC BY 4.0

The code follows the MIT licence. Some parts come from other authors, who must be credited too if you use the bodies or the movements: their names are on the page [Licences and credits](../licences/).

<h2 id="contribute">Contribute</h2>

{contribute}

- **One sentence is enough**: a mistake, a better word, a missing movement. [Write it here](../feedback/), without an account.
- **A whole page**: each exercise is a small text file. A program checks its shape and says what is missing. A page without an animation is useful too.
- **A review**: compare a page with your own practice and sign it.
- **A language**: translate the texts with Poedit or any other program for .po files. Search engines show a language once people who speak it have read at least 95 % of its texts.

Send only what you wrote yourself, or what a free licence lets you share. A picture, a video or a text taken from an app or a book cannot enter Movepedia.
