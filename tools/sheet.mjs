// Contact sheet of exercises. usage: node tools/sheet.mjs out.jpg "ids=a,b&t=0,.45&cols=6"
import { chromium } from '@playwright/test'
const [out, query] = process.argv.slice(2), cols = +(new URLSearchParams(query).get('cols') ?? 6), size = +(new URLSearchParams(query).get('size') ?? 260)
const browser = await chromium.launch({ args: ['--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu'] })
const page = await browser.newPage({ viewport: { width: cols * size, height: 800 } }); page.on('pageerror', (e) => console.log('page error', e.message))
await page.goto('http://127.0.0.1:5391/?' + query); await page.waitForFunction('window.ready', null, { timeout: 100000 })
const errors = await page.evaluate('window.errors'); if (errors.length) console.log(errors)
console.log(await page.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'), e = g.getExtension('WEBGL_debug_renderer_info'); return e && g.getParameter(e.UNMASKED_RENDERER_WEBGL) }))
await page.screenshot({ path: out, fullPage: true, type: 'jpeg', quality: 85 }); await browser.close()
