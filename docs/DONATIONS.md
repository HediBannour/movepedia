# Gifts of money

Movepedia takes no money today, and the About page says so. This page is for the day when the free plans are no longer enough. Nobody has checked it who is paid to know the law: ask the tax office or an accountant before you open gifts.

## Rules that do not change

- A gift buys nothing: no badge, no extra function, no thanks on a page, no say in what a page tells. A gift with something in return is a sale, and is taxed like one.
- The accounts are public, line by line.
- The goal is a sum with a reason ("the domain name for two years"), and the call stops when the sum is there.
- No tax receipt, unless the tax office has confirmed in writing that the organisation may give one.

## Where the money can go

Read on 26 December 2026. Prices and rules change: read the sources again.

| | What it needs | What it costs | What it means in France |
|---|---|---|---|
| **1. An organisation that keeps the money for open projects**: [Open Source Europe](https://opensourceeurope.org/how-to-join/), on Open Collective | An open project of any size, one form. No association to found | 8 % of gifts made online, plus the fees of the card; 10 % of bank transfers | The money never belongs to a person of the project. It can only pay for the project, on an invoice. **The simplest honest way** |
| **2. A non-profit association** (*loi 1901*) | [Statutes signed by at least two people, the minutes of the first meeting and a declaration](https://www.service-public.gouv.fr/associations/vosdroits/F1119) | A bank account, and time every year | Donors get a tax reduction only if the association is of general interest: [no profit, no personal gain for its directors, not for a closed circle of people](https://bofip.impots.gouv.fr/bofip/5825-PGP.html), and in one of the fields of article 200 of the tax code. Ask first, by *rescrit* |
| **3. The person who publishes the site**, by Liberapay or GitHub Sponsors | An account | The fees of the card | Regular gifts linked to an activity are income of that person, [whatever they are called](https://bofip.impots.gouv.fr/bofip/4650-PGP.html), to be declared from the first euro, and social contributions may be due. No tax receipt. The publisher would then earn something from the site: they could no longer stay anonymous in the legal notice as easily |

A voluntary payment is usually outside VAT [when the giver receives no advantage of their own](https://bofip.impots.gouv.fr/bofip/162-PGP.html) (paragraphs 90 and 130). One more reason to give nothing in return.

## Open or close gifts

1. Get the agreement of the maintainers, as for any change of the rules ([GOVERNANCE.md](../GOVERNANCE.md)).
2. Write the address of the page that receives the gifts in `donations`, in `apps/site/src/lib/project.ts`.
3. Build. The About page then shows the address and the rule "a gift buys nothing". Nothing else changes: no banner, no window that opens, no reminder.
4. To close, write `null` again.
