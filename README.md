# Movepedia

**2,000 exercises in 3D, free to use in your app.** JSON, CSV and SQLite, a 3D player in two lines of HTML, and an MCP server for AI agents. [Lire en français](README.fr.md) · [中文](README.zh-CN.md)

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/still.en.webp">
  <img src="docs/images/moving.en.webp" alt="Six exercises play in 3D, with the muscles that work in red: barbell deadlift, pull-up, stair climber, box jump, downward dog pedal and hook">
</picture>

Each exercise has its steps, the muscles that work, the usual mistakes, easier and harder versions, in English and French. See them move on **[movepedia.sillageresearch.com](https://movepedia.sillageresearch.com/en/)**: nothing to pay, no advertising, no account to create.

## Take what you need

| You want | Take |
|---|---|
| Every exercise | [`exercises.json`](https://movepedia.sillageresearch.com/data/v1/exercises.json) (6 MB), [`exercises.csv`](https://movepedia.sillageresearch.com/data/v1/exercises.csv) or [`movepedia.sqlite`](https://movepedia.sillageresearch.com/data/v1/movepedia.sqlite) |
| One exercise, from your code | [`/data/v1/exercises/push-up.json`](https://movepedia.sillageresearch.com/data/v1/exercises/push-up.json): no key, and any web page may read it |
| The 3D player in your page | The two lines below |
| A film, a GIF or a 3D file | The button "Save as a file" on the page of each exercise |
| Moving pictures for an app that uses free-exercise-db | [`free-exercise-db-animations`](https://github.com/HediBannour/free-exercise-db-animations): 658 of its 897 exercises as WebP, GIF and MP4, under the same names |
| An AI agent that searches the library | The MCP server: `claude mcp add --transport http movepedia https://movepedia.sillageresearch.com/mcp` |
| The 3D files themselves | [`docs/FORMATS.md`](docs/FORMATS.md) |

```html
<script type="module" src="https://movepedia.sillageresearch.com/player/v1/movepedia.js"></script>
<movepedia-exercise name="push-up" style="width:360px;height:420px"></movepedia-exercise>
```

For an agent in your editor, one click: [<img src="https://cursor.com/deeplink/mcp-install-dark.svg" alt="Add to Cursor" height="28">](https://cursor.com/install-mcp?name=movepedia&config=eyJ1cmwiOiJodHRwczovL21vdmVwZWRpYS5zaWxsYWdlcmVzZWFyY2guY29tL21jcCJ9) [<img src="https://img.shields.io/badge/VS_Code-Install_Server-0098FF?style=flat-square&logo=visualstudiocode&logoColor=white" alt="Install in VS Code" height="28">](https://vscode.dev/redirect/mcp/install?name=movepedia&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fmovepedia.sillageresearch.com%2Fmcp%22%7D)

Everything is free, also in a product that you sell. Credit "Movepedia, CC BY 4.0" and the authors named in [`data/LICENSE.md`](data/LICENSE.md). The page ["Open data"](https://movepedia.sillageresearch.com/en/open/) lists every address and every setting.

## A free encyclopedia of human movement

- **Exercises**: strength, stretching, yoga, Pilates, gymnastics, running, martial arts, movements for the desk. Most of them move in 3D, on a man, a woman, and often a larger or an older body. Each page has its steps, muscles, joint angles, breathing, precautions, easier and harder versions.
- **Tools that work without an account**: programmes made by rules, guided session, training log, timer, effort zones, heaviest load, energy needs, mobility and balance tests.
- **An assistant** that prepares a programme from a sentence. It chooses among exercises of the library and never invents one. It stops and sends you to a professional when you speak of pain, an injury or an illness.
- **Guides** in which every number names the publication it comes from, with the words of that publication.
- **Everything offline** after one download.

## What it is not

Movepedia is not medical advice. **No page has been reviewed by a health professional yet**, and each page says so. Movements for people who may be at risk (pregnancy, frailty, wheelchair users, children) stay hidden until a named professional has approved them.

The 3D movements were calculated from key poses, not recorded on people. Muscle roles are estimates, so we show no percentages.

## Run it on your computer

You need Node 22.13 or later and pnpm.

```sh
pnpm install
pnpm build      # checks the data, then makes the site in apps/site/dist
pnpm demo       # opens the whole site on this computer: pages, accounts, assistant
pnpm test
```

`pnpm demo` starts the real server with a database of its own; nothing leaves your computer. `pnpm demo --phone` also opens it to the phones of the same network, with a code to scan.

| Folder | Content |
|---|---|
| `data/` | The library itself: one text file per exercise, guides, vocabulary, movements, bodies, equipment |
| `translations/` | Other languages, in the `.po` files of translators |
| `apps/site` | The site (Astro, Preact) |
| `apps/api` | The server (Cloudflare Workers, Hono, D1) |
| `packages/data` | Standard, checks, search |
| `packages/player` | The 3D player (three.js) |
| `packages/coach` | Programmes, formulas, safety rules ([how programmes are built](docs/PROGRAMMES.md)). No dependency on the site |
| `tools/motion` | Makes a movement from key poses written as text |

## Help

You do not need to know how to code: correct a sentence, translate, report a mistake, propose an exercise on the site, or review pages if you are a professional. Start with [`CONTRIBUTING.md`](CONTRIBUTING.md), or take a [good first issue](https://github.com/HediBannour/movepedia/labels/good%20first%20issue). The first change from outside came from [@lowlevelbtw](https://github.com/lowlevelbtw): thank you.

- [Movepedia in your language](docs/TRANSLATING.md): Spanish is drafted and waits for readers
- [How decisions are made](GOVERNANCE.md)
- [Security](SECURITY.md) and [code of conduct](CODE_OF_CONDUCT.md)
- [Put your own copy online for free](docs/DEPLOY.md)

## From the same author

- [Sillage Research](https://github.com/HediBannour/sillage-research): free React components, WebGL effects and 100 SaaS sites to copy.
- [CloneLab](https://github.com/HediBannour/clonelab): one HAR file in; an OpenAPI spec, a typed client and a mock server out.
- News and films on X: [@BannourHedi](https://x.com/BannourHedi).

## Licences

Code, which is everything in `apps/`, `packages/`, `tools/` and `e2e/`: [MIT](LICENSE). Texts and data, in `data/`: [CC BY 4.0](data/LICENSE.md), beside the licences of the other authors. Movepedia stands on the work of others: the movements of [TalktoFit 3D](https://github.com/cihataykas/talktofit-3d-exercises), the bodies of [human-muscle-rig](https://github.com/robin38n/human-muscle-rig) made from BodyParts3D, the machines of [gym3d](https://github.com/devteamdrew/gym3d), the body shapes of [Anny](https://github.com/naver/anny) and MakeHuman, and the names of [MoveKit](https://github.com/movekit-dev/exercise-database). Thank you.
