/** What a person does over a few weeks: a programme, a session, the log, a copy in a file, and the past brought from another application. */
import { readFile } from 'node:fs/promises'
import type { Locator, Page } from '@playwright/test'
import { device, expect, listen, test } from './help'

/** With SHOTS=folder, every step leaves a picture to look at. */
let shot = 0
const look = async (page: Page, name: string) => {
  if (!process.env.SHOTS) return
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${process.env.SHOTS}/${String(shot++).padStart(2, '0')}-${name}.jpg`, type: 'jpeg', quality: 80, fullPage: true })
}

test('a programme is made, followed, written down, saved in a file and opened on another device', async ({ page, browser, browserName, context, troubles }) => {
  await page.goto('/fr/program/')
  await test.step('the questions, then the programme', async () => {
    await page.getByRole('button', { name: 'Créer un programme' }).click()
    await expect(page.getByRole('heading', { name: 'Avant de commencer' })).toBeVisible()
    await look(page, 'check')
    await page.getByRole('button', { name: 'Rien de tout cela ne me concerne' }).click()
    await page.getByRole('radio', { name: /Gagner en force/ }).check()
    await page.getByLabel('Séances par semaine').selectOption('2')
    await page.getByLabel("Durée d’une séance").selectOption('30')
    await page.getByRole('checkbox', { name: 'haltère', exact: false }).first().check()
    await look(page, 'questions')
    await page.getByRole('button', { name: 'Créer mon programme' }).click()
    await expect(page.locator('.session')).toHaveCount(2)
    for (const n of [0, 1]) expect(await page.locator('.session').nth(n).locator('.moves > li').count()).toBeGreaterThan(2)
    await look(page, 'programme')
  })
  const first = page.locator('.session').first()
  // The main exercises come after the warm-up.
  const main = first.locator('.moves').nth(1).locator('> li').first()
  await test.step('one exercise is replaced, one dose is changed', async () => {
    const before = await main.locator('p a').first().innerText()
    await main.getByText('Modifier').click()
    await main.getByLabel('Séries').fill('4')
    await main.getByLabel('Séries').blur()
    await expect(main.locator('strong').first()).toContainText(/^4 /)
    await main.getByRole('button', { name: 'Remplacer' }).click()
    await look(page, 'replace')
    await main.locator('.swaps li button').first().click()
    await expect(main.locator('p a').first()).not.toHaveText(before)
    await expect(main.locator('strong').first()).toContainText(/^4 /)
  })
  await test.step('it is kept after a reload', async () => {
    await page.getByRole('button', { name: 'Enregistrer', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Enregistré sur cet appareil' })).toBeDisabled()
    const names = await first.locator('.moves p a').allInnerTexts()
    await page.reload()
    await expect(first.locator('.moves p a')).toHaveText(names)
  })
  await test.step('the calendar holds one event for each session of the week', async () => {
    await page.getByRole('button', { name: 'Calendrier' }).click()
    const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Télécharger le calendrier' }).click()])
    const text = await readFile(await file.path(), 'utf8')
    expect(text).toMatch(/^BEGIN:VCALENDAR/)
    expect(text.match(/BEGIN:VEVENT/g)).toHaveLength(2)
    expect(text.match(/RRULE:FREQ=WEEKLY/g)).toHaveLength(2)
  })
  if (browserName === 'chromium')
    await test.step('a link opens the same programme elsewhere', async () => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write'])
      await page.getByRole('button', { name: 'Copier le lien' }).click()
      await expect(page.getByRole('button', { name: 'Lien copié' })).toBeVisible()
      const url = await page.evaluate(() => navigator.clipboard.readText())
      const other = await device(browser)
      await other.page.goto(url)
      await expect(other.page.getByText('Programme reçu par un lien')).toBeVisible()
      await expect(other.page.locator('.session').first().locator('.moves p a')).toHaveText(await first.locator('.moves p a').allInnerTexts())
      await other.context.close()
    })
  const tick = page.locator('.lift').filter({ has: page.getByText('4 ×') }).or(page.locator('.lift').filter({ has: page.getByText(/^Prévu.*4/) })).first().getByRole('button', { name: 'Série 1 faite' })
  await test.step('the session guides, counts the rest, and survives a closed page', async () => {
    await first.getByRole('button', { name: 'Commencer cette séance' }).click()
    await expect(page.locator('.workout.live')).toBeVisible()
    await tick.click()
    const rest = page.getByRole('group', { name: 'Repos' })
    await expect(rest).toBeVisible()
    await look(page, 'session')
    await rest.getByRole('button', { name: '+30 s' }).click()
    await rest.getByRole('button', { name: 'Passer le repos' }).click()
    await expect(rest).toBeHidden()
    await page.reload()
    await expect(page.getByText('Vous avez une séance en cours')).toBeVisible()
    await page.getByRole('button', { name: 'La reprendre' }).click()
    await expect(tick).toHaveAttribute('aria-pressed', 'true')
  })
  await test.step('only what was done is written down', async () => {
    await page.getByRole('button', { name: 'Terminer' }).click()
    await expect(page.getByText(/séries ne sont pas cochées/)).toBeVisible()
    await look(page, 'finish')
    await page.getByRole('button', { name: 'Enregistrer la séance' }).click()
    await expect(page.getByRole('heading', { name: 'Séance enregistrée' })).toBeVisible()
    await expect(page.locator('.saved')).toContainText('1 série')
    await expect(page.locator('.past > li')).toHaveCount(1)
    await look(page, 'log')
  })
  await test.step('the file brings everything to another device', async () => {
    const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Tout enregistrer dans un fichier' }).click()])
    const other = await device(browser)
    const wrong = listen(other.page)
    await other.page.goto('/fr/log/')
    await other.page.locator('.keep input[type=file]').setInputFiles({ name: 'movepedia.json', mimeType: 'application/json', buffer: await readFile(await file.path()) })
    await expect(other.page.locator('.past > li')).toHaveCount(1)
    await expect(other.page.locator('.choices > li')).toHaveCount(1)
    expect(wrong).toEqual([])
    await other.context.close()
  })
  expect(troubles).toEqual([])
})

const STRONG = `Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps,Distance,Seconds,Notes,Workout Notes,RPE
2026-11-02 18:00:00,"Haut du corps",42m,"Bench Press (Barbell)",1,60,8,0,0,"","",
2026-11-02 18:00:00,"Haut du corps",42m,"Bench Press (Barbell)",2,60,8,0,0,"","",8
2026-11-02 18:00:00,"Haut du corps",42m,"Mouvement de mon club",1,0,12,0,0,"","",
2026-11-09 18:10:00,"Haut du corps",45m,"Bench Press (Barbell)",1,62.5,8,0,0,"","Bonne séance",
2026-11-16 18:05:00,"Haut du corps",40m,"Bench Press (Barbell)",1,65,7,0,0,"","",9
`
/** Types at the speed of a person: the clock of a session redraws the page several times for each letter. */
async function write(field: Locator, text: string) {
  await field.click()
  await field.press('ControlOrMeta+a')
  await field.pressSequentially(text, { delay: 300 })
  await expect(field).toHaveValue(text)
  await field.press('Tab')
  await expect(field).toHaveValue(text)
}
test('what is typed slowly during a session stays, with a comma or a point', async ({ page, troubles }) => {
  await page.goto('/fr/log/')
  await page.getByRole('button', { name: 'Commencer une séance' }).click()
  await page.getByLabel('Nom de l’exercice').fill('squat à la barre')
  await page.locator('.more').getByRole('button', { name: 'Squat à la barre', exact: true }).click()
  const weight = page.getByLabel('Poids (kg), série 1', { exact: true })
  const reps = page.getByLabel('Répétitions, série 1', { exact: true })
  await write(weight, '82,5')
  await write(reps, '12')
  await weight.fill('82.5')
  await weight.blur()
  await expect(weight).toHaveValue('82,5')
  await page.getByRole('button', { name: 'Série 1 faite' }).click()
  await page.getByRole('button', { name: 'Terminer' }).click()
  await write(page.getByLabel('Notes'), 'Dos bien droit')
  await page.getByRole('button', { name: 'Enregistrer la séance' }).click()
  const past = page.locator('.past > li')
  await expect(past).toHaveCount(1)
  await past.locator('summary').click()
  await expect(past).toContainText('12 × 82,5 kg')
  await expect(past).toContainText('Dos bien droit')
  expect(troubles).toEqual([])
})

/** A quick person, or a slow computer: a field of the new view is reached before the title of this view has taken the keyboard. */
test('who already writes in the new view keeps the keyboard', async ({ page, troubles }) => {
  await page.goto('/fr/log/')
  await expect(page.getByRole('button', { name: 'Commencer une séance' })).toBeEnabled()
  const kept = await page.evaluate(() => new Promise<boolean>((done) => {
    const content = document.getElementById('content')!
    new MutationObserver((_, watcher) => {
      const field = content.querySelector<HTMLInputElement>('.more input')
      if (!field) return
      watcher.disconnect()
      field.focus()
      setTimeout(() => done(document.activeElement === field), 500)
    }).observe(content, { childList: true, subtree: true })
    ;[...content.querySelectorAll('button')].find((b) => b.textContent === 'Commencer une séance')!.click()
  }))
  expect(kept).toBe(true)
  expect(troubles).toEqual([])
})

test('the past of another application comes in, once, and shows its progress', async ({ page, troubles }) => {
  await page.goto('/fr/log/')
  const file = { name: 'strong.csv', mimeType: 'text/csv', buffer: Buffer.from(STRONG) }
  const input = page.locator('.keep input[type=file]')
  await expect(input).toBeEnabled()
  await input.setInputFiles(file)
  await expect(page.locator('.found')).toContainText('3')
  await look(page, 'import')
  await page.locator('.found').getByRole('button').first().click()
  await expect(page.locator('.past > li')).toHaveCount(3)
  // The known exercise has its page, the unknown one keeps its name.
  await page.locator('.past summary').last().click()
  await expect(page.locator('.past > li').last().getByRole('link', { name: 'Développé couché à la barre' })).toBeVisible()
  await expect(page.locator('.past > li').last()).toContainText('Mouvement de mon club')
  await expect(page.getByRole('heading', { name: 'Progrès' })).toBeVisible()
  await expect(page.getByLabel('Exercice')).toContainText('Développé couché à la barre')
  await look(page, 'progress')
  // The same file again adds nothing.
  await input.setInputFiles(file)
  await expect(page.locator('.found').getByRole('button').first()).toBeDisabled()
  expect(troubles).toEqual([])
})
