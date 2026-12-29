/**
 * Still pictures of the exercises: one for lists (300 px) and three moments side by side (3 x 420 px).
 * node tools/pictures.mjs [--part 0/2] [--only a,b] [--all]      needs `pnpm files` first, and the lab server on port 5391
 * --muscles draws the body once for each muscle instead.
 * Pictures that are newer than their movement are kept, unless --all is given.
 */
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'

const root = path.resolve(import.meta.dirname, '..')
const option = (name) => { const i = process.argv.indexOf('--' + name); return i < 0 ? null : (process.argv[i + 1] ?? '') }
const [part, parts] = (option('part') ?? '0/1').split('/').map(Number)
const only = option('only')?.split(',')
const all = process.argv.includes('--all')
/** Every exercise that has a film, hidden pages included (written by `pnpm files`). */
const list = JSON.parse(fs.readFileSync(path.join(root, 'build/pictures.json')))
const { muscles } = JSON.parse(fs.readFileSync(path.join(root, 'build/public/data/v1/vocabulary.json')))
const structures = Object.fromEntries(muscles.map((m) => [m.id, m.structures]))
const out = path.join(root, 'data/pictures')
for (const d of ['small', 'strip']) fs.mkdirSync(path.join(out, d), { recursive: true })

const browser = await chromium.launch({ args: ['--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu'] })
const page = await browser.newPage()
page.on('pageerror', (e) => console.log('page error', e.message))
await page.waitForTimeout(part * 9000) // the server prepares the page once, then the others may come
await page.goto('http://127.0.0.1:5391/pictures.html', { timeout: 90000 })
await page.waitForFunction('window.ready', null, { timeout: 90000 })
if (process.argv.includes('--muscles')) {
  fs.mkdirSync(path.join(out, 'body'), { recursive: true })
  const orders = [['front', [], [0]], ['back', [], [Math.PI]], ...muscles.map((m) => [m.id, m.structures, [0, Math.PI]])]
  for (const [i, [name, parts, views]] of orders.entries()) {
    const { url, seen } = await page.evaluate((o) => window.drawBody(o), { body: i % 2 ? 'female' : 'male', parts, views, size: 900 })
    fs.writeFileSync(path.join(out, 'body', name + '.webp'), Buffer.from(url.split(',')[1], 'base64'))
    // For lists: only the side on which the muscle is best seen, and the plain figure for pages where nothing works.
    if (parts.length || name === 'front') {
      const sides = []
      for (const view of views) sides.push(await page.evaluate((o) => window.drawBody(o), { body: i % 2 ? 'female' : 'male', parts, views: [view, view], size: 520 }))
      const best = !sides[1] || sides[0].seen >= sides[1].seen ? sides[0] : sides[1]
      const half = await page.evaluate(async (from) => {
        const image = await createImageBitmap(await (await fetch(from)).blob())
        const canvas = Object.assign(document.createElement('canvas'), { width: 260, height: 520 })
        canvas.getContext('2d').drawImage(image, 0, 0)
        return canvas.toDataURL('image/webp', 0.82)
      }, best.url)
      fs.writeFileSync(path.join(out, 'body', name + '-small.webp'), Buffer.from(half.split(',')[1], 'base64'))
    }
    console.log(name, (100 * seen).toFixed(2) + ' % coloured')
  }
  await browser.close()
  process.exit()
}
let done = 0
for (const [i, e] of list.entries()) {
  if (i % parts !== part || (only && !only.includes(e.slug))) continue
  // Both bodies take turns through the list.
  const body = Number(e.id.slice(3)) % 2 ? 'female' : 'male'
  const motion = path.join(root, 'data/motions', body[0], e.slug + '.mvm')
  const files = ['small', 'strip'].map((d) => path.join(out, d, e.slug + '.webp'))
  if (!all && !only && files.every((f) => fs.existsSync(f) && fs.statSync(f).mtimeMs > fs.statSync(motion).mtimeMs)) continue
  const primary = e.primary.flatMap((m) => structures[m])
  const secondary = e.secondary.flatMap((m) => structures[m]).filter((s) => !primary.includes(s))
  for (const [k, order] of [{ show: 'peak', size: 300, quality: 0.8 }, { show: 'moments', size: 420, quality: 0.82 }].entries()) {
    const url = await page.evaluate((o) => window.draw(o), { id: e.slug, body, primary, secondary, type: 'image/webp', ...order })
    fs.writeFileSync(files[k], Buffer.from(url.split(',')[1], 'base64'))
  }
  done++
}
await browser.close()
const missing = list.filter((e, i) => i % parts === part && (!only || only.includes(e.slug)) && !['small', 'strip'].every((d) => fs.existsSync(path.join(out, d, e.slug + '.webp'))))
console.log(done, 'exercises drawn,', missing.length, 'missing')
if (missing.length) process.exit(1)
