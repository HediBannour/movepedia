import AxeBuilder from '@axe-core/playwright'
import { test as base, expect, type Browser, type BrowserContext, type Page } from '@playwright/test'
import { Passkey } from '../apps/api/test/device'

export { expect }
/** Every test arrives from its own address, so that the limits for one visitor do not mix. */
let next = Math.floor(Math.random() * 200) + 1
const address = () => `10.${process.pid % 250}.${Math.floor(Math.random() * 250)}.${(next = (next % 250) + 1)}`

/** A page that breaks, or that a policy stops, fails the test. */
export function listen(page: Page) {
  const troubles: string[] = []
  page.on('pageerror', (e) => troubles.push(`page: ${e.message}`))
  page.on('console', (m) => {
    if (m.type() !== 'error') return
    const at = troubles.push(`console: ${m.text()}`) - 1
    // Firefox gives an error as an object without its words.
    for (const x of m.args()) x.evaluate((e) => (e instanceof Error ? `${e.message} ${e.stack}` : null)).then((words) => { if (words) troubles[at] = `console: ${words}` }, () => {})
  })
  return troubles
}
export const test = base.extend<{ troubles: string[] }>({
  context: async ({ context }, use) => {
    await context.setExtraHTTPHeaders({ 'cf-connecting-ip': address() })
    await use(context)
  },
  troubles: async ({ page }, use) => use(listen(page)),
})

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']
/** What the accessibility rules that a program can check say about the page as it stands now. */
export async function rules(page: Page, what = '') {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze()
  return violations.map((v) => `${what} ${v.impact} ${v.id}: ${v.nodes.slice(0, 3).map((n) => `${n.target.join(' ')} ${n.any[0]?.message ?? ''}`).join(' | ')}`)
}

/** One more device of the same person, or of somebody else. */
export async function device(browser: Browser, options: Parameters<Browser['newContext']>[0] = {}): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ locale: 'fr-FR', serviceWorkers: 'block', ...options })
  return { context, page: await context.newPage() }
}
/**
 * A passkey without a fingerprint reader. Chromium makes it itself. Playwright has nothing like it for the two others, so the page
 * receives the software key of the server tests in the place of the browser's own: it proves our page and our server in that engine,
 * not the passkeys of Apple or Mozilla. For the real ones of Firefox: node tools/passkey-firefox.mjs.
 */
export async function passkeys(page: Page) {
  if (page.context().browser()?.browserType().name() === 'chromium') {
    const client = await page.context().newCDPSession(page)
    await client.send('WebAuthn.enable')
    await client.send('WebAuthn.addVirtualAuthenticator', { options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } })
    return
  }
  let key: Passkey | null = null
  const origin = () => new URL(page.url()).origin
  await page.exposeFunction('softwareCreate', (challenge: string) => (key = new Passkey(origin())).create({ challenge }))
  await page.exposeFunction('softwareEnter', (challenge: string) => key?.enter({ challenge }) ?? null)
  await page.addInitScript(() => {
    type Json = { id: string; response: Record<string, string> }
    const w = window as unknown as Record<'softwareCreate' | 'softwareEnter', (challenge: string) => Promise<Json | null>>
    const bytes = (text: string) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)).buffer
    const letters = (b: BufferSource) => btoa(String.fromCharCode(...new Uint8Array(b instanceof ArrayBuffer ? b : b.buffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
    const credential = (made: Json | null, names: string[]) => {
      if (!made) throw new DOMException('No passkey on this device', 'NotAllowedError')
      return { id: made.id, rawId: bytes(made.id), type: 'public-key', authenticatorAttachment: 'platform', getClientExtensionResults: () => ({}), response: { ...Object.fromEntries(names.map((n) => [n, bytes(made.response[n]!)])), getTransports: () => ['internal'] } }
    }
    Object.defineProperty(window, 'PublicKeyCredential', { configurable: true, value: class { static isUserVerifyingPlatformAuthenticatorAvailable = () => Promise.resolve(true) } })
    Object.defineProperty(navigator, 'credentials', { configurable: true, value: {
      create: async (o: CredentialCreationOptions) => credential(await w.softwareCreate(letters(o.publicKey!.challenge)), ['clientDataJSON', 'attestationObject']),
      get: async (o: CredentialRequestOptions) => credential(await w.softwareEnter(letters(o.publicKey!.challenge)), ['clientDataJSON', 'authenticatorData', 'signature']),
    } })
  })
}
