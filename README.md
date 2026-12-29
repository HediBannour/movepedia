# Movepedia

**A free, open encyclopedia of human movement.** [Lire en français](README.fr.md)

Every exercise plays in 3D on an anatomical body that you can turn, slow down and stop. You see the muscles that work, the usual mistakes beside the good form, and the steps in English and French. There is nothing to pay, no advertising, and no account to create.

![Push-up seen at three moments, with the muscles that work in red](data/pictures/strip/push-up.webp)

## What is inside

- **Exercises**: strength, stretching, yoga, Pilates, gymnastics, running, martial arts, movements for the desk. Most of them move in 3D, on a man, a woman, and often a larger or an older body. Each page has its steps, muscles, joint angles, breathing, precautions, easier and harder versions.
- **Tools that work without an account**: programmes made by rules, guided session, training log, timer, effort zones, heaviest load, energy needs, mobility and balance tests.
- **An assistant** that prepares a programme from a sentence. It chooses among exercises of the library and never invents one. It stops and sends you to a professional when you speak of pain, an injury or an illness.
- **Guides** in which every number names the publication it comes from, with the words of that publication.
- **Everything offline** after one download.

## What it is not

Movepedia is not medical advice. **No page has been reviewed by a health professional yet**, and each page says so. Movements for people who may be at risk (pregnancy, frailty, wheelchair users, children) stay hidden until a named professional has approved them.

The 3D movements were calculated from key poses, not recorded on people. Muscle roles are estimates, so we show no percentages.

## Use it in your own project

Everything is free, also in a product that you sell. Credit "Movepedia, CC BY 4.0" and the authors named in [`data/LICENSE.md`](data/LICENSE.md).

```html
<script type="module" src="https://movepedia.sillageresearch.com/player/v1/movepedia.js"></script>
<movepedia-exercise name="push-up" style="width:360px;height:420px"></movepedia-exercise>
```

| You want | Where |
|---|---|
| The data in JSON, CSV or SQLite | [The page "Open data"](https://movepedia.sillageresearch.com/en/open/) lists every address |
| A film, a GIF or a 3D file of one exercise | The button "Save as a file" on its page |
| To let an AI agent search the library | The MCP server at `/mcp` |
| To read the 3D files yourself | [`docs/FORMATS.md`](docs/FORMATS.md) |
| To know how programmes are built | [`docs/PROGRAMMES.md`](docs/PROGRAMMES.md) |
| Movepedia in your language | [`docs/TRANSLATING.md`](docs/TRANSLATING.md): Spanish is drafted and waits for readers |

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
| `packages/coach` | Programmes, formulas, safety rules. No dependency on the site |
| `tools/motion` | Makes a movement from key poses written as text |

## Help

You do not need to know how to code: correct a sentence, translate, report a mistake, propose an exercise on the site, or review pages if you are a professional. Start with [`CONTRIBUTING.md`](CONTRIBUTING.md).

- [How decisions are made](GOVERNANCE.md)
- [Security](SECURITY.md) and [code of conduct](CODE_OF_CONDUCT.md)
- [Put your own copy online for free](docs/DEPLOY.md)

## Licences

Code: [MIT](LICENSE). Texts and data: [CC BY 4.0](data/LICENSE.md). Movepedia stands on the work of others: the movements of [TalktoFit 3D](https://github.com/cihataykas/talktofit-3d-exercises), the bodies of [human-muscle-rig](https://github.com/robin38n/human-muscle-rig) made from BodyParts3D, the machines of [gym3d](https://github.com/devteamdrew/gym3d), the body shapes of [Anny](https://github.com/naver/anny) and MakeHuman, and the names of [MoveKit](https://github.com/movekit-dev/exercise-database). Thank you.
