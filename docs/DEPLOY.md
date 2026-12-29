# Put Movepedia online

Everything fits in the free plans of Cloudflare and Groq. Nothing here asks for a bank card; if a page asks for one, stop.

Nobody but the owner of the Cloudflare account can do this. Until then the workflows "Publish" and "Watch" do nothing.

## The first time, from your computer

1. **Fill in what only you can decide**, in `apps/site/src/lib/project.ts`: the address of the repository, an e-mail address for questions about personal data, and your name if you want it to appear.
2. **Sign in**: `cd apps/api`, then `pnpm exec wrangler login`.
3. **Create the database**: `pnpm exec wrangler d1 create movepedia`. Copy the identifier that it prints into `apps/api/wrangler.jsonc`, in place of the zeros. It is not a secret.
4. **Write the first line of the public log** in `data/roadmap.yaml`: replace `changes: []` with

   ```yaml
   changes:
     - date: '2027-01-15'
       text: { en: Movepedia opens., fr: Movepedia ouvre. }
   ```

5. **Build and check**: go back to the root of the repository, then `pnpm build`, `pnpm test`, `pnpm ready`. The last command must answer `Ready`.
6. **Create the tables**: `cd apps/api && pnpm exec wrangler d1 migrations apply DB --remote`.
7. **Publish**: `pnpm exec wrangler deploy`. This creates the Worker `movepedia` and the address `movepedia.sillageresearch.com`, with its certificate. It does not touch the other records of the domain. To see what would be sent without sending it: `pnpm exec wrangler deploy --dry-run`.
8. **Look from outside**: `pnpm online`, from the root.
9. **Close the door to floods**: read [If one address sends thousands of requests](#if-one-address-sends-thousands-of-requests), then decide. It takes two minutes in the dashboard, and it also concerns the other sites of the domain.

To use another address, change it in `apps/api/wrangler.jsonc` (`routes` and `ORIGIN`) and in `apps/site/astro.config.mjs`. Choose it before the first account is created: a passkey belongs to one address for ever.

## Open the repository

The films and bodies were written again many times while the project was private, and that past weighs far more than the files themselves. Open the repository with one commit:

```sh
git checkout --orphan public          # the same files, without the past
git commit -m "Movepedia opens"
gh repo create OWNER/movepedia --public
git push https://github.com/OWNER/movepedia.git public:main
```

Your own copy keeps the whole past on its branch `main`. Before the push, `pnpm ready` looks for keys and private notes.

## The assistant (optional)

Without a key, the assistant still answers, with rules only.

1. Create a free account and a key at [console.groq.com](https://console.groq.com). Do not add a means of payment: on the free plan, a day with too many questions ends with a refusal, not with a bill.
2. In the settings of the Groq organisation, open "Data controls" and turn on **Zero Data Retention**. The privacy page of the site tells readers what is kept: make sure that it says the same thing as your settings.
3. `cd apps/api && pnpm exec wrangler secret put GROQ_API_KEY`, then paste the key. It must never be written in a file of the repository.

When Groq is out of reach, a model on Workers AI answers instead, at most `ASSISTANT_CLOUDFLARE_DAY` times a day, which stays inside the free allocation. On the free Workers plan, going over it gives an error and not a bill.

## Afterwards, from GitHub

1. In Cloudflare, create an API token for this project only: **Workers Editor** on the Worker `movepedia`, and **D1 Write** on the account. Do not use a token that can touch other Workers or DNS records.
2. In the GitHub repository, open **Settings › Environments**, create `production`, allow only the branch `main`, and add yourself as a required reviewer. Put `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` there as secrets.
3. In **Settings › Secrets and variables › Actions › Variables**, add `PUBLISH` with the value `on`. With another address, also add `SITE_URL`.
4. In **Settings › Branches**, protect `main`: a pull request, one review, and the check "check".
5. In **Settings › Code security**, turn on private vulnerability reporting, secret scanning and push protection.

To open a language that was translated and read, add its code to the variable `MOVEPEDIA_LANGUAGES`: see [TRANSLATING.md](TRANSLATING.md).

From then on, every change of `main` is checked, waits for your approval, then goes online. Four times a day, "Watch" opens an issue if the site does not answer or if a danger report is waiting.

## What the free plans count together

The daily limits belong to the **Cloudflare account**, not to Movepedia. Another site or program on the same account uses them too, and suffers with us when they are reached.

| Limit | Shared by | When it is reached |
|---|---|---|
| 100,000 requests to Workers a day | Every Worker of the account. Pages, films and data are files: they do not count. An address that does not exist does | Accounts, votes, feedback, assistant and MCP refuse until midnight UTC; the pages stay open |
| 5 million rows read and 100,000 rows written a day in D1 | Every database of the account | [Every query fails until midnight UTC](https://developers.cloudflare.com/changelog/post/2026-09-01-d1-free-tier-limit-enforcement/), also those of the other programs |
| 500 MB in one D1 database | – | Nothing new can be saved. Look with `pnpm admin today`; the nightly cleaning removes what is old |
| 10,000 units of Workers AI a day | Every program of the account | The assistant answers with its rules |

Our own limits stay below: they are in `apps/api/src/limits.ts`, one line for each kind of request. `apps/api/test/api.test.ts` measures what each one costs in the database and adds them up as if every one was used to its end on the same day: less than 80,000 rows written and 2.5 million read. `SHOW=1 pnpm vitest run apps/api/test/api.test.ts -t allowance` prints the table. Look at it before you raise a limit.

### If one address sends thousands of requests

Our server refuses them and writes nothing, but each refusal still counts as one of the 100,000 requests of the day. Cloudflare can refuse them before they count, for free, with one [rate limiting rule](https://developers.cloudflare.com/waf/rate-limiting-rules/) for the whole domain: Security, Security rules, Rate limiting.

- Paths: those that begin with `/api/`, and `/mcp`.
- Block an address for 10 seconds after 20 requests in 10 seconds. One address alone then cannot use up a day. A reader who sends years of sessions at once is asked to wait a little, and the site goes on by itself.

On the free plan the rule can only look at the path, not at the name of the site: **it also covers the other sites of the domain**. If one of them has paths that begin with `/api/`, make sure that 20 requests in 10 seconds are enough for it, or choose a higher number. There is only one such rule for each domain.

Even with this rule, somebody determined who has many addresses can use up a day. The pages, films, tools and data stay open; accounts, votes, feedback and the assistant come back at midnight UTC.

## If something goes wrong

| Problem | What to do |
|---|---|
| The new version is broken | `cd apps/api && pnpm exec wrangler rollback`. The previous version comes back within a minute |
| One page is dangerous | Add `withdrawn` to its `flags`, then publish. It leaves the site, the data and the offline copy |
| The database was damaged | `pnpm exec wrangler d1 time-travel info DB --timestamp=2027-01-15T10:00:00Z`, then `restore` with the same words. The free plan goes back seven days. **This replaces everything written since**: note the bookmark that the command prints, it undoes the restoration |
| The Groq key leaked | Delete it at console.groq.com, create another one, and put it again. The site keeps working in between |
| Too many requests | The free plan stops the server for the rest of the day (UTC). The pages are files and stay open; only accounts, votes, feedback and the assistant wait |
| You want to stop everything | `pnpm exec wrangler delete`, then remove the database in the dashboard. Accounts are lost: tell people first |

## Every week

```sh
pnpm admin feedback     # what is waiting, dangers first
pnpm admin answer CODE done "What was done"
pnpm admin draft CODE page "Other name"   # makes a file from a proposed exercise; without a page, shows the closest ones
pnpm admin today        # how much of the daily limits is used
pnpm admin week         # a summary without personal data, to read before publishing it
```

Every month, keep a copy of the messages and totals on your own computer, never in the repository. Write it over the copy of the month before: the privacy page promises that a message disappears from it after a month.

```sh
cd apps/api
pnpm exec wrangler d1 export movepedia --remote --table feedback --table tally --table visits --table faults --output ../../../movepedia-copy.sql
# To read it again, in a new database on this computer:
pnpm exec wrangler d1 execute movepedia --local --persist-to /tmp/copy --file ../../../movepedia-copy.sql
```

Never copy the accounts, as the same page promises. If they are lost, `time-travel` brings back the last seven days, and what people wrote is still on their own devices.

A danger report must be examined within seven days: see [GOVERNANCE.md](../GOVERNANCE.md).

## Without Cloudflare

`apps/site/dist` is a folder of files. Any host can serve it, for example GitHub Pages. In a sub-folder, build with its name: `BASE_PATH=/movepedia SITE_URL=https://example.org pnpm build`. Exercises, tools, programmes, log and offline copy work; accounts, votes, feedback, the questions to the AI and the MCP server need `apps/api`. The security headers are in `apps/site/dist/_headers`: another host must be told to send them.
