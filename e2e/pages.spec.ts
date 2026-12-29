/** Every kind of page, in both languages: it opens without an error, fits a small phone, and passes the accessibility rules that a program can check. */
import { expect, listen, rules, test } from './help'

const PATHS = ['/', '/exercises/', '/exercises/all/', '/exercises/barbell-deadlift/', '/exercises/cat-camel/', '/muscles/', '/muscles/glutes/', '/program/', '/log/', '/tools/', '/tools/timer/', '/tools/strength/', '/tools/energy/', '/tools/effort/', '/tools/tests/', '/guides/', '/guides/warm-up/', '/favorites/', '/assistant/', '/account/', '/feedback/', '/propose/', '/roadmap/', '/about/', '/open/', '/licences/', '/accessibility/', '/privacy/', '/legal/', '/offline/']
/** Everything that sticks out on the right, except what scrolls by itself. */
const wide = () => {
  const { scrollWidth, clientWidth } = document.documentElement
  return scrollWidth <= clientWidth ? [] : [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > clientWidth + 1).slice(0, 5).map((e) => `${e.tagName}.${e.className} ${Math.round(e.getBoundingClientRect().right)}>${clientWidth}`)
}
for (const path of PATHS) {
  test(`fits and works: ${path}`, async ({ page, browserName }) => {
    const troubles = listen(page)
    await page.setViewportSize({ width: 360, height: 740 })
    for (const language of browserName === 'chromium' ? ['fr', 'en'] : ['fr']) {
      const answer = await page.goto(`/${language}${path}`)
      expect(answer!.status()).toBe(200)
      await page.waitForTimeout(700)
      expect(await page.evaluate(wide)).toEqual([])
    }
    // Text twice as large, which is what people with low vision set.
    await page.addStyleTag({ content: ':root{font-size:200%!important}' })
    await page.waitForTimeout(150)
    expect(await page.evaluate(wide), 'text at 200 %').toEqual([])
    expect(troubles).toEqual([])
  })
}
test('the words that stand in for a figure still on its way fit too', async ({ page }) => {
  await page.route('**/m/**', () => {})
  await page.setViewportSize({ width: 360, height: 740 })
  for (const path of ['/fr/muscles/', '/en/muscles/', '/fr/exercises/barbell-deadlift/']) {
    await page.goto(path, { waitUntil: 'domcontentloaded' })
    await page.addStyleTag({ content: ':root{font-size:200%!important}' })
    await expect(page.locator('p.status[role=status]')).toBeVisible()
    expect(await page.evaluate(wide), path).toEqual([])
  }
})
test.describe('rules', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'The rules read the page, not the engine')
  const phone = { width: 390, height: 844 }
  const screen = { width: 1280, height: 720 }
  for (const path of PATHS) test(`accessible: ${path}`, async ({ page }) => {
    // Four times all the rules, on computers that may be slow. axe compares each of the 2,000 links of the whole list with its neighbours.
    test.setTimeout(path === '/exercises/all/' ? 600_000 : 240_000)
    for (const [colorScheme, comfort, size] of [['light', false, screen], ['light', false, phone], ['dark', false, screen], ['light', true, phone]] as const) {
      await page.setViewportSize(size)
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
      await page.goto(`/fr${path}`)
      if (comfort) await page.evaluate(() => { document.documentElement.dataset.comfort = '' })
      await page.waitForTimeout(500)
      expect(await rules(page, `${colorScheme}${comfort ? ' comfort' : ''} ${size.width}`)).toEqual([])
    }
  })
})
test('an unknown address says so in the right language', async ({ page }) => {
  for (const [address, words] of [['/fr/exercises/nope/', "Cette page n’existe pas"], ['/en/nope/', 'This page does not exist'], ['/nope/', "Cette page n’existe pas"]] as const) {
    const answer = await page.goto(address)
    expect(answer!.status()).toBe(404)
    await expect(page.getByRole('heading', { name: words })).toBeVisible()
    expect(answer!.headers()['content-security-policy']).toContain("frame-ancestors 'none'")
  }
})
test('the answer that a file is missing is kept by nobody', async ({ page }) => {
  for (const address of ['/_astro/nope.js', '/m/nope/nope.mvm', '/data/v1/nope.json', '/player/v1/nope.js']) {
    const answer = await page.request.get(address)
    expect([answer.status(), answer.headers()['cache-control']], address).toEqual([404, 'no-store'])
  }
})
