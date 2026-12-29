/** Runs the examples of the page "Open data and API", taken from the page itself: what we show is what we try. */
import http from 'node:http'
import type { AddressInfo } from 'node:net'
import { expect, test } from './help'

for (const language of ['en', 'fr'])
  test(`the examples of the open data page work (${language})`, async ({ page, browser, baseURL }) => {
    test.setTimeout(120_000)
    await page.goto(`/${language}/open/`)
    const published = await page.locator('link[rel="canonical"]').getAttribute('href')
    // The examples carry the public address of the site. Here the site is on this machine.
    const here = (text: string) => text.replaceAll(new URL(published!).origin, baseURL!)

    // Every file of the first table opens, and is what its name says.
    const links = await page.locator('table').first().locator('a').evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href))
    expect(links.length).toBe(9)
    for (const link of links) {
      const answer = await page.request.get(here(link))
      expect(answer.status(), link).toBe(200)
      expect(answer.headers()['access-control-allow-origin'], link).toBe('*')
      const body = await answer.body()
      if (link.endsWith('.json')) JSON.parse(body.toString())
      else if (link.endsWith('.sqlite')) expect(body.subarray(0, 15).toString()).toBe('SQLite format 3')
      else expect(body.toString().split('\n').length).toBeGreaterThan(1000)
    }

    const examples = (await page.locator('pre').allTextContents()).map((x) => here(x.trim()))
    const address = examples.find((x) => x.endsWith('push-up.json'))!
    const script = examples.find((x) => x.includes('<movepedia-exercise'))!
    const frame = examples.find((x) => x.startsWith('<iframe'))!
    const agent = examples.find((x) => x.endsWith('/mcp') && x.startsWith('http'))!
    expect([address, script, frame, agent].every(Boolean)).toBe(true)

    // An empty page of somebody else, at another address.
    const body = `<!doctype html><title>Empty</title><style>movepedia-exercise{display:block;width:480px;height:480px}</style>${script}${frame}`
    const other = http.createServer((_, response) => response.writeHead(200, { 'content-type': 'text/html' }).end(body))
    await new Promise<void>((done) => other.listen(0, '127.0.0.1', done))
    const context = await browser.newContext()
    try {
      const blank = await context.newPage()
      await blank.addInitScript(() => addEventListener('movepedia-ready', () => { document.documentElement.dataset.ready = 'yes' }, true))
      await blank.goto(`http://127.0.0.1:${(other.address() as AddressInfo).port}/`)
      await expect(blank.locator('html')).toHaveAttribute('data-ready', 'yes', { timeout: 60_000 })
      await expect(blank.frameLocator('iframe').locator('html')).toHaveAttribute('data-ready', 'yes', { timeout: 60_000 })
      const read = await blank.evaluate(async (url) => (await (await fetch(url)).json()) as { exercise: { slug: string; steps: Record<string, string[]> } }, address)
      expect(read.exercise.slug).toBe('push-up')
      expect(read.exercise.steps[language].length).toBeGreaterThan(2)
    } finally {
      await context.close()
      other.close()
    }

    const ask = async (method: string, params: object) => {
      const answer = await page.request.post(agent, { headers: { accept: 'application/json, text/event-stream' }, data: { jsonrpc: '2.0', id: 1, method, params } })
      expect(answer.status()).toBe(200)
      return answer.text()
    }
    expect(await ask('tools/list', {})).toContain('inputSchema')
    expect(await ask('tools/call', { name: 'search_exercises', arguments: { query: 'push-up' } })).toContain('push-up')
  })
