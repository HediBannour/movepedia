import type { Language } from '@movepedia/data'
import { browserSupportsWebAuthn, startAuthentication, startRegistration, type PublicKeyCredentialCreationOptionsJSON, type PublicKeyCredentialRequestOptionsJSON } from '@simplewebauthn/browser'
import { useEffect, useState } from 'preact/hooks'
import { Icon } from '@/components/Icon'
import { account } from '@/i18n/account'
import { errors, type ErrorCode } from '@/i18n/errors'
import { colon, fill } from '@/i18n/ui'
import { api, codeOf, Refused } from '@/lib/api'
import { link } from '@/lib/base'
import { download } from '@/lib/download'
import { land } from '@/lib/land'
import { clear } from '@/lib/store'
import { begin, end, follow, held, keepInStep, signed, strangers, sync, type State } from '@/lib/sync'
import { dateText, localTime } from '@/lib/units'

interface About { created: number; passkeys: { id: string; created: number }[]; docs: number; /** Which account this is: never enough to open it. */ tag: string }
interface Code { recovery: string; tag: string }
type Screen = { at: 'loading' } | { at: 'out'; message?: string } | { at: 'code'; code: string; again: boolean; add: boolean; created: boolean } | { at: 'whose'; about: About; count: number; add: boolean; sure?: boolean } | { at: 'in'; about: About; add: boolean }

/** The window of the device was closed, or this passkey is already known. */
const ceremony = <T,>(job: Promise<T>) => job.catch((e: unknown) => { throw new Refused(e instanceof Error && ['NotAllowedError', 'AbortError', 'InvalidStateError'].includes(e.name) ? 'cancelled' : 'passkey') })
const pretty = (code: string) => code.toUpperCase().match(/.{1,5}/g)!.join('-')

export default function Account({ language }: { language: Language }) {
  const t = account[language]
  const [screen, setScreen] = useState<Screen>({ at: 'loading' })
  const [age, setAge] = useState(false)
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [kept, setKept] = useState(false)
  const [copied, setCopied] = useState(false)
  const [sure, setSure] = useState(false)
  const [state, setState] = useState<State | null>(null)
  const [can, setCan] = useState(true)
  const say = (code: string) => errors[language][code as ErrorCode] ?? errors[language].server

  const show = async (add = false) => setScreen({ at: 'in', about: await api<About>('GET', '/account'), add })
  const start = async (tag: string) => { await begin(tag); keepInStep() }
  /** The page of an account that has just opened. When this device holds the log of somebody else, the question comes first and nothing is sent. */
  const arrive = async (add = false, created = false) => {
    if (signed()) { await show(add); return land() }
    const about = await api<About>('GET', '/account')
    const count = await strangers(about.tag, created)
    if (count) { setScreen({ at: 'whose', about, count, add }); return land() }
    await start(about.tag)
    await show(add)
    land()
  }
  /** The recovery code is on the screen: the documents go up meanwhile, unless they are somebody else's. */
  const reveal = ({ recovery, tag }: Code, why: 'created' | 'recovered' | 'renewed') => {
    const created = why === 'created'
    setKept(false)
    setCopied(false)
    setScreen({ at: 'code', code: recovery, again: !created, add: why === 'recovered', created })
    land()
    if (!signed()) void strangers(tag, created).then((count) => (count ? undefined : start(tag)))
  }
  useEffect(() => {
    setCan(browserSupportsWebAuthn())
    const stop = follow(setState)
    if (signed()) show().catch((e) => { if (e instanceof Refused && e.status === 401) void end(); setScreen({ at: 'out', message: say(codeOf(e)) }) })
    else setScreen({ at: 'out' })
    return stop
  }, [])
  const act = (job: () => Promise<void>) => async () => {
    setBusy(true)
    setError('')
    try {
      await job()
    } catch (e) {
      setError(say(codeOf(e)))
    }
    setBusy(false)
  }
  const create = act(async () => {
    const optionsJSON = await api<PublicKeyCredentialCreationOptionsJSON>('POST', '/account/create/options', { age15: age })
    reveal(await api<Code>('POST', '/account/create', await ceremony(startRegistration({ optionsJSON }))), 'created')
  })
  const enter = act(async () => {
    const optionsJSON = await api<PublicKeyCredentialRequestOptionsJSON>('POST', '/account/enter/options')
    await api('POST', '/account/enter', await ceremony(startAuthentication({ optionsJSON })))
    await arrive()
  })
  const recover = act(async () => {
    const next = await api<Code>('POST', '/account/recover', { code: typed })
    setTyped('')
    reveal(next, 'recovered')
  })
  const renew = act(async () => reveal(await api<Code>('POST', '/account/recovery'), 'renewed'))
  const add = act(async () => {
    const optionsJSON = await api<PublicKeyCredentialCreationOptionsJSON>('POST', '/account/passkeys/options')
    await api('POST', '/account/passkeys', await ceremony(startRegistration({ optionsJSON })))
    await show()
  })
  const leave = (erase: boolean, everywhere = false) => act(async () => {
    await sync()
    await api('POST', '/account/leave', { everywhere })
    await end()
    if (erase) await clear()
    setScreen({ at: 'out', message: t.left })
    land()
  })
  const remove = act(async () => {
    await api('DELETE', '/account')
    await end()
    setSure(false)
    setScreen({ at: 'out', message: t.deleted })
    land()
  })
  const save = act(async () => {
    const account = await api<object>('GET', '/account/export')
    download(new Blob([JSON.stringify({ ...account, documents: await held() }, null, 1)], { type: 'application/json' }), 'movepedia-account.json')
  })
  const day = (ms: number) => dateText(localTime(ms), language, { day: 'numeric', month: 'long', year: 'numeric' })
  const trouble = error && <p class="error" role="alert">{error}</p>

  if (screen.at === 'loading') return <p class="soft">…</p>
  if (screen.at === 'code')
    return (
      <section class="service">
        <h2 data-title>{t.recovery}</h2>
        {screen.again && <p>{t.newCode}</p>}
        <p class="code" data-code>{pretty(screen.code)}</p>
        <p class="read">{t.recoveryText}</p>
        <div class="row">
          <button type="button" class="button quiet" onClick={() => void navigator.clipboard.writeText(pretty(screen.code)).then(() => setCopied(true))}><span aria-live="polite">{copied ? t.copied : t.copy}</span></button>
          <button type="button" class="button quiet" onClick={() => download(new Blob([`Movepedia\n${t.codeLabel}${colon(language)}${pretty(screen.code)}\n`], { type: 'text/plain' }), 'movepedia-code.txt')}><Icon name="save" />{t.file}</button>
        </div>
        <label class="check"><input type="checkbox" checked={kept} onChange={(e) => setKept(e.currentTarget.checked)} />{t.written}</label>
        {trouble}
        <button type="button" class="button" disabled={!kept || busy} onClick={act(() => arrive(screen.add, screen.created))}>{t.title}</button>
      </section>
    )
  if (screen.at === 'whose') {
    const { about, count, add: adding } = screen
    const open = (erase: boolean) => act(async () => { if (erase) await clear(); await start(about.tag); await show(adding); land() })
    return (
      <section class="service">
        <h2 data-title>{t.whose}</h2>
        <p class="read">{fill(count === 1 ? t.whoseText.one : t.whoseText.other, { n: count })}</p>
        {trouble}
        {screen.sure
          ? <><p class="note" role="alert">{t.whoseLost}</p><div class="row"><button type="button" class="button" disabled={busy} onClick={open(true)}>{t.whoseErase}</button><button type="button" class="button quiet" disabled={busy} onClick={() => setScreen({ ...screen, sure: false })}>{t.cancel}</button></div></>
          : <div class="row">
              <button type="button" class="button quiet" disabled={busy} onClick={open(false)}>{t.whoseMine}</button>
              <button type="button" class="button quiet" disabled={busy} onClick={() => setScreen({ ...screen, sure: true })}><Icon name="trash" />{t.whoseErase}</button>
              <button type="button" class="button quiet" disabled={busy} onClick={act(async () => { await api('POST', '/account/leave'); setScreen({ at: 'out', message: t.left }); land() })}>{t.leave}</button>
            </div>}
      </section>
    )
  }
  if (screen.at === 'out')
    return (
      <div class="service">
        {screen.message && <p class="note" role="status">{screen.message}</p>}
        <p class="read">{t.how}</p>
        {!can && <p class="error">{say('unsupported')}</p>}
        <section>
          <label class="check"><input type="checkbox" checked={age} onChange={(e) => setAge(e.currentTarget.checked)} />{t.age}</label>
          <button type="button" class="button" disabled={!age || busy || !can} onClick={create}>{t.create}</button>
        </section>
        {trouble}
        <section><h2>{t.have}</h2><button type="button" class="button quiet" disabled={busy || !can} onClick={enter}>{t.enter}</button></section>
        <details>
          <summary>{t.lost}</summary>
          <form class="inline" onSubmit={(e) => { e.preventDefault(); void recover() }}>
            <div class="field"><label for="recovery">{t.codeLabel}</label><input id="recovery" class="input" autocomplete="off" spellcheck={false} maxLength={60} required value={typed} onInput={(e) => setTyped(e.currentTarget.value)} aria-describedby="recovery-help" /><p id="recovery-help" class="soft small">{t.lostText}</p></div>
            <button class="button quiet" disabled={busy}>{t.recover}</button>
          </form>
        </details>
        <p><a href={link(language, '/privacy/')}>{t.privacy}</a></p>
      </div>
    )
  const { about } = screen
  return (
    <div class="service">
      {screen.add && <p class="note">{t.addNow}</p>}
      {trouble}
      <section>
        <h2>{t.sync}</h2>
        <p aria-live="polite">{state?.busy ? t.syncing : state?.error ? <span class="error">{say(state.error)}</span> : state?.at ? fill(t.upToDate, { d: new Date(state.at).toLocaleString(language, { dateStyle: 'long', timeStyle: 'short' }) }) : t.never}. {fill(about.docs === 1 ? t.docs.one : t.docs.other, { n: about.docs })}.</p>
        {!!state?.refused && <p class="note">{fill(t.refused, { n: state.refused })}</p>}
        <p class="soft read">{t.kept} {t.stays}</p>
        <button type="button" class="button quiet" disabled={busy || state?.busy} onClick={act(async () => { await sync(); await show() })}>{t.now}</button>
      </section>
      <section>
        <h2>{t.keys}</h2>
        <p class="soft read">{t.keysText}</p>
        <ul class="ideas small">{about.passkeys.map((k) => <li><span>{fill(t.key, { d: day(k.created) })}</span>{about.passkeys.length > 1 && <button type="button" class="link" disabled={busy} onClick={act(async () => { await api('DELETE', `/account/passkeys/${encodeURIComponent(k.id)}`); await show() })}>{t.remove}</button>}</li>)}</ul>
        <button type="button" class="button quiet" disabled={busy || !can} onClick={add}><Icon name="plus" />{t.add}</button>
      </section>
      <section>
        <h2>{t.codeLabel}</h2>
        <p class="soft read">{t.codeText}</p>
        <button type="button" class="button quiet" disabled={busy} onClick={renew}>{t.codeNew}</button>
      </section>
      <section><h2>{t.data}</h2><button type="button" class="button quiet" disabled={busy} onClick={save}><Icon name="save" />{t.export}</button><p><a href={link(language, '/privacy/')}>{t.privacy}</a></p></section>
      <section>
        <h2>{t.leave}</h2>
        <div class="row">
          <button type="button" class="button quiet" disabled={busy} onClick={leave(false)}>{t.leaveKeep}</button>
          <button type="button" class="button quiet" disabled={busy} onClick={leave(true)}>{t.leaveClear}</button>
          <button type="button" class="button quiet" disabled={busy} onClick={leave(false, true)}>{t.leaveAll}</button>
        </div>
      </section>
      <section>
        <h2>{t.delete}</h2>
        <p class="read">{t.deleteText} {t.idle}</p>
        {sure ? <div class="row"><button type="button" class="button" disabled={busy} onClick={remove}>{t.deleteSure}</button><button type="button" class="button quiet" onClick={() => setSure(false)}>{t.cancel}</button></div> : <button type="button" class="button quiet" onClick={() => setSure(true)}><Icon name="trash" />{t.delete}</button>}
      </section>
    </div>
  )
}
