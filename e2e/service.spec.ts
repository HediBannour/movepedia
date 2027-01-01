/** Feedback, account, synchronisation, votes and assistant: the pages with the real server behind them. */
import { device, expect, passkeys, test } from './help'

test('a reported danger shows on the page at once, and its code gives the answer', async ({ page, browser, browserName, troubles }) => {
  test.slow()
  // The three browsers share one server: each reports its own exercise.
  const [slug, fr, en] = { chromium: ['burpee', 'Burpee', 'Burpee'], firefox: ['bear-plank', 'Planche ours', 'Bear Plank'], webkit: ['glute-bridge', 'Pont fessier', 'Glute Bridge'] }[browserName]
  const sheet = `/fr/exercises/${slug}/`
  await page.goto(sheet)
  await expect(page.locator('[data-about]')).toBeHidden()
  await page.getByRole('link', { name: 'Signaler une erreur ou un danger' }).click()
  await expect(page.getByText(fr, { exact: true })).toBeVisible()
  await page.getByLabel('Un danger').check()
  await expect(page.getByText('appelez d’abord les secours')).toBeVisible()
  await page.getByLabel('Votre message').fill('Le dos se creuse sur la dernière image.')
  await page.getByRole('button', { name: 'Envoyer' }).click()
  const line = await page.locator('.code').textContent()
  const code = line!.split(/:\s*/).pop()!.trim()
  expect(code).toMatch(/^[0-9a-z]{12}$/)
  await expect(page.locator('.sent')).toContainText('Reçu, pas encore lu')

  // Somebody else, on another device.
  const other = await device(browser)
  await expect(async () => {
    await other.page.goto(sheet)
    await expect(other.page.locator('[data-about]')).toBeVisible({ timeout: 2000 })
  }).toPass({ timeout: 90_000 })
  await other.page.goto('/en/feedback/')
  await other.page.getByLabel('Code', { exact: true }).fill(code)
  await other.page.getByRole('button', { name: 'Look' }).click()
  await expect(other.page.locator('.sent')).toContainText('Received, not read yet')
  await expect(other.page.locator('.sent')).toContainText(en)
  await other.context.close()
  expect(troubles).toEqual([])
})

test('an exercise is proposed without an account, survives a reload, and can be followed', async ({ page, troubles }) => {
  // A phone that takes its time to open its storage: the link that leaves the page must wait for the code to be kept.
  await page.addInitScript(() => {
    const { set } = Object.getOwnPropertyDescriptor(IDBRequest.prototype, 'onsuccess')!
    Object.defineProperty(IDBOpenDBRequest.prototype, 'onsuccess', { set(this: IDBOpenDBRequest, answer: (e: Event) => void) { set!.call(this, (e: Event) => setTimeout(() => answer.call(this, e), 500)) } })
  })
  await page.goto('/fr/roadmap/')
  await page.getByRole('link', { name: "Écrire la fiche d’un exercice" }).click()
  await page.getByLabel("Nom de l’exercice").fill('Pompe')
  await expect(page.locator('.note').getByRole('link', { name: 'Pompe', exact: true })).toBeVisible()
  await page.getByLabel("Nom de l’exercice").fill('Squat du déménageur')
  await page.getByLabel('Position').selectOption({ label: 'Debout' })
  await page.getByLabel('Niveau').selectOption({ index: 1 })
  await page.getByLabel('À quoi il sert').selectOption({ index: 1 })
  await page.getByLabel('Matériel').selectOption({ label: 'Haltère' })
  await page.getByLabel('Matériel').selectOption({ label: 'Sans matériel' })
  await expect(page.getByRole('button', { name: 'Retirer Haltère' })).toHaveCount(0)
  await page.getByLabel('Étape 1').fill('Tenez un carton contre vous.')
  await page.getByLabel('Étape 2').fill('Descendez en gardant le dos droit.')
  await page.reload()
  await expect(page.getByLabel('Étape 2')).toHaveValue('Descendez en gardant le dos droit.')
  await page.getByLabel('Étape 3').fill('Remontez en poussant dans le sol.')
  await page.getByLabel(/J’ai écrit ce texte moi-même/).check()
  await page.getByRole('button', { name: 'Envoyer ma proposition' }).click()
  await expect(page.getByRole('alert')).toHaveText('Il manque encore : muscles qui travaillent le plus.')
  await page.getByLabel('Muscles qui travaillent le plus').selectOption({ index: 1 })
  await page.getByRole('button', { name: 'Envoyer ma proposition' }).click()
  await expect(page.locator('.code')).toHaveText(/[0-9a-z]{12}$/)
  await page.getByRole('link', { name: 'Suivre ma proposition' }).click()
  await expect(page.locator('.sent')).toContainText('Un exercice proposé')
  await expect(page.locator('.sent')).toContainText('Reçu, pas encore lu')
  expect(troubles).toEqual([])
})

test('an account follows a person from one device to another, then disappears', async ({ page, browser, troubles }) => {
  test.slow()
  await passkeys(page)
  await page.goto('/fr/exercises/push-up/')
  await page.getByRole('button', { name: 'Ajouter aux favoris' }).click()
  await expect(page.getByRole('button', { name: 'Retirer des favoris' })).toBeVisible()
  // Firefox writes an error when a page is left in the middle of an import.
  await page.waitForLoadState('networkidle')
  await page.goto('/fr/account/')
  await expect(page.getByRole('button', { name: 'Créer un compte' })).toBeDisabled()
  await page.getByLabel("J’ai 15 ans ou plus").check()
  await page.getByRole('button', { name: 'Créer un compte' }).click()
  const recovery = (await page.locator('[data-code]').textContent())!
  expect(recovery).toMatch(/^[0-9A-Z-]{31}$/)
  await page.getByLabel("Je l’ai gardé").check()
  await page.getByRole('button', { name: 'Compte' }).click()
  await expect(page.getByText('À jour')).toBeVisible()
  await page.getByRole('button', { name: 'Synchroniser maintenant' }).click()
  await expect(page.getByText('1 document dans le compte')).toBeVisible()

  // The second device knows only the recovery code.
  const second = await device(browser)
  await passkeys(second.page)
  await second.page.goto('/fr/account/')
  await second.page.getByText("J’ai perdu ma clé d’accès").click()
  await second.page.getByLabel('Code de secours').fill(recovery.toLowerCase())
  await second.page.getByRole('button', { name: 'Ouvrir avec le code' }).click()
  await expect(second.page.locator('[data-code]')).not.toHaveText(recovery)
  await second.page.getByLabel("Je l’ai gardé").check()
  await second.page.getByRole('button', { name: 'Compte' }).click()
  await second.page.getByRole('button', { name: "Ajouter une clé d’accès" }).click()
  await expect(second.page.getByText(/Ajoutée le/)).toHaveCount(2)
  await second.page.goto('/fr/favorites/')
  await expect(second.page.getByRole('link', { name: 'Pompe', exact: true })).toBeVisible()

  // Changed there, seen here.
  await second.page.getByLabel('Nom de la collection').fill('Au bureau')
  await second.page.getByRole('button', { name: 'Créer' }).click()
  await expect(second.page.getByText('Cette collection est vide.')).toBeVisible()
  await second.page.waitForResponse((r) => r.url().endsWith('/api/sync') && r.ok())
  await page.getByRole('button', { name: 'Synchroniser maintenant' }).click()
  await expect(page.getByText('2 documents dans le compte')).toBeVisible()
  await page.goto('/fr/favorites/')
  await expect(page.locator('.collection input.title')).toHaveValue('Au bureau')

  // One vote for one person, from both devices.
  // What the server knew before the vote arrives late: it must not undo the vote on the screen.
  await page.route('**/api/votes/mine', async (r) => { const before = await r.fetch(); await new Promise((later) => setTimeout(later, 1500)); await r.fulfill({ response: before }) })
  const known = page.waitForResponse((r) => r.url().endsWith('/api/votes/mine'))
  await page.goto('/fr/roadmap/')
  await page.getByRole('button', { name: /Voter pour « Des fiches relues/ }).click()
  await known
  await expect(page.getByRole('button', { name: /Retirer mon vote pour « Des fiches relues/ })).toHaveAttribute('aria-pressed', 'true')
  await second.page.goto('/fr/roadmap/')
  await expect(second.page.getByRole('button', { name: /Retirer mon vote pour « Des fiches relues/ })).toBeVisible()

  // Signed out and back in with the passkey.
  await second.page.goto('/fr/account/')
  await second.page.getByRole('button', { name: 'Me déconnecter et effacer mes données de cet appareil' }).click()
  await expect(second.page.getByText('La session est fermée.')).toBeVisible()
  await second.page.goto('/fr/favorites/')
  await expect(second.page.getByText('Pas encore de favori.')).toBeVisible()
  await second.page.goto('/fr/account/')
  await second.page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(second.page.getByText('2 documents dans le compte')).toBeVisible()

  // The whole account in a file, then nothing left.
  const file = second.page.waitForEvent('download')
  await second.page.getByRole('button', { name: 'Télécharger tout ce que contient le compte' }).click()
  const { default: fs } = await import('node:fs')
  const saved = JSON.parse(fs.readFileSync(await (await file).path(), 'utf8')) as { documents: unknown[] }
  expect(saved.documents).toHaveLength(2)
  await second.page.getByRole('button', { name: 'Supprimer le compte' }).click()
  await second.page.getByRole('button', { name: 'Oui, supprimer le compte' }).click()
  await expect(second.page.getByText('Le compte est supprimé.')).toBeVisible()
  await page.goto('/fr/account/')
  await expect(page.getByRole('button', { name: 'Se connecter' })).toBeVisible()
  // What was here stays here.
  await page.goto('/fr/favorites/')
  await expect(page.getByRole('link', { name: 'Pompe', exact: true })).toBeVisible()
  await second.context.close()
  expect(troubles.filter((t) => !t.includes('401'))).toEqual([])
})

test('the assistant fills in the programme, and the health questions come first', async ({ page, troubles }) => {
  await page.goto('/fr/assistant/')
  await page.getByLabel('Que cherchez-vous ?').fill('Je débute et je veux gagner en force deux fois par semaine, 30 minutes, avec des haltères')
  await page.getByRole('button', { name: 'Demander' }).click()
  await expect(page.getByText('Compris par des règles simples')).toBeVisible()
  await expect(page.getByLabel(/Séances par semaine/)).toHaveValue('2')
  await expect(page.getByLabel(/Durée d.une séance/)).toHaveValue('30')
  await page.getByRole('button', { name: 'Continuer vers le programme' }).click()
  await expect(page).toHaveURL(/program\/\?from=wish/)
  await page.getByRole('button', { name: /Rien de tout cela|Aucun/ }).click()
  await expect(page.getByLabel('Séances par semaine')).toHaveValue('2')
  await page.getByRole('button', { name: 'Créer mon programme' }).click()
  await expect(page.locator('.plan section, .plan article').first()).toBeVisible()
  expect(troubles).toEqual([])
})
test('the assistant builds nothing against pain', async ({ page }) => {
  await page.goto('/fr/assistant/')
  await page.getByLabel('Que cherchez-vous ?').fill('Un programme pour mon mal de dos, une hernie')
  await page.getByRole('button', { name: 'Demander' }).click()
  await expect(page.getByRole('alert')).toContainText('professionnel')
  await expect(page.getByRole('button', { name: 'Continuer vers le programme' })).toHaveCount(0)
})
test('without any AI, the box still ends with an answer', async ({ page }) => {
  await page.goto('/en/assistant/')
  await page.getByLabel('Use an AI (18 and older)').check()
  await page.getByLabel('What are you looking for?').fill('Exercises for the glutes with a resistance band')
  await page.getByRole('button', { name: 'Ask' }).click()
  await expect(page.getByText('No AI is available now')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByRole('heading', { name: 'Exercises that match' })).toBeVisible()
})
