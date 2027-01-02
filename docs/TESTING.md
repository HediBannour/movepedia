# What is tested, and what is not

Everything that the site says it does has a check that runs. This page says which one, and what nobody has tried yet.

| Command | What it does |
|---|---|
| `pnpm data` | Reads every text file of the library: shape, links, sources, licences, the words that need care |
| `pnpm test` | Runs the rules: search, programmes, formulas, safety, server, synchronisation. Three of these tests ask Python or ffmpeg to read what we write, and are left out on a computer without them |
| `pnpm types` | Checks the types of all the code |
| `pnpm e2e` | Opens the built site in Chromium, Firefox and WebKit (the engine of Safari), with the real server and an empty database |
| `pnpm links` | Follows every link of every page. `--outside` also tries the addresses of other sites |
| `npx tsx tools/check-citations.ts` | Finds every quotation again on PubMed, word for word |
| `node tools/weigh.mjs` | Measures speed, size and memory of each kind of page on a slow phone made of software |
| `pnpm online` | Looks at a published site from outside |

## What the site promises

| What it says | How we know |
|---|---|
| The figure turns, slows down, stops, goes picture by picture, also with the keyboard alone | `e2e/promises.spec.ts` |
| Click a muscle to know its name and see its exercises | `e2e/promises.spec.ts` |
| Every exercise in 3D shows a mistake next to the good form | `pnpm data` refuses one without; `e2e/promises.spec.ts` compares them on the page |
| Six bodies | `e2e/promises.spec.ts` shows them one after the other, and the first one again |
| Without 3D, three pictures and the words stay | `e2e/promises.spec.ts`, in a browser whose 3D was taken away |
| Nothing moves by itself for people who ask for less movement | `e2e/promises.spec.ts` |
| Films, pictures, GIF, 3D files, on a background of your choice | `e2e/promises.spec.ts` opens the files that are saved; each kind was also read by another program (ffmpeg, gltf-validator, unzip) |
| Search finds a word with a mistake in it | `packages/data/test`: 100 requests, the right exercise among the first five in 95 of them |
| Programmes use only your equipment, keep to your time and balance the movements | `packages/coach/test`: 200 kinds of people |
| Pain, an injury or an illness stops the programme and the assistant | `packages/coach/test`, with sentences in English and French |
| The assistant never invents an exercise or a publication | `apps/api/test`; 100 trick questions with the free model of Cloudflare: none invented |
| The log survives, on the device, without a network | `packages/coach/test` reads 500 sessions back; `e2e/keep.spec.ts` cuts the network |
| Strong and Hevy files can be imported | `packages/coach/test`, and 13 of 14 real files that their owners had made public |
| Favourites, collections, comfort and theme are kept | `e2e/promises.spec.ts` |
| The timer keeps time when the screen is off | `e2e/promises.spec.ts` lets the page sleep |
| No request to another company, no cookie without an account | `e2e/promises.spec.ts` listens to fourteen pages |
| One visit out of twenty is counted, with the address of the page alone, and never if you refuse | `e2e/promises.spec.ts` reads what is sent |
| An account asks for nothing, follows you on two devices, and can be erased | `e2e/service.spec.ts` and `apps/api/test`, which read the database afterwards |
| Two devices that change the same thing without a network keep both versions | `packages/coach/test`, `apps/api/test`, and `e2e/account.spec.ts` with two browsers |
| On a device that already holds somebody's log, nothing is sent before a choice | `e2e/account.spec.ts` listens to what leaves |
| A recovery code still works when the network stops before the new one arrives | `apps/api/test` and `e2e/account.spec.ts` |
| The free limits of a day are not passed, even if every allowance is used to its end | `apps/api/test` reads what each request costs in the database and adds it all up |
| Feedback, dangers and votes arrive | `e2e/service.spec.ts` |
| The whole library opens without a network after one download | `e2e/keep.spec.ts` |
| Pages print without menus | `e2e/promises.spec.ts` |
| The instructions are read aloud | `e2e/promises.spec.ts` with a voice made for the test; by hand with the voices of Linux in Chrome |
| No serious accessibility error | `e2e/pages.spec.ts`: the axe rules on every kind of page, light and dark, on a phone and on a computer; `e2e/reach.spec.ts`: everything can be reached and left with the keyboard |
| Two lines show an exercise on another site | `e2e/open.spec.ts`, from another address |
| An agent can use the library | `apps/api/test` and `e2e/open.spec.ts`; by hand with Claude Code and OpenCode |
| A movement that somebody proposes is checked, built and drawn before anybody looks | `packages/data/test`; the whole robot was run once in a container, with a movement made for the test |
| Feet on the floor, hands on the bar, joints within their limits, nothing that goes through the body or through the other limb | `packages/player/check`, on every movement, for both bodies ([the list](MOVEMENTS.md#for-maintainers)) |

## What nobody has tried yet

- **No health professional and no reader has reviewed a page.** Programs check that a page is complete, not that it is right. An AI has checked 248 of the best-known exercises, compared them with their pictures and corrected what was wrong: those pages say so, and that no person has reviewed them. It has read the text of all the others too, and they stay closed to search engines.
- **No disabled person has used the site.** A screen reader was driven by a program, which is not the same as being used by somebody who depends on it.
- **No real phone.** Phones are imitated by a browser on a computer: the 30 pictures per second that we aim for on a cheap phone are not proven. `pnpm demo --phone` measures yours.
- **No passkey of Apple.** Chromium and Firefox were tried with their own passkeys, the engine of Safari with one made by the test.
- **No key of Groq.** The assistant was tried with its rules and with the free model of Cloudflare.
- **The robots have never run on GitHub itself.** They were read by actionlint, and the one for contributions was run from beginning to end in a container.
- **The iPhone and Android examples were never compiled.**

If one of these is easy for you, [your help is worth a lot](../CONTRIBUTING.md).
