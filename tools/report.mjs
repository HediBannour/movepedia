/** Short summary of the last browser tests: node tools/report.mjs */
import fs from 'node:fs'
const { suites, stats, errors = [] } = JSON.parse(fs.readFileSync('build/e2e/report.json', 'utf8'))
const walk = (s) => [...(s.specs ?? []), ...(s.suites ?? []).flatMap(walk)]
const seen = new Map()
for (const spec of suites.flatMap(walk)) for (const t of spec.tests) if (t.status === 'unexpected' || t.status === 'flaky') { const why = (t.results.at(-1).errors[0]?.message ?? '').replace(/\x1b\[\d+m/g, '').split('\n').filter((l) => l.trim() && !/^\s*(- Expected|\+ Received|Array \[|\]|Error: expect)/.test(l)).slice(0, 9).join('\n   ').slice(0, 900); seen.set(why, [...(seen.get(why) ?? []), `[${t.projectName}] ${spec.title}`]) }
for (const [why, titles] of seen) console.log(`${titles.length} × ${titles.slice(0, 6).join(', ')}\n   ${why}`)
const unrun = suites.flatMap(walk).filter((spec) => spec.tests.some((t) => t.status === 'skipped' && !t.results.some((r) => r.status === 'skipped')))
const cut = unrun.length > 0 && errors.length > 0
for (const { message } of errors) console.log(message.replace(/\x1b\[\d+m/g, '').split('\n')[0])
if (cut) console.log(`${unrun.length} NOT RUN: ${unrun.map((s) => s.title).join(', ')}`)
console.log(`${stats.expected} passed, ${stats.unexpected} failed, ${stats.flaky} flaky, ${stats.skipped - (cut ? unrun.length : 0)} skipped, ${Math.round(stats.duration / 1000)} s`)
