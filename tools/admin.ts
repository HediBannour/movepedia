/**
 * Work on the feedback from this computer. The site has no administration page: only the owner of the Cloudflare account can run this.
 *
 *   pnpm admin feedback                          what is waiting, dangers first
 *   pnpm admin answer CODE done "What was done"  open, done or refused; the person sees the answer with the code
 *   pnpm admin draft CODE page "Other name"       turns a proposed exercise into a file of data/exercises, like an existing page;
 *                                                the other name is the one in the language that its author did not write
 *   pnpm admin today                             how much of the daily limits is used
 *   pnpm admin week                              writes the summary of the week in build/week/
 *
 * Add --local to work on the copy of the database on this computer.
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { FAULTS, VISITS } from '../apps/api/src/count'
import { DAY } from '../apps/api/src/limits'
import { readCode } from '../apps/api/src/random'
import { check, load, print } from '../packages/data/src/files'
import { closest, draft, Proposal } from '../packages/data/src/proposal'
import { anonymous, readable, summarise, type Report, type Week } from '../apps/api/src/week'

const root = path.resolve(import.meta.dirname, '..')
const all = process.argv.slice(2)
const local = all.includes('--local')
const at = all.indexOf('--state')
const [command, ...given] = all.filter((a, i) => a !== '--local' && a !== '--state' && (at < 0 || i !== at + 1))

/** A text inside SQL. D1 has no parameters on the command line. */
const quote = (text: string) => {
  if (text.includes('\0')) throw new Error('This text holds a character that cannot be stored')
  return `'${text.replaceAll("'", "''")}'`
}
function ask<T>(sql: string): { rows: T[]; changes: number } {
  const place = local ? ['--local', ...(at < 0 ? [] : ['--persist-to', path.resolve(all[at + 1])])] : ['--remote']
  const said = execFileSync('npx', ['wrangler', 'd1', 'execute', 'movepedia', ...place, '--json', '--command', sql], { cwd: path.join(root, 'apps/api'), encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  const [answer] = JSON.parse(said.slice(said.indexOf('['))) as { results: T[]; meta: { changes?: number } }[]
  return { rows: answer.results, changes: answer.meta.changes ?? 0 }
}
const stop = (message: string): never => {
  console.error(message)
  process.exit(1)
}

if (command === 'feedback') {
  const { rows } = ask<Report>("SELECT * FROM feedback WHERE status IN ('new', 'open') ORDER BY kind = 'danger' DESC, created LIMIT 200")
  for (const r of rows.map(readable)) console.log(`${r.id}  ${r.kind}  ${new Date(r.created).toISOString().slice(0, 10)}  ${r.status}  ${r.about || '-'}\n    ${anonymous(r.text).replace(/\s+/g, ' ')}\n`)
  console.log(`${rows.length} waiting`)
} else if (command === 'answer') {
  const [typed, status, text = ''] = given
  if (!typed || !['open', 'done', 'refused'].includes(status) || (status !== 'open' && !text.trim())) stop('pnpm admin answer CODE open|done|refused "answer"')
  if (text.length > 2000) stop('The answer is longer than 2,000 characters')
  const { rows } = ask<{ id: string }>(`UPDATE feedback SET status = ${quote(status)}, reply = ${quote(text.trim())}, changed = ${Date.now()} WHERE id = ${quote(readCode(typed))} RETURNING id`)
  console.log(rows.length ? `${rows[0].id} is now "${status}"` : stop('No feedback has this code'))
} else if (command === 'draft') {
  const [typed = '', name, other = ''] = given
  const [row] = ask<Report>(`SELECT * FROM feedback WHERE kind = 'page' AND id = ${quote(readCode(typed))}`).rows
  if (!row) stop('No proposed exercise has this code')
  const page = Proposal.parse(JSON.parse(row.text))
  const { exercises } = load(root)
  const like = exercises.find((e) => e.slug === name)
  const language = page.language === 'fr' ? 'English' : 'French'
  if (!like || !other.trim()) {
    console.log(JSON.stringify(page, null, 2))
    stop(`\n${name && !like ? `No page is called ${name}. ` : ''}Say which page it looks like, because its kind of movement, breathing, precautions and mistakes are copied, then the ${language} name. The closest:\n${closest(page, exercises).map((e) => `  pnpm admin draft ${row.id} ${e.slug} "${language} name"`).join('\n')}`)
  }
  const made = draft(page, like!, other.trim(), exercises)
  const target = path.join(root, 'data/exercises', `${made.slug}.yaml`)
  const same = exercises.find((e) => e.slug === made.slug || [e.name.en, e.name.fr].some((n) => [page.name, other.trim()].some((x) => x.toLowerCase() === n.toLowerCase())))
  if (same) stop(`This exercise is already in data/exercises/${same.slug}.yaml`)
  fs.writeFileSync(target, print(made))
  ask(`UPDATE feedback SET status = 'open', changed = ${Date.now()} WHERE id = ${quote(row.id)} AND status = 'new'`)
  console.log(`Written: data/exercises/${made.slug}.yaml${page.mistakes ? `\nMistakes that the author describes:\n${page.mistakes}` : ''}\nStill to do before it can be published:`)
  for (const p of check(load(root)).filter((x) => x.startsWith(`${made.slug}:`))) console.log(`  ${p}`)
  console.log(`Read every line, translate, run "pnpm data", publish, then: pnpm admin answer ${row.id} done "The page is online"`)
} else if (command === 'today') {
  const day = new Date().toISOString().slice(0, 10)
  const used = new Map(ask<{ what: string; count: number }>(`SELECT what, count FROM quota WHERE day = '${day}' AND who = '*'`).rows.map((r) => [r.what, r.count]))
  const config = fs.readFileSync(path.join(root, 'apps/api/wrangler.jsonc'), 'utf8')
  const set = (name: string) => new RegExp(`"${name}": "([^"]+)"`).exec(config)?.[1] ?? ''
  const limits: [string, number][] = [...Object.entries(DAY).map(([what, x]) => [what, x.all] as [string, number]), ['visit', VISITS], ['fault', FAULTS], ...set('GROQ_MODELS').split(',').map((m) => [`groq:${m}`, Number(set('ASSISTANT_GROQ_DAY'))] as [string, number]), ['cloudflare', Number(set('ASSISTANT_CLOUDFLARE_DAY'))]]
  for (const [what, most] of limits) {
    const n = used.get(what) ?? 0
    console.log(`${what.padEnd(28)} ${String(n).padStart(6)} of ${most}${n >= most * 0.7 ? '   <- more than 70 %' : ''}`)
  }
  const { rows: [seen] } = ask<{ n: number | null }>(`SELECT sum(count) AS n FROM visits WHERE day = '${day}'`)
  console.log(`About ${seen?.n ?? 0} pages seen today. Requests to the server are counted by Cloudflare: Workers & Pages, movepedia, Metrics (100,000 a day on the free plan).`)
} else if (command === 'week') {
  const now = Date.now()
  const since = new Date(now - 7 * 86_400_000).toISOString().slice(0, 10)
  const week: Week = {
    reports: ask<Report>(`SELECT * FROM feedback WHERE status IN ('new', 'open') OR changed >= ${now - 7 * 86_400_000} LIMIT 5000`).rows,
    faults: ask<Week['faults'][number]>(`SELECT message, page, sum(count) AS count FROM faults WHERE day >= '${since}' GROUP BY message, page ORDER BY count DESC LIMIT 20`).rows,
    votes: ask<Week['votes'][number]>('SELECT idea, n FROM tally WHERE n > 0 ORDER BY n DESC LIMIT 20').rows,
    visits: ask<{ n: number | null }>(`SELECT sum(count) AS n FROM visits WHERE day >= '${since}'`).rows[0]?.n ?? 0,
  }
  const { work, draft, late } = summarise(week, now)
  const folder = path.join(root, 'build/week')
  fs.mkdirSync(folder, { recursive: true })
  const day = new Date(now).toISOString().slice(0, 10)
  fs.writeFileSync(path.join(folder, `${day}-work.md`), work)
  fs.writeFileSync(path.join(folder, `${day}-draft.md`), draft)
  console.log(`${draft}\nbuild/week/${day}-work.md is for you: it holds messages.\nbuild/week/${day}-draft.md holds totals only. Read it, then copy it into "changes" in data/roadmap.yaml to publish it.${late ? `\n\n${late} danger report(s) older than 7 days!` : ''}`)
} else stop('pnpm admin feedback | answer CODE open|done|refused "answer" | draft CODE page "other name" | today | week   [--local]')
