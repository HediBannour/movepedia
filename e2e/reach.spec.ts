/** For people who do not use a mouse, or who do not see the page: everything that opens after a click follows the same rules, and the whole journey works with Tab, Enter and the arrows. */
import type { Page } from '@playwright/test'
import { expect, passkeys, rules, test } from './help'

test.skip(({ browserName }) => browserName !== 'chromium', 'The rules read the page, not the engine; Safari asks for a setting before Tab reaches the links')

test.describe('what opens after a click', () => {
  test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  /** The page as it stands now, in both themes. */
  const check = async (page: Page, what: string) => {
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme })
      await page.waitForTimeout(150)
      expect.soft(await rules(page, `${what}, ${colorScheme}:`)).toEqual([])
    }
  }
  const press = (page: Page, name: string | RegExp) => page.getByRole('button', { name }).first().click()

  test('on the page of an exercise', async ({ page }) => {
    test.setTimeout(120_000)
    await page.goto('/fr/exercises/barbell-squat/')
    await expect(page.getByLabel('Position dans le mouvement')).toBeEnabled({ timeout: 45_000 })
    await check(page, 'the figure')
    await page.locator('.mistakes li button').nth(1).click()
    await expect(page.locator('.sides')).toBeVisible()
    await check(page, 'a mistake')
    await page.getByText('Enregistrer un fichier').click()
    await expect(page.getByLabel('Format')).toBeVisible()
    await check(page, 'the files')
    await press(page, 'Ajouter à une collection')
    await expect(page.getByLabel('Nouvelle collection')).toBeVisible()
    await check(page, 'the collections')
    // Its program arrives when one comes near.
    await page.locator('#reuse').scrollIntoViewIfNeeded()
    await page.getByRole('tab').last().click()
    await check(page, 'the code')
    await page.locator('.narrow summary', { hasText: 'Menu' }).click()
    await check(page, 'the menu')
  })
  test('in the programme, the session and the log', async ({ page }) => {
    test.setTimeout(180_000)
    await page.goto('/fr/program/')
    await press(page, 'Créer un programme')
    await check(page, 'before you start')
    await press(page, 'Rien de tout cela ne me concerne')
    await expect(page.getByLabel('Séances par semaine')).toBeVisible()
    await check(page, 'the questions')
    await press(page, 'Créer mon programme')
    await expect(page.locator('.session').first()).toBeVisible()
    await check(page, 'the programme')
    const main = page.locator('.session').first().locator('.moves').nth(1).locator('> li').first()
    await main.getByText('Modifier').click()
    await main.getByRole('button', { name: 'Remplacer' }).click()
    await expect(main.locator('.swaps')).toBeVisible()
    await press(page, 'Calendrier')
    await check(page, 'the changes')
    await page.locator('.session').first().getByRole('button', { name: 'Commencer cette séance' }).click()
    await expect(page.locator('.workout.live')).toBeVisible()
    await check(page, 'the session')
    // Warming up has no rest: the first exercise with four sets has one.
    await page.locator('.lift').filter({ has: page.getByText(/^Prévu.*4/) }).first().getByRole('button', { name: 'Série 1 faite' }).click()
    await expect(page.getByRole('group', { name: 'Repos' })).toBeVisible()
    await check(page, 'the rest')
    await press(page, 'Terminer')
    await check(page, 'the end')
    await press(page, 'Enregistrer la séance')
    await expect(page.getByRole('heading', { name: 'Séance enregistrée' })).toBeVisible()
    await check(page, 'the log')
    await page.locator('.past summary').first().click()
    await check(page, 'a past session')
  })
  test('in the tools, the assistant, the messages and the account', async ({ page }) => {
    test.setTimeout(180_000)
    await page.goto('/fr/tools/timer/')
    await press(page, 'Démarrer')
    await check(page, 'the timer')
    await page.goto('/fr/assistant/')
    await page.getByLabel('Que cherchez-vous ?').fill('Je débute, trois séances de 30 minutes avec des haltères')
    await press(page, 'Demander')
    await expect(page.getByText('Compris par des règles simples')).toBeVisible()
    await check(page, 'an answer')
    await page.getByLabel('Que cherchez-vous ?').fill('Un programme pour mon mal de dos')
    await press(page, 'Demander')
    await expect(page.getByRole('alert')).toBeVisible()
    await check(page, 'a stop')
    await page.goto('/fr/exercises/?equipment=dumbbell&q=curl')
    await expect(page.locator('.plate li').first()).toBeVisible()
    await check(page, 'the filters')
    await passkeys(page)
    await page.goto('/fr/account/')
    await page.getByLabel('J’ai 15 ans ou plus').check()
    await press(page, 'Créer un compte')
    await expect(page.locator('[data-code]')).toBeVisible()
    await check(page, 'the code of the account')
    await page.getByLabel('Je l’ai gardé').check()
    await page.getByRole('button', { name: 'Compte' }).click()
    await expect(page.getByText('À jour')).toBeVisible()
    await check(page, 'the account')
    await press(page, 'Supprimer le compte')
    await check(page, 'before it is erased')
    await press(page, 'Oui, supprimer le compte')
    await expect(page.getByText('Le compte est supprimé.')).toBeVisible()
  })
})

/** Goes forward with Tab until it meets this name. Every stop on the way must be seen: on the screen, with a line around it. The text that the first link jumps to is no stop. */
async function reach(page: Page, name: string | RegExp, most = 45) {
  const path: string[] = []
  for (let i = 0; i <= most; i++) {
    const here = await page.evaluate(async () => {
      // As a person sees it: once the page is drawn again after the last key.
      await new Promise((drawn) => requestAnimationFrame(() => requestAnimationFrame(drawn)))
      const e = document.activeElement as HTMLInputElement | null
      if (!e || e === document.body || e.tabIndex < 0) return null
      const label = e.getAttribute('aria-label') ?? (e.labels?.[0]?.textContent || e.textContent) ?? ''
      let [ring, at]: [boolean, Element | null] = [false, e]
      for (let up = 0; at && up < 3 && !ring; up++, at = at.parentElement) ring = getComputedStyle(at).outlineStyle !== 'none' && parseFloat(getComputedStyle(at).outlineWidth) >= 2
      const box = e.getBoundingClientRect()
      const middle = [box.left + box.width / 2, box.top + box.height / 2] as const
      const top = document.elementFromPoint(...middle)
      // Day, month and hour each have their own mark inside the field of a date.
      if (e.type === 'datetime-local') ring = true
      return { name: label.replace(/\s+/g, ' ').trim(), ring, onScreen: middle[1] > 0 && middle[1] < innerHeight, hidden: !!top && !e.contains(top) && !top.contains(e) && !e.labels?.[0]?.contains(top) ? `${top.tagName}.${top.className}` : '' }
    })
    if (here) {
      path.push(here.name.slice(0, 40))
      expect.soft(here, `the place of the keyboard cannot be seen on "${here.name.slice(0, 60)}"`).toMatchObject({ ring: true, onScreen: true, hidden: '' })
      if (typeof name === 'string' ? here.name === name : name.test(here.name)) return path.length
    }
    await page.keyboard.press('Tab')
  }
  throw new Error(`Tab does not reach ${name} in ${most} steps: ${path.join(' > ')}`)
}

test('from the first page to a session written down, without a mouse', async ({ page, troubles }) => {
  test.setTimeout(150_000)
  await page.goto('/fr/')
  // The first stop jumps over the menu.
  await page.keyboard.press('Tab')
  await reach(page, /Aller au contenu/, 0)
  await page.keyboard.press('Enter')
  await reach(page, 'Quel exercice cherchez-vous ?', 4)
  await page.keyboard.type('pompe')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/fr\/exercises\/\?q=pompe/)
  await expect(page.locator('.plate a').first()).toBeVisible()
  await expect(page.getByLabel('Rechercher', { exact: true })).toBeEnabled()
  // One stop after the search, a link jumps over the sixty filters.
  await reach(page, 'Rechercher', 20)
  await reach(page, 'Aller aux résultats', 1)
  await page.keyboard.press('Enter')
  await reach(page, /^Pompe/, 3)
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/fr\/exercises\/[a-z-]*push-up[a-z-]*\//)

  await page.goto('/fr/program/')
  await expect(page.getByRole('button', { name: 'Créer un programme' })).toBeEnabled()
  await reach(page, 'Créer un programme')
  await page.keyboard.press('Enter')
  await reach(page, 'Rien de tout cela ne me concerne')
  await page.keyboard.press('Enter')
  await expect(page.getByLabel('Séances par semaine')).toBeVisible()
  await reach(page, 'Créer mon programme', 60)
  await page.keyboard.press('Enter')
  await expect(page.locator('.session').first()).toBeVisible()
  await reach(page, 'Commencer cette séance', 60)
  await page.keyboard.press('Enter')
  await expect(page.locator('.workout.live')).toBeVisible()
  // Warming up has no rest: the first set of the first real exercise starts one.
  const rest = page.getByRole('group', { name: 'Repos' })
  for (let i = 0; i < 8 && !(await rest.isVisible()); i++) {
    await reach(page, 'Série 1 faite', 60)
    await page.keyboard.press('Space')
    await page.waitForTimeout(300)
    if (!(await rest.isVisible())) await page.keyboard.press('Tab')
  }
  await expect(rest).toBeVisible()
  await reach(page, 'Passer le repos', 60)
  await page.keyboard.press('Enter')
  await reach(page, 'Terminer', 120)
  await page.keyboard.press('Enter')
  await reach(page, 'Enregistrer la séance')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Séance enregistrée' })).toBeVisible()
  expect(troubles).toEqual([])
})

test('each new view takes the keyboard to its title, so that a screen reader says where one is', async ({ page, troubles }) => {
  test.setTimeout(90_000)
  /** The name of what the keyboard stands on, as a screen reader says it. */
  const landed = async (name: string | RegExp) => {
    await expect(page.locator(':focus')).toHaveAccessibleName(name)
    expect(await page.evaluate(() => { const top = document.activeElement!.getBoundingClientRect().top; return top >= -1 && top < innerHeight })).toBe(true)
  }
  const press = (name: string | RegExp) => page.getByRole('button', { name }).first().click()
  await page.goto('/fr/program/')
  await press('Créer un programme')
  await landed('Avant de commencer')
  await page.getByLabel('J’ai moins de 18 ans').check()
  await press('Continuer')
  await landed('Parlez-en d’abord à un professionnel')
  await press('Retour')
  await landed('Avant de commencer')
  await page.getByLabel('J’ai moins de 18 ans').uncheck()
  await press('Rien de tout cela ne me concerne')
  await landed('Créer un programme')
  await press('Créer mon programme')
  await landed('Être en forme')
  await press('Tous les programmes')
  await landed('Programmes')

  await page.goto('/fr/log/')
  await press('Commencer une séance')
  await landed('Séance')
  await page.getByLabel('Nom de l’exercice').fill('pompe')
  await page.locator('.more button', { hasText: /^Pompe/ }).first().click()
  await press('Série 1 faite')
  await press('Terminer')
  await landed('Terminer')
  await page.locator('#closing').getByRole('button', { name: 'Annuler' }).click()
  await landed('Terminer')
  await press('Terminer')
  await press('Enregistrer la séance')
  await landed('Séance enregistrée')

  await page.goto('/fr/tools/energy/')
  await page.getByLabel('Quel âge avez-vous ?').fill('30')
  await press('Continuer')
  await landed('Formule')
  expect(troubles).toEqual([])
})
