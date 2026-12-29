/** The copy for places without a network: chosen, complete, and gone when asked. The server really stops. */
import { expect, listen, test } from './help'
import { serve } from './server'

test.use({ serviceWorkers: 'allow' })
test('after the download, pages that were never opened work without a network', async ({ page }) => {
  test.setTimeout(200_000)
  const server = await serve()
  await page.goto(`${server.url}/fr/offline/`)
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
  await page.getByRole('button', { name: /Tout télécharger/ }).click()
  await expect(page.getByText('Tout est sur cet appareil.')).toBeVisible({ timeout: 150_000 })
  await page.reload()
  await server.off()
  for (const [slug, name] of [['barbell-deadlift', /Soulevé de terre/], ['cat-camel', /Dos rond/], ['freestyle-swim', /Crawl/]] as const) {
    await page.goto(`${server.url}/fr/exercises/${slug}/`)
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
    await expect(page.locator('.movement canvas')).toBeVisible({ timeout: 30_000 })
    await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible()
  }
  await page.goto(`${server.url}/fr/exercises/?q=pompe`)
  await expect(page.locator('.plate a').first()).toContainText(/ompe/)
  await page.goto(`${server.url}/fr/tools/strength/`)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  // The other language was not part of the copy: the page says so.
  await page.goto(`${server.url}/en/exercises/barbell-deadlift/`)
  await expect(page.getByRole('heading', { level: 1, name: 'Without a network' })).toBeVisible()
  await server.on()
  await page.goto(`${server.url}/fr/offline/`)
  await page.getByRole('button', { name: 'Effacer la copie' }).click()
  await expect(page.getByText('La copie est effacée.')).toBeVisible()
  expect(await page.evaluate(async () => (await (await caches.open('movepedia-pages')).keys()).length)).toBeLessThan(6)
  await server.off()
})
test('a page already seen opens again without a network', async ({ page }) => {
  const server = await serve()
  const troubles = listen(page)
  await page.goto(`${server.url}/fr/guides/warm-up/`)
  // One visit is enough: the page puts itself away once the worker is ready.
  await expect.poll(() => page.evaluate(async () => !!(await (await caches.open('movepedia-pages')).match(location.pathname)))).toBe(true)
  await page.waitForTimeout(500)
  await server.off()
  await page.goto(`${server.url}/fr/guides/warm-up/`)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  // What asks the server fails, as it must: only the page itself has to be whole.
  expect(troubles.filter((t) => !/Failed to load resource|NetworkError|Cross-Origin|alerts/.test(t))).toEqual([])
})
