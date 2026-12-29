/**
 * Looks at a contribution: is the page complete, where does it come from, how does it move?
 *   pnpm contribution [branch]          compares with that branch (main by default) and writes build/contribution/
 * report.md says what a reviewer must know; <page>.jpg shows the good form, then each mistake, at five moments.
 * Used by .github/workflows/contribution.yml. A movement needs python3 with numpy: see docs/MOVEMENTS.md.
 */
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { createServer } from 'vite'
import { parse } from 'yaml'
import { check, load, type Library } from '../packages/data/src/files'
import { licences, movements, origin, pages, promised, reach, type Change, type Finding } from '../packages/data/src/contribution'

const root = path.resolve(import.meta.dirname, '..')
const out = path.join(root, 'build/contribution')
const base = process.argv[2] ?? 'main'
fs.rmSync(out, { recursive: true, force: true })
fs.mkdirSync(out, { recursive: true })

const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64e6 })
const from = git('merge-base', base, 'HEAD').trim()
const changes: Change[] = [
  ...git('diff', '--name-status', '--no-renames', '--diff-filter=AM', from).split('\n').filter(Boolean).map((l) => ({ added: l[0] === 'A', file: l.split('\t')[1] })),
  ...git('ls-files', '--others', '--exclude-standard').split('\n').filter((f) => f && !/^data\/(motions|pictures|equipment)\//.test(f)).map((file) => ({ added: true, file })), // what make.py has just written does not count
]
const slugs = [...new Set(pages(changes))]
const sections: { title: string; findings: Finding[] }[] = []
const say = (title: string, findings: Finding[]) => void (findings.length && sections.push({ title, findings }))

say('Files', origin(changes))
const event = process.env.GITHUB_EVENT_PATH && JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')).pull_request
if (event) say('Author', [promised(event.body ?? '') ? { level: 'fine', text: 'The author says that this is their own work, under the open licences of Movepedia' } : { level: 'stop', text: 'Tick the first box of the description: is this your own work, under the open licences of Movepedia?' }])

/** The licence that GitHub reads in a repository. Null when it cannot tell. */
async function ask(repo: string): Promise<string | null> {
  const token = process.env.GH_TOKEN
  const answer = await fetch(`https://api.github.com/repos/${repo}/license`, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'movepedia', ...(token ? { authorization: `Bearer ${token}` } : {}) }, signal: AbortSignal.timeout(15_000) }).catch(() => null)
  const id = answer?.ok ? ((await answer.json()) as { license?: { spdx_id?: unknown } | null }).license?.spdx_id : null
  return typeof id === 'string' && id !== 'NOASSERTION' ? id : null
}

let library: Library | undefined
try {
  library = load(root)
  const problems = check(library)
  say('Page', problems.length ? problems.map((text) => ({ level: 'stop', text })) : [{ level: 'fine', text: `${slugs.length} page(s) follow the standard: ${slugs.join(', ') || 'none changed'}` }])
  const known = new Set((parse(git('show', `${from}:data/vocabulary/sources.yaml`)) as { id: string }[]).map((s) => s.id))
  say('Licences', await licences(library, slugs, known, ask))
  say('Movements', movements(library, slugs))
} catch (e) {
  say('Page', [{ level: 'stop', text: String(e instanceof Error ? e.message : e) }])
}

// Which movements to watch: those written in a changed set, and those of the changed pages.
const sets = changes.map((c) => /^tools\/motion\/engine\/sets\/(\w+)\.py$/.exec(c.file)?.[1]).filter((s) => s !== undefined)
const moving = new Set(library?.exercises.filter((e) => slugs.includes(e.slug) && e.animation).map((e) => e.animation!.file))
if (sets.length) {
  const engine = path.join(root, 'tools/motion/engine')
  const parts = fs.readdirSync(engine).filter((f) => f.endsWith('.py')).map((f) => f.replace('.py', ''))
  say('Reading the set', sets.flatMap((s) => reach(s, fs.readFileSync(path.join(engine, 'sets', `${s}.py`), 'utf8'), parts)))
  const work = path.join(root, 'build/contribution-motion')
  const names = sets.length > 3 ? [] : sets.map((s) => `set:${s}`)
  const made = names.length
    ? spawnSync('python3', ['tools/motion/make.py', ...names], { cwd: root, encoding: 'utf8', env: { ...process.env, MOTION_WORK: work } })
    : { status: 1, stdout: '', stderr: 'More than three sets changed: send them one after the other.' }
  const lines = `${made.stdout}\n${made.stderr}`.split('\n').filter((l) => /^(FAIL|MISS|SAME|WRIST|FLOOR|REACH|TWIST|\w*Error)|More than/.test(l))
  if (made.status === 0) for (const e of JSON.parse(fs.readFileSync(path.join(work, 'data/catalog.json'), 'utf8')) as { id: string }[]) moving.add(e.id)
  say('Making the movement', [
    ...lines.slice(0, 40).map((text): Finding => ({ level: /^FAIL|Error|More/.test(text) ? 'stop' : 'look', text })),
    made.status === 0 && !lines.some((l) => /^FAIL/.test(l)) ? { level: 'fine', text: 'Made from its text, on both bodies' } : { level: 'stop', text: 'The movement could not be made' },
  ])
}
const watch = [...moving].filter((id) => ['m', 'f'].every((s) => fs.existsSync(path.join(root, 'data/motions', s, `${id}.mvm`)))).slice(0, 60)
for (const id of moving) if (!watch.includes(id)) say('Movements', [{ level: 'stop', text: `${id}: no movement of that name can be made` }])

if (watch.length) {
  const seen: Finding[] = []
  for (const sex of ['male', 'female']) {
    execFileSync('npx', ['tsx', 'packages/player/check/all.ts', sex, 'only', watch.join(',')], { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] })
    for (const r of JSON.parse(fs.readFileSync(path.join(root, `build/check/only/${sex}.json`), 'utf8')) as { id: string; errors: string[]; foot: number | null; palm: number | null; under: number | null }[]) {
      for (const text of r.errors) seen.push({ level: 'stop', text: `${r.id}, ${sex} body: ${text}` })
      if (Math.max(Math.abs(r.foot ?? 0), Math.abs(r.palm ?? 0)) > 1) seen.push({ level: 'look', text: `${r.id}, ${sex} body: a foot or a hand is ${Math.max(Math.abs(r.foot ?? 0), Math.abs(r.palm ?? 0))} cm away from the floor that it should touch` })
      if ((r.under ?? 0) < -1.5) seen.push({ level: 'look', text: `${r.id}, ${sex} body: goes ${-(r.under ?? 0)} cm below the floor` })
    }
  }
  say('Contacts', seen.length ? seen : [{ level: 'fine', text: `${watch.length} movement(s) touch the floor where they should, on both bodies` }])
  await draw(watch)
}

/** One picture per movement: a line for the good form, then one for each mistake. */
async function draw(ids: string[]) {
  const server = await createServer({ configFile: path.join(root, 'packages/player/lab/vite.config.ts'), server: { port: 5397 }, logLevel: 'error' })
  await server.listen()
  // Machines without a graphics card draw with the processor.
  const browser = await chromium.launch({ args: process.env.CI ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu'] })
  const page = await browser.newPage({ viewport: { width: 1300, height: 400 } })
  const size = 260
  for (const [n, id] of ids.entries()) {
    const body = n % 2 ? 'female' : 'male'
    const raw = fs.readFileSync(path.join(root, 'data/motions', body[0], `${id}.mvm`))
    const header = JSON.parse(await unzip(raw)) as { forms: Record<string, string> }
    const rows: Buffer[] = []
    for (const form of Object.keys(header.forms)) {
      const say = `<svg xmlns="http://www.w3.org/2000/svg" width="1300" height="26"><rect width="1300" height="26" fill="${form === 'good' ? '#0d5a49' : '#a33d12'}"/><text x="8" y="18" font-family="sans-serif" font-size="15" fill="#fff">${form === 'good' ? `${id}: good form` : `mistake: ${form.replace(/[^\w-]/g, '')}`}</text></svg>`
      await page.goto(`http://127.0.0.1:5397/?ids=${id}&t=0,.15,.3,.45,.7&cols=5&size=${size}&body=${body}&form=${form}`)
      await page.waitForFunction('window.ready', null, { timeout: 120_000 })
      rows.push(await sharp(Buffer.from(say)).png().toBuffer(), await page.screenshot({ clip: { x: 0, y: 0, width: 1300, height: size } }))
    }
    let top = 0
    const layers = rows.map((input, i) => { const at = top; top += i % 2 ? size : 26; return { input, left: 0, top: at } })
    await sharp({ create: { width: 1300, height: top, channels: 3, background: '#fff' } }).composite(layers).jpeg({ quality: 82 }).toFile(path.join(out, `${id}.jpg`))
  }
  await browser.close()
  await server.close()
}
/** The JSON at the start of a movement file. */
async function unzip(raw: Buffer) {
  const { gunzipSync } = await import('node:zlib')
  const file = gunzipSync(raw)
  return file.toString('utf8', 8, 8 + file.readUInt32LE(4))
}

const SIGN = { stop: '❌', look: '👀', fine: '✅' } as const
const stops = sections.flatMap((s) => s.findings).filter((f) => f.level === 'stop').length
const pictures = fs.readdirSync(out).filter((f) => f.endsWith('.jpg'))
const report = [
  '# What a reviewer must know',
  '',
  stops ? `**${stops} thing(s) to correct before a person looks.**` : 'Nothing stops this contribution. A person must still read it and look at the pictures.',
  ...sections.flatMap((s) => ['', `## ${s.title}`, '', ...s.findings.map((f) => `- ${SIGN[f.level]} ${f.text}`)]),
  ...(pictures.length ? ['', '## Pictures', '', `${pictures.map((p) => `\`${p}\``).join(', ')}: in the file \`contribution\` at the bottom of this page.`] : []),
  '',
].join('\n')
fs.writeFileSync(path.join(out, 'report.md'), report)
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, report)
console.log(report)
process.exit(stops ? 1 : 0)
