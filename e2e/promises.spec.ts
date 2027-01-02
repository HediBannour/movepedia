/** What the pages promise to their readers, one test for each promise that no other file holds. */
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { Page } from '@playwright/test'
import { load, published, standing } from '../packages/data/src/files'
import { expect, test } from './help'

// A computer without a graphics card draws the figure slowly.
test.describe.configure({ timeout: 120_000 })

/** Opens the page of an exercise and waits for the figure. */
async function open(page: Page, slug = 'push-up') {
  await page.goto(`/fr/exercises/${slug}/`)
  await expect(page.getByLabel('Position dans le mouvement')).toBeEnabled({ timeout: 45_000 })
}
const canvas = (page: Page) => page.locator('.movement canvas')
const place = (page: Page) => page.getByLabel('Position dans le mouvement').evaluate((e) => Number((e as HTMLInputElement).value))
/** What the figure looks like now. The picture only changes when it is drawn again. */
const seen = async (page: Page) => (await canvas(page).screenshot()).toString('base64')

test('the figure stops, turns, comes closer and goes picture by picture with the keyboard alone', async ({ page, troubles }) => {
  await open(page)
  await canvas(page).focus()
  await page.keyboard.press('Space')
  await expect(page.getByRole('button', { name: 'Lecture' })).toBeVisible()
  const at = await place(page)
  await page.waitForTimeout(400)
  expect(await place(page)).toBe(at)
  await page.keyboard.press('.')
  await expect.poll(() => place(page)).toBeGreaterThan(at)
  await page.keyboard.press(',')
  let before = await seen(page)
  for (const key of ['ArrowRight', 'ArrowUp', '+', '1', '2', '3', '0']) {
    await page.keyboard.press(key)
    await page.waitForTimeout(150)
    const after = await seen(page)
    expect(after === before, `nothing changed after ${key}`).toBe(false)
    before = after
  }
  await page.keyboard.press('Space')
  await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeVisible()
  expect(troubles).toEqual([])
})

test('a click on a muscle gives its name and leads to its page', async ({ page }) => {
  await open(page, 'bodyweight-squat')
  await page.getByRole('button', { name: 'Pause', exact: true }).click()
  await page.getByLabel('Vue').selectOption('front')
  const box = (await canvas(page).boundingBox())!
  // From the middle of the figure down: the pointer meets a thigh sooner or later.
  const picked = page.locator('.picked a')
  for (const y of [0.5, 0.56, 0.62, 0.68, 0.45]) {
    for (const x of [0.47, 0.44, 0.53]) {
      if (await picked.count()) break
      await page.mouse.click(box.x + box.width * x, box.y + box.height * y)
      await page.waitForTimeout(250)
    }
  }
  await expect(page.locator('.picked strong')).not.toBeEmpty()
  await picked.click()
  await expect(page).toHaveURL(/\/fr\/muscles\/[a-z_]+\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('a mistake stands next to the good form', async ({ page, troubles }) => {
  await open(page)
  const mistake = page.locator('.mistakes li button').nth(1)
  await mistake.click()
  await expect(mistake).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.sides span')).toHaveCount(2)
  await expect(page.locator('.sides span').last()).toHaveText((await mistake.innerText()).trim())
  await page.getByRole('button', { name: 'Bon geste', exact: true }).click()
  await expect(page.locator('.sides')).toHaveCount(0)
  expect(troubles).toEqual([])
})

test('every body that is offered shows the movement', async ({ page, troubles }) => {
  test.setTimeout(120_000)
  await open(page, 'bodyweight-squat')
  await page.getByRole('button', { name: 'Pause', exact: true }).click()
  const bodies = page.getByRole('combobox', { name: 'Corps', exact: true })
  await expect(bodies.locator('option').nth(5)).toBeAttached({ timeout: 45_000 })
  const names = await bodies.locator('option').evaluateAll((all) => all.map((o) => (o as HTMLOptionElement).value))
  expect(names).toEqual(expect.arrayContaining(['female', 'male', 'female-large', 'male-large', 'female-old', 'male-old']))
  const pictures = new Set<string>()
  // Twice the first one: a body that has left the scene must come back whole.
  for (const name of [...names, names[0]!]) {
    const file = page.waitForResponse((r) => r.url().endsWith(`/bodies/${name}.mvb`), { timeout: 5000 }).catch(() => null)
    await bodies.selectOption(name)
    await file
    await page.waitForTimeout(900)
    pictures.add(await seen(page))
  }
  expect(pictures.size).toBe(names.length)
  expect(troubles).toEqual([])
})

test('without 3D, three pictures and the words stay', async ({ page }) => {
  await page.addInitScript(() => {
    const own = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return /webgl/.test(kind) ? null : (own as (...a: unknown[]) => unknown).call(this, kind, ...rest)
    } as typeof own
  })
  await page.goto('/fr/exercises/push-up/')
  await expect(page.getByText('Votre navigateur ne peut pas afficher la 3D. Voici trois moments du mouvement.')).toBeVisible({ timeout: 30_000 })
  const poster = page.locator('.poster')
  await expect(poster).toBeVisible()
  expect(await poster.evaluate((i) => (i as HTMLImageElement).naturalWidth)).toBeGreaterThan(900)
  await expect(page.locator('.steps li').first()).toBeVisible()
})

test('nothing moves by itself for people who ask for less movement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page)
  await expect(page.getByRole('button', { name: 'Lecture' })).toBeVisible()
  const at = await place(page)
  await page.waitForTimeout(500)
  expect(await place(page)).toBe(at)
})

test('no other company is asked for anything, and no cookie is set', async ({ page, context, baseURL }) => {
  test.setTimeout(120_000)
  const elsewhere = new Set<string>()
  page.on('request', (r) => { if (/^(https?|wss?):/.test(r.url()) && new URL(r.url()).origin !== baseURL) elsewhere.add(r.url()) })
  for (const path of ['/', '/exercises/', '/exercises/barbell-deadlift/', '/muscles/', '/program/', '/log/', '/tools/timer/', '/tools/tests/', '/guides/warm-up/', '/assistant/', '/account/', '/privacy/', '/feedback/', '/roadmap/']) {
    await page.goto(`/fr${path}`)
    await page.waitForTimeout(500)
  }
  expect([...elsewhere]).toEqual([])
  expect(await context.cookies()).toEqual([])
})

test.describe('the count of visits', () => {
  /** A browser that nobody drives, and a visit that is always the one out of twenty. */
  const lucky = () => {
    Object.defineProperty(Navigator.prototype, 'webdriver', { configurable: true, get: () => false })
    Math.random = () => 0.04
  }
  const count = async (page: Page, path: string, what = 'count') => {
    const sent: (string | null)[] = []
    page.on('request', (r) => { if (r.url().endsWith(`/api/${what}`)) sent.push(r.postData()) })
    await page.goto(path)
    if (what === 'fault') await page.evaluate(() => void setTimeout(() => { throw new Error('a test of the reports') }))
    await page.waitForTimeout(700)
    return sent
  }
  test('a page that breaks sends the technical message and its address, nothing else', async ({ page }) => {
    await page.addInitScript(lucky)
    const [sent, ...others] = await count(page, '/fr/guides/warm-up/', 'fault')
    expect(others).toEqual([])
    const told = JSON.parse(sent!) as { page: string; message: string }
    expect(Object.keys(told).sort()).toEqual(['message', 'page'])
    expect(told.page).toBe('/fr/guides/warm-up/')
    expect(told.message).toContain('Error: a test of the reports')
  })
  test('holds the address of the page and nothing else', async ({ page }) => {
    await page.addInitScript(lucky)
    expect(await count(page, '/fr/guides/warm-up/')).toEqual(['{"page":"/fr/guides/warm-up/"}'])
  })
  test('leaves nineteen visits out of twenty alone', async ({ page }) => {
    await page.addInitScript(lucky)
    await page.addInitScript(() => { Math.random = () => 0.06 })
    expect(await count(page, '/fr/guides/warm-up/')).toEqual([])
  })
  for (const [name, setting] of [['Do Not Track', 'doNotTrack'], ['Global Privacy Control', 'globalPrivacyControl']] as const)
    test(`respects ${name}`, async ({ page }) => {
      await page.addInitScript(lucky)
      await page.addInitScript((key) => Object.defineProperty(Navigator.prototype, key, { configurable: true, get: () => (key === 'doNotTrack' ? '1' : true) }), setting)
      expect(await count(page, '/fr/guides/warm-up/')).toEqual([])
      expect(await count(page, '/fr/guides/warm-up/', 'fault')).toEqual([])
    })
  test('stops when somebody refuses on the privacy page', async ({ page }) => {
    await page.addInitScript(lucky)
    await page.goto('/fr/privacy/')
    await page.locator('[data-quiet]').check()
    expect(await count(page, '/fr/guides/warm-up/')).toEqual([])
  })
})

test('the top bar stays on one line when comfort makes the text larger', async ({ page }) => {
  for (const at of ['/en/', '/fr/']) {
    await page.goto(at)
    await page.evaluate(() => { document.documentElement.dataset.comfort = '' })
    for (const width of [1000, 1089, 1200, 1330, 1361, 1600]) {
      await page.setViewportSize({ width, height: 800 })
      expect((await page.locator('header .bar').first().boundingBox())!.height, `${at} ${width} px`).toBeLessThan(100)
    }
  }
})

test('comfort and theme follow the reader from page to page', async ({ page }) => {
  await page.goto('/fr/')
  const size = () => page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize))
  const small = await size()
  await page.getByRole('button', { name: 'Confort' }).click()
  await page.getByRole('button', { name: 'Thème' }).click()
  expect(await size()).toBeGreaterThan(small)
  await page.goto('/fr/guides/warm-up/')
  await expect(page.getByRole('button', { name: 'Confort' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  expect(await size()).toBeGreaterThan(small)
})

test('a page prints without menus and buttons', async ({ page, browserName }) => {
  await page.goto('/fr/exercises/push-up/')
  await page.emulateMedia({ media: 'print' })
  for (const hidden of ['header.top', '.controls', '.actions']) await expect(page.locator(hidden).first(), hidden).toBeHidden()
  await expect(page.locator('.steps li').first()).toBeVisible()
  await expect(page.locator('.poster')).toBeVisible()
  if (browserName === 'chromium') expect((await page.pdf({ format: 'A4' })).subarray(0, 5).toString()).toBe('%PDF-')
  for (const other of ['/fr/log/', '/fr/program/', '/fr/guides/warm-up/']) {
    await page.goto(other)
    await expect(page.locator('header.top'), other).toBeHidden()
    await expect(page.getByRole('heading', { level: 1 }), other).toBeVisible()
  }
})

test('the instructions are read aloud with the voice of the device, one sentence at a time, and stop', async ({ page }) => {
  // The browsers of the tests have no voice: this one writes down what it is asked to say. With real voices: docs/TESTING.md.
  await page.addInitScript(() => {
    const said: string[] = []
    let waiting: { onend: (() => void) | null }[] = []
    const voice = { lang: 'fr-FR', name: 'Test', localService: true, default: true, voiceURI: 'test' }
    const speech = { getVoices: () => [voice], addEventListener() {}, removeEventListener() {}, speak(u: SpeechSynthesisUtterance) { said.push(u.text); waiting.push(u as never); if (said.length < 3) setTimeout(() => waiting.shift()?.onend?.(), 30) }, cancel() { const cut = waiting; waiting = []; setTimeout(() => cut.forEach((u) => u.onend?.()), 10) } }
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: speech })
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: class { onend = null; constructor(readonly text: string) {} } })
    Object.assign(window, { said })
  })
  await page.goto('/fr/exercises/push-up/')
  await page.getByRole('button', { name: 'Écouter' }).click()
  const said = () => page.evaluate(() => (window as unknown as { said: string[] }).said)
  await expect.poll(async () => (await said()).length).toBe(3)
  const steps = (await page.locator('.steps li').allInnerTexts()).map((s) => s.trim())
  expect((await said()).join(' ')).toContain(steps[0]!)
  await page.getByRole('button', { name: 'Arrêter' }).click()
  await expect(page.getByRole('button', { name: 'Écouter' })).toBeVisible()
  const before = (await said()).length // 3, or more when a slow machine takes over ten seconds to press the button
  await page.waitForTimeout(200)
  expect((await said()).length).toBe(before)
})
test('the button to listen stays away when the device has no voice', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [], addEventListener() {}, removeEventListener() {}, cancel() {} } }))
  await page.goto('/fr/exercises/push-up/')
  await expect(page.getByRole('button', { name: 'Ajouter aux favoris' })).toBeVisible()
  await page.waitForTimeout(1500)
  await expect(page.getByRole('button', { name: 'Écouter' })).toHaveCount(0)
})

test('favourites and collections are kept on the device', async ({ page, troubles }) => {
  await page.goto('/fr/exercises/push-up/')
  await page.getByRole('button', { name: 'Ajouter aux favoris' }).click()
  await page.getByRole('button', { name: 'Ajouter à une collection' }).click()
  await page.getByLabel('Nouvelle collection').fill('Au bureau')
  await page.getByRole('button', { name: 'Créer', exact: true }).click()
  await expect(page.getByText('Ajouté à Au bureau')).toBeVisible()
  await page.goto('/fr/favorites/')
  await expect(page.locator('main')).toContainText('Au bureau')
  await expect(page.getByRole('link', { name: 'Pompe', exact: false }).first()).toBeVisible()
  await page.goto('/fr/exercises/push-up/')
  await expect(page.getByRole('button', { name: 'Retirer des favoris' })).toBeVisible()
  expect(troubles).toEqual([])
})

test('a collection renamed while the page is still loading keeps its new name', async ({ page, troubles }) => {
  await page.goto('/fr/favorites/')
  await page.getByLabel('Nom de la collection').fill('Au bureau')
  await page.getByRole('button', { name: 'Créer', exact: true }).click()
  const title = page.getByLabel('Renommer', { exact: true })
  await expect(title).toHaveValue('Au bureau')
  // The list of the exercises takes its time, as it does on a slow connection, and the page is drawn again when it lands.
  let land = () => {}
  const landed = new Promise<void>((done) => (land = done))
  await page.route('**/data/v1/list.fr.json*', async (route) => { await landed; await route.continue() })
  await page.reload()
  await title.click()
  await title.press('ControlOrMeta+a')
  await title.pressSequentially('À la maison', { delay: 60 })
  land()
  await page.waitForTimeout(1000)
  await expect(title).toHaveValue('À la maison')
  await title.press('Tab')
  await expect(title).toHaveValue('À la maison')
  await page.reload()
  await expect(title).toHaveValue('À la maison')
  expect(troubles).toEqual([])
})

test('the filters keep only what fits, and stay in the address', async ({ page }) => {
  await page.goto('/fr/exercises/?equipment=kettlebell&level=beginner')
  const cards = page.locator('.plate li')
  await expect(page.locator('#results')).toHaveAttribute('aria-busy', 'false')
  await expect(cards.first()).toBeVisible()
  for (const text of await cards.allInnerTexts()) expect(text).toContain('Débutant')
  const all = Number((await page.locator('[role=status]').first().innerText()).replace(/\D/g, ''))
  expect(all).toBeGreaterThan(3)
  await page.getByRole('searchbox').fill('goblt')
  await expect(page.locator('.plate a').filter({ hasText: /gobelet/i }).first()).toBeVisible()
  await expect(page.locator('.plate a').filter({ hasText: /swing/i })).toHaveCount(0)
})

test('the timer follows the clock, even when the page was asleep', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-26T10:00:00') })
  await page.goto('/fr/tools/timer/')
  await expect(page.getByRole('button', { name: 'Démarrer' })).toBeEnabled()
  await page.getByLabel('Sons').uncheck()
  await page.getByRole('button', { name: 'Démarrer' }).click()
  await page.clock.runFor(1000)
  await expect(page.locator('.kind')).toHaveText('Préparez-vous')
  // 10 s to get ready, 20 of effort, 10 of rest: after 35 s without a single tick, five seconds of rest are left.
  await page.clock.fastForward(34_000)
  await page.clock.runFor(100)
  await expect(page.locator('.kind')).toHaveText('Repos')
  await expect(page.locator('.digits')).toHaveText(/0:0[45]/)
  await page.clock.fastForward(300_000)
  await page.clock.runFor(100)
  await expect(page.locator('.kind')).toHaveText('Terminé')
})

test.describe('before its programs have arrived', () => {
  test.use({ javaScriptEnabled: false })
  test('nothing on a page can be pressed or filled in for nothing', async ({ page }) => {
    for (const path of ['/', '/exercises/', '/exercises/push-up/', '/muscles/', '/program/', '/log/', '/tools/timer/', '/tools/strength/', '/tools/energy/', '/tools/effort/', '/tools/tests/', '/favorites/', '/assistant/', '/account/', '/feedback/', '/propose/', '/roadmap/', '/offline/']) {
      await page.goto(`/fr${path}`)
      await expect(page.locator('astro-island').first()).toBeAttached()
      expect(await page.locator('astro-island :is(button, input, select, textarea):enabled').count(), path).toBe(0)
    }
  })
})

test('the calculators give the published numbers', async ({ page }) => {
  await page.goto('/fr/tools/strength/')
  await page.getByLabel('Charge (kg)').fill('100')
  await page.getByLabel('Répétitions faites').fill('5')
  // Brzycki 112.5, Epley 116.7.
  await expect(page.locator('main')).toContainText(/entre 112(,5)? et 11[67](,\d)? kg/)
  await page.goto('/fr/tools/energy/')
  await page.getByLabel(/Quel âge/).fill('16')
  await page.getByRole('button', { name: 'Continuer' }).click()
  await expect(page.getByText(/Cet outil n’est pas pour vous/)).toBeVisible()
  await expect(page.getByLabel('Poids (kg)')).toHaveCount(0)
})

/** Each kind of file, by its first bytes, and what the words next to it say about it. */
test('the files that are saved are what they say', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'One engine is enough: the files are made by our code')
  test.setTimeout(900_000) // drawn without a graphics card, picture by picture
  await open(page, 'dumbbell-curl')
  await page.getByText('Enregistrer un fichier').click()
  const make = async (kind: string, size?: string) => {
    await page.getByLabel('Format').selectOption(kind)
    if (size) await page.getByLabel('Taille').selectOption(size)
    const arrives = page.waitForEvent('download', { timeout: 420_000 })
    const refused = page.locator('.savefile .error').waitFor({ timeout: 420_000 }).then(() => null)
    refused.catch(() => {})
    await page.getByRole('button', { name: 'Créer le fichier' }).click()
    const file = await Promise.race([arrives, refused])
    arrives.catch(() => {})
    return file && { name: file.suggestedFilename(), bytes: await readFile(await file.path()) }
  }
  const png = (await make('png', '480'))!
  expect(png.name).toMatch(/\.png$/)
  expect(png.bytes.subarray(1, 4).toString()).toBe('PNG')
  expect([png.bytes.readUInt32BE(16), png.bytes.readUInt32BE(20)]).toEqual([480, 480])
  const gif = (await make('gif', '320'))!
  expect(gif.bytes.subarray(0, 6).toString()).toBe('GIF89a')
  const moving = (await make('apng', '320'))!
  expect(moving.bytes.includes('acTL')).toBe(true)
  const model = (await make('glb'))!
  expect(model.bytes.subarray(0, 4).toString()).toBe('glTF')
  expect(model.bytes.readUInt32LE(8)).toBe(model.bytes.length)
  const scene = JSON.parse(model.bytes.subarray(20, 20 + model.bytes.readUInt32LE(12)).toString()) as { animations: unknown[]; skins: unknown[] }
  expect(scene.animations.length).toBeGreaterThan(0)
  expect(scene.skins.length).toBe(1)
  // The film depends on what the browser can encode. When it cannot, it says so in clear words.
  const film = await make('mp4', '480')
  if (film) expect(film.bytes.subarray(4, 8).toString()).toBe('ftyp')
  else await expect(page.locator('.savefile .error')).toContainText('Ce navigateur ne sait pas créer ce fichier')
  // The movement waits while a file is made, then goes on.
  const at = page.locator('.movement input[type=range]').first()
  const before = await at.inputValue()
  await expect.poll(() => at.inputValue(), { timeout: 30_000 }).not.toBe(before)
})

test('a page that nobody has checked asks search engines to stay away, and an AI never counts as a reader', async ({ page, request }) => {
  const raw = load(path.resolve('.'))
  const stand = standing(raw)
  const unread = published(raw).exercises.filter((e, i) => !e.reviews.length && (e.slug === 'push-up' || i % 60 === 0)) // those of a quick build
  const map = await (await request.get('/sitemap.xml')).text()
  for (const e of [unread.find((e) => stand.has(e.slug)), unread.find((e) => !stand.has(e.slug))]) {
    if (!e) continue
    const checked = stand.has(e.slug)
    for (const [language, badge, nobody] of [['fr', 'Pas encore relue', 'Aucune personne n’a encore relu cette fiche.'], ['en', 'Not reviewed yet', 'No person has reviewed this page yet.']] as const) {
      const address = `/${language}/exercises/${e.slug}/`
      await page.goto(address)
      await expect(page.locator('a[href="#review"]')).toHaveText(checked ? `${badge}, ${language === 'fr' ? 'vérifiée par une IA' : 'checked by an AI'}` : badge)
      await expect(page.locator('#review .note')).toContainText(nobody)
      await expect(page.locator('meta[name=robots][content*=noindex]')).toHaveCount(checked ? 0 : 1)
      expect(map.includes(`${address}</loc>`), address).toBe(checked)
    }
  }
})

test('it can be installed, shared, and read by programs', async ({ page, request }) => {
  const manifest = (await (await request.get('/fr.webmanifest')).json()) as { name: string; start_url: string; display: string; icons: { src: string; sizes: string }[] }
  expect(manifest.display).toBe('standalone')
  for (const icon of manifest.icons) expect((await request.get(icon.src)).status(), icon.src).toBe(200)
  expect((await request.get(manifest.start_url)).status()).toBe(200)
  await page.goto('/fr/exercises/push-up/')
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent())!) as { '@type': string; step: unknown[] }
  expect(data['@type']).toBe('HowTo')
  expect(data.step.length).toBeGreaterThan(2)
  const picture = new URL((await page.locator('meta[property="og:image"]').getAttribute('content'))!).pathname
  const shared = await request.get(picture)
  expect([shared.status(), shared.headers()['content-type']]).toEqual([200, 'image/jpeg'])
  for (const file of ['/llms.txt', '/robots.txt', '/sitemap.xml']) expect((await request.get(file)).status(), file).toBe(200)
  await page.goto('/fr/open/')
  const set = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!) as { '@type': string; description: string; distribution: { contentUrl: string }[] }
  expect(set['@type']).toBe('Dataset')
  expect(set.description).toMatch(/^2\s\d{3} exercices .{100}/)
  for (const { contentUrl } of set.distribution) expect((await request.head(new URL(contentUrl).pathname)).status(), contentUrl).toBe(200)
})
