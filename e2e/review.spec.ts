/** A page goes to a reader, comes back signed, and appears: from one end to the other, on a copy, with somebody who does not exist. */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { check, load, visible } from '../packages/data/src/files'
import { reviewIn } from '../packages/data/src/schema'
import { expect, listen, test } from './help'

const root = path.resolve('.')
let copy: string
test.beforeAll(() => {
  copy = fs.mkdtempSync(path.join(os.tmpdir(), 'movepedia-review-'))
  fs.mkdirSync(path.join(copy, 'data'))
  for (const f of fs.readdirSync(path.join(root, 'data'))) if (f !== 'exercises') fs.symlinkSync(path.join(root, 'data', f), path.join(copy, 'data', f))
  fs.cpSync(path.join(root, 'data/exercises'), path.join(copy, 'data/exercises'), { recursive: true })
})
test.afterAll(() => fs.rmSync(copy, { recursive: true, force: true }))
const review = (...args: string[]) => execFileSync('npx', ['tsx', 'tools/review.ts', ...args], { cwd: root, encoding: 'utf8', env: { ...process.env, MOVEPEDIA: copy, NODE_NO_WARNINGS: '1' } })

test('a professional opens the file, answers, and the page they approve comes out of hiding', async ({ browser }) => {
  test.setTimeout(300_000)
  const slug = 'wheelchair-propulsion'
  const page_ = () => load(copy).exercises.find((e) => e.slug === slug)!
  expect(visible(page_())).toBe(false)

  for (const language of ['fr', 'en'] as const) {
    const file = path.join(copy, `${language}.html`)
    review('pack', slug, 'wheelchair-push-up', '--lang', language, '--flat', '--to', file)
    // Without a network: the file must be enough.
    const context = await browser.newContext({ offline: true })
    const page = await context.newPage()
    const troubles = listen(page)
    await page.goto(`file://${file}`)
    const [one, other] = [page.locator('article').nth(0), page.locator('article').nth(1)]
    const words = { fr: { right: 'C’est juste', wrong: 'À corriger', approve: 'J’approuve cette fiche telle qu’elle est', later: 'Je l’approuverai après correction', what: 'Que faut-il changer ?', name: /Votre nom/, pro: 'Professionnel de santé ou du sport', job: 'Votre profession et votre pays', agree: /J’ai lu moi-même/, save: 'Enregistrer ma relecture' }, en: { right: 'This is right', wrong: 'To correct', approve: 'I approve this page as it is', later: 'I will approve it once corrected', what: 'What should change?', name: /Your name/, pro: 'A health or sports professional', job: 'Your profession and country', agree: /I have read the pages/, save: 'Save my review' } }[language]
    await expect(one.getByLabel(words.approve)).toBeDisabled()
    for (const box of await one.getByLabel(words.right).all()) await box.check()
    await one.getByLabel(words.approve).check()
    // One doubt takes the approval away.
    await one.getByLabel(words.wrong).first().check()
    await expect(one.getByLabel(words.approve)).toBeDisabled()
    await one.getByLabel(words.right).first().check()
    await one.getByLabel(words.approve).check()
    await other.getByLabel(words.wrong).first().check()
    await other.getByRole('textbox', { name: words.what }).fill('Les freins d’abord.')
    await other.getByLabel(words.later).check()
    // Nothing is lost when the window closes.
    await page.reload()
    await expect(one.getByLabel(words.approve)).toBeChecked()
    await page.getByRole('button', { name: words.save }).click()
    await expect(page.getByRole('status')).toHaveClass('note')
    await page.getByLabel(words.name).fill('Personne Inventée')
    await page.getByLabel(words.pro).check()
    await page.getByLabel(words.job).fill('Kinésithérapeute, nulle part')
    await page.getByLabel(words.agree).check()
    const coming = page.waitForEvent('download')
    await page.getByRole('button', { name: words.save }).click()
    const answers = path.join(copy, `${language}.json`)
    await (await coming).saveAs(answers)
    expect(troubles).toEqual([])
    await context.close()

    expect(review('read', answers)).toContain('1 of 2 can be signed. Nothing was changed')
    expect(() => review('read', answers, '--write')).toThrow()
    expect(review('read', answers, '--write', '--agreement', 'a letter that does not exist')).toContain('Les freins d’abord.')
    // Approved in French only: still hidden, because English readers would see it too.
    expect(visible(page_())).toBe(language === 'en')
  }
  const library = load(copy)
  expect(check(library)).toEqual([])
  expect(reviewIn(page_().reviews, 'fr')).toMatchObject({ status: 'professional', by: 'Personne Inventée' })
  expect(library.exercises.find((e) => e.slug === 'wheelchair-push-up')!.reviews).toEqual([])

  // One word changes: the signature no longer holds, and the same answers cannot sign it again.
  const file = path.join(copy, 'data/exercises', `${slug}.yaml`)
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(page_().steps.fr[0]!, 'Autre chose.'))
  expect(check(load(copy)).join()).toContain('changed since Personne Inventée read it')
  expect(review('read', path.join(copy, 'fr.json'))).toContain('it must be read again')
})

test('answers that were written by hand or by a program are refused', () => {
  const answers = { format: 'movepedia-review', version: 1, language: 'fr', on: '2026-12-25', reader: { name: 'Claude', status: 'peer', agreed: true }, pages: [{ slug: 'push-up', of: '000000000000', verdict: 'approve', unknown: [], notes: [] }] }
  const file = path.join(copy, 'false.json')
  fs.writeFileSync(file, JSON.stringify(answers))
  expect(() => review('read', file)).toThrow(/never a program/)
  fs.writeFileSync(file, JSON.stringify({ ...answers, reader: { ...answers.reader, name: 'Somebody' } }))
  expect(review('read', file)).toContain('0 of 1 can be signed')
})
