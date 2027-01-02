# Have a page read by a person

Every page says who has read it, or that nobody has. The texts were written with the help of an AI: until a person has read a page completely, it says "Not reviewed yet", and pages made for people who may be at risk are not published at all. Search engines are asked to leave a page aside until a person has read it, or until [an AI has checked it](#what-an-ai-can-do), which the page then says.

A signature covers the words, the movement and the language that were read, and nothing else. A fingerprint of them is kept with it. If one word or the movement changes afterwards, `pnpm data` refuses the page until the same person has read it again or their signature is taken away.

## Two kinds of readers

| | Who | What appears on the page |
|---|---|---|
| `peer` | Somebody who practises or teaches these exercises and has read the page completely | "Reviewed by …" with their name |
| `professional` | A health or sports professional who has agreed **in writing** that their name and profession appear | "Approved by …" with their name and profession |

A page marked `sensitive` (wheelchair, pregnancy, frailty, children) needs a professional **in every language** before it appears anywhere: on the site, in the data, in the offline copy.

An AI is never a reader. Somebody who wrote a page is not its reader either.

## What an AI can do

An AI can read a page again in every language, compare it with the movement and with each mistake in pictures, measure the angles that the words speak of, and correct what is wrong. Then it says so:

```sh
pnpm review check launch-1 diamond-push-ups --by "Claude Opus 5.6"     # groups of pages, or pages by their name
```

This is not a review, and the page never says that it is one. It still reads "Not reviewed yet", followed by "checked by an AI", with the name of the AI and the date. What changes is that search engines may show the page. The lines are in `data/checks.yaml`, apart from the reviews, with the same fingerprint: as soon as a word or the movement changes, the page is closed to search engines again and waits for a new check.

- Check what you have really read and looked at, page by page. A program that only counts words has checked nothing.
- A page marked `sensitive`, or made for an audience, is refused: only a professional can open it.
- A person who reads the page afterwards replaces the check: their name appears instead.

## For the maintainer

```sh
pnpm player                                       # once, for the 3D
pnpm review pack launch-1 --lang fr               # ten pages, about half an hour of reading: build/review/launch-1-fr.html
pnpm review pack wheelchair --lang fr             # all pages for one audience, hidden or not
pnpm review pack push-up bird-dog --lang en --flat    # pages that you choose, without the 3D: a smaller file
```

`launch-1` to `launch-5` are the fifty exercises that most people look for. The result is one file. It opens in any recent browser without a network, shows the movement and each mistake in 3D, and keeps the answers on the reader's own device. Send it with one of the letters below. The reader sends back a small `.json` file:

```sh
pnpm review read answers.json                     # what they think, page by page. Changes nothing
```

1. Correct what they ask for, and send them the corrected pages again.
2. For a professional, wait for the written agreement and check that the person exists: a public register, a page of their practice, a call. Keep the agreement out of this repository.
3. Sign the pages that they approve as they are:

```sh
pnpm review read answers.json --write --agreement "letter of 2027-01-12"
pnpm data
pnpm review list                                  # who has read what, and what is waiting
```

The tool refuses a page that has changed since it was sent, a page approved with a doubt in one of its parts, and a professional without a written agreement. To take a signature away, remove its line under `reviews` in the file of the exercise.

## Letter to a professional

> Hello,
>
> Movepedia is a free and open encyclopedia of movement: no advertising, no subscription, no data sold. Its pages were written with the help of an AI, and they say so. I am looking for a **[physiotherapist, sports physician, coach …]** to read some of them.
>
> The file attached holds **[ten]** pages. It opens in your browser and needs no network. For each part you say whether it is right, what should change, or that you cannot judge it. It takes about half an hour. At the end you save a small file and send it back to me.
>
> Your name and profession appear only on the pages that you approve, only if you answer this message with "I agree that my name and profession appear on the pages that I approve", and you can have them removed at any time. The work is not paid: Movepedia has no money. You may say no to any page.
>
> Thank you,

> Bonjour,
>
> Movepedia est une encyclopédie du mouvement, gratuite et ouverte : sans publicité, sans abonnement, sans vente de données. Ses fiches ont été écrites avec l'aide d'une IA, et elles le disent. Je cherche **[un ou une kinésithérapeute, médecin du sport, coach …]** pour en relire quelques-unes.
>
> Le fichier joint contient **[dix]** fiches. Il s'ouvre dans votre navigateur, sans réseau. Pour chaque partie, vous dites si elle est juste, ce qu'il faut changer, ou que vous ne pouvez pas en juger. Comptez une demi-heure. À la fin, vous enregistrez un petit fichier et vous me le renvoyez.
>
> Votre nom et votre profession ne paraissent que sur les fiches que vous approuvez, et seulement si vous répondez à ce message « J'accepte que mon nom et ma profession paraissent sur les fiches que j'approuve ». Vous pouvez demander leur retrait à tout moment. Ce travail n'est pas payé : Movepedia n'a pas d'argent. Vous pouvez refuser n'importe quelle fiche.
>
> Merci,

## What a professional should know before signing

- You vouch for general information given to healthy adults, or to the audience that the page names. You do not treat anybody, and the site tells every reader to see a professional in case of pain, illness or doubt.
- Your insurance and the rules of your profession may say something about public advice: ask them if you are not sure.
- Say if you gain something from a page (you sell the equipment, you work for the brand). It is written down, and somebody else then reads that page.
