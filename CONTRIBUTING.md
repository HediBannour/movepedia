# Contribute

Thank you for your help. You may write to us in English or in French.

## The rules that protect readers

1. **Write it yourself.** Never copy a text, a picture, a film or a 3D file from a site, a book or an application, even with small changes. Watch, understand, close the page, then write.
2. **Say where it comes from** if you use open work by others. We accept MIT, Apache 2.0, BSD, ISC, Unlicense, CC0, CC BY and the UK Open Government Licence. "Free to download" is not a licence. CC BY-SA, CC BY-NC and GPL cannot be mixed with the rest, so we cannot take them.
3. **Promise nothing about health.** No diagnosis, no treatment, no "good for back pain". A number needs a publication, with the words that support it.
4. **Do not claim a review that did not happen.** Only a professional who agreed in writing appears as a reviewer. A text written by an AI is welcome if you have read it and checked it; an AI is never a reviewer.
5. **People who may be at risk** (pregnancy, frailty, disability, children): the page is marked `sensitive` and stays hidden until a named professional approves it.

What you send is published under the licences of Movepedia: MIT for code, CC BY 4.0 for texts and data.

## Without installing anything

- **A sentence is wrong or unclear.** Open the file of the exercise in [`data/exercises`](data/exercises), press the pencil on GitHub, correct, and propose the change.
- **Something could hurt somebody.** Use "Report a danger" on the page of the exercise. A warning appears on the page at once.
- **A movement is missing.** Vote for it in the list of wanted movements on the site, or write its page with the form [Propose an exercise](https://movepedia.sillageresearch.com/en/propose/). You need no account, and a code tells you what was decided.
- **You are a health or sports professional, or you know these exercises well.** Open an issue "Review by a professional". You receive a file that opens in your browser and shows ten pages with their movements; you say what is right and what is not. Your name appears on the pages that you approve, and only on those: see [how a page is reviewed](docs/REVIEW.md).
- **You speak another language.** Spanish is drafted and waits for people who read it; other languages can begin. The files open in Poedit, without any code: see [how a language opens](docs/TRANSLATING.md).

## A new exercise

One exercise is one text file. Copy the file of a similar exercise in `data/exercises`, name it after the exercise (`side-lunge.yaml`), and change every line. The order of the lines stays the same.

| Line | What to write |
|---|---|
| `id` | The next free number, `mv-` and four digits. It never changes afterwards |
| `name`, `aliases` | English and French |
| `pattern`, `position`, `goals`, `equipment`, `muscles`, `breathing`, `cautions` | Words that already exist in [`data/vocabulary`](data/vocabulary) |
| `steps` | Three to six short orders, the same number in both languages. If you only know one language, write it and say so: somebody will translate |
| `mistakes` | From [`mistakes.yaml`](data/vocabulary/mistakes.yaml), or a new one with its correction |
| `easier`, `harder` | Names of files. Each must name the other one back |
| `animation` | `null` if there is no movement yet. The page says it honestly |
| `sources` | `movepedia` for what you wrote, and any other work you used |
| `reviews` | `[]`: nobody has read it yet. Only `pnpm review` writes here ([how](docs/REVIEW.md)) |

The movement itself can also be written as text: see [`docs/MOVEMENTS.md`](docs/MOVEMENTS.md).

## Check it before you send it

```sh
pnpm install
pnpm data            # is the file complete, do all names exist?
pnpm contribution    # writes a report and pictures of the movement in build/contribution/
```

If you cannot run these commands, send the change anyway: the same checks run on GitHub. Open the check named "Contribution" to read the report and see the pictures.

Then a person reads your page and looks at the pictures. A page is merged when the checks are green and somebody other than its author has read it. See [how decisions are made](GOVERNANCE.md).

## Code

`pnpm test` runs the tests, `pnpm types` checks the types, `pnpm build && pnpm e2e` opens the site in three browsers. A new dependency needs a reason and an open licence. Movepedia must work without an account, without a camera, on a slow telephone, with a keyboard and with a screen reader; a change that breaks one of these cannot be merged.
