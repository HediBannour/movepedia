/** The browser tests, then their short report. Fails when a test fails or never ran. usage: pnpm e2e [options of playwright test] */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
fs.rmSync('build/e2e/report.json', { force: true })
const { status } = spawnSync('npx', ['playwright', 'test', ...process.argv.slice(2)], { stdio: ['ignore', fs.openSync('build/e2e.log', 'w'), 'inherit'] })
if (!fs.existsSync('build/e2e/report.json')) {
  console.log(fs.readFileSync('build/e2e.log', 'utf8').slice(-3000))
  process.exit(status || 1)
}
await import('./report.mjs')
process.exit(status ?? 1)
