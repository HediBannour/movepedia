/** What must not go wrong with an account: two devices that change the same thing, a computer that two people share, a network that stops. */
import type { Page } from '@playwright/test'
import { device, expect, passkeys, test } from './help'

/** Opens the account page and makes a new account. Gives its recovery code, still on the screen. */
async function create(page: Page) {
  await page.goto('/fr/account/')
  await page.getByLabel('J’ai 15 ans ou plus').check()
  await page.getByRole('button', { name: 'Créer un compte' }).click()
  return (await page.locator('[data-code]').textContent())!
}
const kept = async (page: Page) => {
  await page.getByLabel('Je l’ai gardé').check()
  await page.getByRole('button', { name: 'Compte' }).click()
}
const recover = async (page: Page, code: string) => {
  await page.goto('/fr/account/')
  await page.getByText('J’ai perdu ma clé d’accès').click()
  await page.getByLabel('Code de secours').fill(code)
  await page.getByRole('button', { name: 'Ouvrir avec le code' }).click()
}
const now = async (page: Page) => {
  await page.goto('/fr/account/')
  const answer = page.waitForResponse((r) => r.url().endsWith('/api/sync') && r.ok())
  await page.getByRole('button', { name: 'Synchroniser maintenant' }).click()
  await answer
  await expect(page.getByText('À jour')).toBeVisible()
}
/** What this page sends to the synchronisation, from now on. */
const sent = (page: Page) => {
  const bodies: string[] = []
  page.on('request', (r) => { if (r.url().endsWith('/api/sync')) bodies.push(r.postData() ?? '') })
  return bodies
}
const collection = async (page: Page, name: string) => {
  await page.goto('/fr/favorites/')
  await page.getByLabel('Nom de la collection').fill(name)
  await page.getByRole('button', { name: 'Créer' }).click()
  await expect(page.locator('.collection input.title').last()).toHaveValue(name)
}
const names = (page: Page) => page.locator('.collection input.title').evaluateAll((all) => all.map((x) => (x as HTMLInputElement).value).sort())

test('two devices that rename the same collection without a network keep both names, everywhere', async ({ page, browser, troubles }) => {
  test.slow()
  await passkeys(page)
  await collection(page, 'Maison')
  const code = await create(page)
  await kept(page)
  await now(page)
  const second = await device(browser)
  await recover(second.page, code)
  await kept(second.page)
  await now(second.page)

  // Each writes on its own. The first one to come back wins the name, the other version stays beside it.
  for (const [one, name] of [[page, 'Chez moi'], [second.page, 'Salon']] as const) {
    await one.goto('/fr/favorites/')
    await expect(one.locator('.collection input.title')).toHaveValue('Maison')
    await one.route('**/api/sync', (r) => r.abort())
    await one.locator('.collection input.title').fill(name)
    await one.locator('.collection input.title').blur()
    await one.waitForTimeout(400)
  }
  for (const one of [page, second.page]) {
    await one.unroute('**/api/sync')
    await now(one)
  }
  // The first device learns about the second version, sends nothing wrong, and both stay in step.
  await now(page)
  await now(second.page)
  for (const one of [page, second.page]) {
    await one.goto('/fr/favorites/')
    await expect(one.locator('.collection input.title')).toHaveCount(2)
    expect(await names(one)).toEqual(['Chez moi', 'Salon'])
    await expect(one.getByText(/deuxième version/)).toHaveCount(1)
  }
  // The copy is a collection like the others: it can be changed, and the change follows.
  const copy = page.locator('.collection', { hasText: 'deuxième version' }).locator('input.title')
  await copy.fill('Bureau')
  await copy.blur()
  await now(page)
  await now(second.page)
  await second.page.goto('/fr/favorites/')
  await expect.poll(() => names(second.page)).toContain('Bureau')
  await second.context.close()
  expect(troubles.filter((x) => !/ERR_FAILED|NetworkError|access control|Load failed/i.test(x))).toEqual([])
})

test('on a computer that two people share, nothing leaves before somebody has chosen', async ({ page, browser }) => {
  test.slow()
  // Somebody has an account, made on another device.
  const other = await device(browser)
  await passkeys(other.page)
  await collection(other.page, 'Le dos')
  let code = await create(other.page)
  await kept(other.page)
  await now(other.page)

  // This computer already holds the log of a person without an account.
  await collection(page, 'Secret')
  const bodies = sent(page)
  await recover(page, code)
  await expect(page.locator('[data-code]')).toBeVisible()
  code = (await page.locator('[data-code]').textContent())!
  await kept(page)
  await expect(page.getByRole('heading', { name: 'À qui sont ces données ?' })).toBeVisible()
  await expect(page.getByText('Cet appareil garde déjà un document qui ne vient pas de ce compte')).toBeVisible()
  expect(bodies).toEqual([])

  // Closing the page without an answer does not decide either.
  await page.goto('/fr/favorites/')
  await expect(page.locator('.collection input.title')).toHaveValue('Secret')
  await page.waitForTimeout(3500)
  expect(bodies).toEqual([])

  // Erased, after a second question: only what the account holds is left.
  await recover(page, code)
  code = (await page.locator('[data-code]').textContent())!
  await kept(page)
  await page.getByRole('button', { name: 'Les effacer de cet appareil' }).click()
  await expect(page.getByText('Ce qui n’est enregistré nulle part ailleurs sera perdu.')).toBeVisible()
  expect(bodies).toEqual([])
  await page.getByRole('button', { name: 'Les effacer de cet appareil' }).click()
  await expect(page.getByText('1 document dans le compte')).toBeVisible()
  expect(bodies.join('')).not.toContain('Secret')
  await page.goto('/fr/favorites/')
  await expect.poll(() => names(page)).toEqual(['Le dos'])

  // Signed out without erasing: the next account must ask, whoever opens it, and may take everything.
  await page.goto('/fr/account/')
  await page.getByRole('button', { name: 'Me déconnecter et garder mes données sur cet appareil' }).click()
  await expect(page.getByText('La session est fermée.')).toBeVisible()
  await passkeys(page)
  bodies.length = 0
  await create(page)
  await kept(page)
  await expect(page.getByRole('heading', { name: 'À qui sont ces données ?' })).toBeVisible()
  expect(bodies).toEqual([])
  await page.getByRole('button', { name: 'Elles sont à moi : les ajouter à ce compte' }).click()
  await expect(page.getByText('1 document dans le compte')).toBeVisible()
  expect(bodies.join('')).toContain('Le dos')
  await other.context.close()
})

test('a recovery code survives an answer that never arrives, and can be replaced', async ({ page, browser }) => {
  test.slow()
  await passkeys(page)
  const first = await create(page)
  await kept(page)

  // The server receives the code and answers with the next one, but the network stops: nobody saw the new code.
  const second = await device(browser)
  await second.page.route('**/api/account/recover', async (route) => { await route.fetch(); await route.abort() }, { times: 1 })
  await recover(second.page, first)
  await expect(second.page.getByRole('alert')).toHaveText('Movepedia ne répond pas. Vérifiez votre connexion et réessayez.')
  await second.page.getByRole('button', { name: 'Ouvrir avec le code' }).click()
  const next = (await second.page.locator('[data-code]').textContent())!
  expect(next).not.toBe(first)
  await kept(second.page)
  await expect(second.page.getByRole('button', { name: 'Synchroniser maintenant' })).toBeVisible()

  // Somebody who is signed in and has lost the paper makes a new code.
  await page.goto('/fr/account/')
  await page.getByRole('button', { name: 'Créer un nouveau code' }).click()
  const last = (await page.locator('[data-code]').textContent())!
  expect([first, next]).not.toContain(last)
  await expect(page.getByText('L’ancien cesse de fonctionner dans un quart d’heure.')).toBeVisible()
  const third = await device(browser)
  await recover(third.page, last)
  await expect(third.page.locator('[data-code]')).toBeVisible()
  await Promise.all([second.context.close(), third.context.close()])
})
