# Add a language

Movepedia is written in English and in French. Every other language is a folder of text files, `translations/<language>`, in the `.po` format that translators already have programs for: [Poedit](https://poedit.net), [OmegaT](https://omegat.org), [Lokalize](https://apps.kde.org/lokalize/), [Weblate](https://weblate.org). You do not need to know how to code.

**Spanish is waiting for its readers.** The words of the site, the long pages, the guides and the first 50 exercises are drafted in [`translations/es`](../translations/es). An AI wrote them and nobody has read them. If you speak Spanish, reading them is the most useful thing that you can do today.

## What we promise to readers

1. **Nothing appears before a person has read it.** The draft of a machine is marked "fuzzy" in the file ("Needs work" in Poedit). Read it, correct it, take the mark off: you then say that a person who speaks this language has read this text. An AI never takes a mark off.
2. **A language opens when 95 % of its words are read**, those of the exercises apart. Before that, `pnpm ready` refuses to publish it and search engines may not list it.
3. **Exercises open one by one.** A page enters the language when all its words are read, those of its muscles, equipment, mistakes and warnings included. Until then the lists and the search of this language leave it out, and its page stays in English and in French.
4. **A text whose English has changed waits for a new reading.** Its translation stays in the file, with the English of before next to the new one.
5. **The words are yours.** Never copy the text of another site, book or application.

Reading a translation is not the review of a professional. Someone who approves the movement itself signs the page: see [how a page is reviewed](REVIEW.md).

## How to do it

```sh
pnpm install
pnpm translate start pt          # makes translations/pt with everything to translate; not needed for Spanish
pnpm translate status pt         # how much is translated, and how much a person has read
pnpm translate check             # says what is wrong in the files
```

Then open the files with your program, in this order:

| File | What is in it | English words |
|---|---|---|
| `words.po` | Muscles, equipment, levels, warnings. Begin here: the other files use these words | 1,300 |
| `interface.po` | The buttons and sentences of the site | 5,700 |
| `guides.po` | Guides, tests and ideas | 3,200 |
| `pages.po` | About, privacy, licences and the other long pages | 2,700 |
| `exercises.po` | The first 50 exercises | 3,900 |

`pnpm translate add pt 100` adds the hundred exercises that people look for most, and `pnpm translate add pt push-up lunge` adds those that you name.

To see the site in your language, drafts included, on your own computer only:

```sh
MOVEPEDIA_LANGUAGES=pt MOVEPEDIA_DRAFTS=1 pnpm build
pnpm preview
```

Send your files as a pull request, even unfinished. If you do not use GitHub commands, press the pencil on the page of the file, or attach the file to an issue.

## How to write

- **Speak as people speak in a gym or at home.** The name of an exercise is the one that people say and search for, not the word for word translation. Give the other names too, separated by `;`, and `-` when there are none.
- **Short orders.** "Bend your knees", not "One should proceed to bend the knees". Choose one way to speak to the reader and keep it; the Spanish draft uses *usted*.
- **A warning keeps its strength.** Do not soften it, do not add to it. If you are not sure, leave the text empty: it stays in English.
- **Keep the signs**: `{n}` is replaced by a number, `<strong>` and `[…](…)` are links and bold words, `` `…` `` is code. `pnpm translate check` stops when one of them is lost.
- The French text is shown as a note, to help when the English can be understood in two ways.

## What does not work yet

- **Plurals.** The site knows "one" and "several". A language with more forms, such as Polish or Arabic, needs a change of the code first.
- **Languages written from right to left.** The pages have not been tried.
- **The assistant and the form to propose an exercise** stay in English and in French. The rules that answer words about pain, illness or danger are written and tested in these two languages; opening the assistant in a third one without them would not be safe.
- **All 2,000 exercises in a third language.** The free plan of Cloudflare takes 20,000 files for one site and Movepedia already has about 18,500, most of them 3D films. A third language with a few hundred exercises fits; with all of them, the films must first move to a second free Worker.

## For the people who publish

Name the languages in `MOVEPEDIA_LANGUAGES`, separated by spaces: before `pnpm build` on a computer, or in **Settings › Secrets and variables › Actions › Variables** on GitHub. `pnpm ready` says no while one of them is not open, or when the build shows drafts.
