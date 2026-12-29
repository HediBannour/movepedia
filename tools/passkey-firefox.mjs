/**
 * An account opened, left and opened again with a passkey, in the real Firefox.
 * Playwright cannot give a passkey to Firefox; geckodriver can (a virtual authenticator: Firefox makes the key itself, there is no fingerprint reader).
 *
 *   node tools/passkey-firefox.mjs http://localhost:4392
 *
 * Needs Firefox and geckodriver on the computer. It uses an empty profile of its own, never yours.
 */
import { spawn } from 'node:child_process'
import { setTimeout as wait } from 'node:timers/promises'

const site = (process.argv[2] ?? 'http://localhost:4392').replace(/\/$/, '')
const PORT = 4447
const driver = spawn('geckodriver', ['--port', String(PORT)], { stdio: 'ignore' })
const call = async (method, path, body) => {
  const answer = await fetch(`http://127.0.0.1:${PORT}${path}`, { method, headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body) })
  const { value } = await answer.json()
  if (!answer.ok) throw new Error(`${path}: ${value.error}: ${value.message}`)
  return value
}
let session
const done = []
const step = (line) => { done.push(line); console.log(`ok  ${line}`) }
try {
  for (let i = 0; ; i++) { try { if ((await call('GET', '/status')).ready) break } catch (e) { if (i > 50) throw e } await wait(200) }
  const { sessionId, capabilities } = await call('POST', '/session', { capabilities: { alwaysMatch: { browserName: 'firefox', 'moz:firefoxOptions': { args: ['-headless'], prefs: { 'security.webauth.webauthn_enable_softtoken': true, 'security.webauth.webauthn_enable_usbtoken': false } } } } })
  session = `/session/${sessionId}`
  console.log(`Firefox ${capabilities.browserVersion} on ${capabilities.platformName}`)

  const authenticator = await call('POST', `${session}/webauthn/authenticator`, { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserConsenting: true, isUserVerified: true })
  const keys = () => call('GET', `${session}/webauthn/authenticator/${authenticator}/credentials`)
  const run = (script, ...args) => call('POST', `${session}/execute/sync`, { script, args })
  /** Clicks what a person would read: a button or a label with these words. */
  const press = async (words) => {
    for (let i = 0; i < 100; i++) {
      const found = await run('const [w] = arguments; const e = [...document.querySelectorAll("button,label,a")].find((x) => x.textContent.trim() === w && !x.disabled && x.checkVisibility()); if (e) { e.scrollIntoView({ block: "center" }); return e } return null', words)
      if (found) return call('POST', `${session}/element/${Object.values(found)[0]}/click`, {})
      await wait(100)
    }
    throw new Error(`no « ${words} » on the page: ${(await run('return document.querySelector("main").innerText')).slice(0, 600)}`)
  }
  const sees = async (words) => {
    for (let i = 0; i < 100; i++) {
      if ((await run('return document.querySelector("main").innerText')).includes(words)) return
      await wait(100)
    }
    throw new Error(`« ${words} » never came: ${(await run('return document.querySelector("main").innerText')).slice(0, 600)}`)
  }
  await call('POST', `${session}/url`, { url: `${site}/en/account/` })
  await press('I am 15 or older')
  await press('Create an account')
  await sees('Keep this recovery code')
  const made = await keys()
  if (made.length !== 1) throw new Error(`${made.length} passkeys were made`)
  step('an account is created with a passkey')
  await press('I have kept it')
  await press('Account')
  await sees('Up to date')
  step('the account is open and up to date')
  await press('Sign out and erase my data from this device')
  await sees('You are signed out.')
  step('the session is closed')
  await press('Sign in')
  await sees('Up to date')
  step('the passkey opens the account again')
  await press('Delete the account')
  await press('Yes, delete the account')
  await sees('The account is deleted.')
  step('the account is deleted')
} catch (error) {
  console.error(`FAILED after ${done.length} steps: ${error.message}`)
  process.exitCode = 1
} finally {
  if (session) await call('DELETE', session).catch(() => {})
  driver.kill()
}
