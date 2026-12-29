/**
 * What each kind of page costs on a cheap phone: node tools/weigh.mjs [address] [/fr/some/page/ …]
 * A phone screen, a processor made four times slower and the slow 4G of Lighthouse (150 ms, 1.6 Mbit/s), in a browser that has never seen the site.
 *   seen      when the largest thing of the first screen is there
 *   busy      time during which the page does not answer (what goes over 50 ms in each long task)
 *   moved     how much the page jumps while it loads (layout shift)
 *   script    code received before 3D, films and pictures; `all` is everything received
 *   memory    what the code keeps, after a clean-up; `nodes` counts the elements of the page
 */
import { chromium, devices } from '@playwright/test'

const [first = 'http://localhost:4392', ...rest] = process.argv.slice(2)
const [site, pages] = first.startsWith('/') ? ['http://localhost:4392', [first, ...rest]] : [first, rest]
const PAGES = ['/fr/', '/fr/exercises/', '/fr/exercises/barbell-squat/', '/fr/muscles/', '/fr/muscles/glutes/', '/fr/program/', '/fr/log/', '/fr/favorites/', '/fr/assistant/', '/fr/guides/warm-up/', '/fr/tools/tests/', '/fr/account/']
const browser = await chromium.launch({ args: ['--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu'] })
const kilo = (n) => `${Math.round(n / 1024)} KB`
// The first page would also pay for the start of the browser.
const warm = await browser.newPage()
await warm.goto(`${site}/fr/exercises/barbell-squat/`, { waitUntil: 'networkidle' }).catch(() => {})
await warm.close()
console.log(['page', 'seen', 'busy', 'moved', 'script', 'all', 'memory', 'nodes'].map((c, i) => (i ? c.padStart(9) : c.padEnd(34))).join(''))
for (const path of pages.length ? pages : PAGES) {
  const context = await browser.newContext({ ...devices['Pixel 5'], locale: 'fr-FR', serviceWorkers: 'block' })
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)
  await cdp.send('Performance.enable')
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150 * 3.75, downloadThroughput: (1.6 * 1024 * 1024 * 0.9) / 8, uploadThroughput: (750 * 1024 * 0.9) / 8 })
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await page.addInitScript(() => {
    const seen = (window.__seen = { lcp: 0, moved: 0, busy: 0 })
    new PerformanceObserver((list) => { for (const e of list.getEntries()) seen.lcp = e.startTime }).observe({ type: 'largest-contentful-paint', buffered: true })
    new PerformanceObserver((list) => { for (const e of list.getEntries()) if (!e.hadRecentInput) seen.moved += e.value }).observe({ type: 'layout-shift', buffered: true })
    new PerformanceObserver((list) => { for (const e of list.getEntries()) seen.busy += Math.max(0, e.duration - 50) }).observe({ type: 'longtask', buffered: true })
  })
  const kinds = new Map()
  let [script, all] = [0, 0]
  cdp.on('Network.responseReceived', (e) => kinds.set(e.requestId, e.type))
  cdp.on('Network.loadingFinished', async (e) => {
    all += e.encodedDataLength
    if (kinds.get(e.requestId) !== 'Script') return
    const { body } = await cdp.send('Network.getResponseBody', { requestId: e.requestId }).catch(() => ({ body: '' }))
    if (!body.includes('WebGLRenderer') && !body.includes('BufferGeometry')) script += e.encodedDataLength
  })
  await page.goto(site + path, { waitUntil: 'load', timeout: 120_000 })
  await page.waitForLoadState('networkidle', { timeout: 90_000 }).catch(() => {})
  await page.waitForTimeout(1500)
  const { lcp, moved, busy } = await page.evaluate(() => window.__seen)
  await cdp.send('HeapProfiler.collectGarbage')
  const metrics = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]))
  const row = [`${(lcp / 1000).toFixed(1)} s`, `${Math.round(busy)} ms`, moved.toFixed(3), kilo(script), kilo(all), `${(metrics.JSHeapUsedSize / 1e6).toFixed(1)} MB`, String(metrics.Nodes)]
  console.log(path.padEnd(34) + row.map((c) => c.padStart(9)).join(''))
  await context.close()
}
await browser.close()
