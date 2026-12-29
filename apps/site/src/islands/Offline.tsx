import type { Language } from '@movepedia/data'
import { useEffect, useRef, useState } from 'preact/hooks'
import { offline } from '@/i18n/offline'
import { fill, ui } from '@/i18n/ui'
import { link } from '@/lib/base'
import { download, erase, here, outdated, packs, possible, type Pack } from '@/lib/offline'

type State = { at: 'look' } | { at: 'getting'; share: number } | { at: 'said'; text: string; bad?: boolean }
/** What the copy takes once it is unpacked, compared with what is downloaded. */
const GROWS = 1.7

export default function Offline({ language }: { language: Language }) {
  const t = offline[language]
  const [away, setAway] = useState(false)
  const [can, setCan] = useState(true)
  const [wanted, setWanted] = useState<Pack[] | null>(null)
  const [kept, setKept] = useState<string[]>([])
  const [state, setState] = useState<State>({ at: 'look' })
  const stop = useRef<AbortController | null>(null)
  useEffect(() => {
    const look = () => setAway(!navigator.onLine)
    look()
    setCan(possible())
    setKept(here())
    addEventListener('online', look)
    addEventListener('offline', look)
    packs().then((p) => setWanted([...p.common, ...p[language]]), () => {})
    return () => { removeEventListener('online', look); removeEventListener('offline', look); stop.current?.abort() }
  }, [])
  const missing = (wanted ?? []).filter((p) => !kept.includes(p.file))
  const old = outdated(missing, kept)
  const mega = (list: Pack[], times = 1) => Math.max(1, Math.round((list.reduce((n, p) => n + p.bytes, 0) * times) / 1e6)).toLocaleString(language)
  const get = async () => {
    stop.current = new AbortController()
    setState({ at: 'getting', share: 0 })
    try {
      void navigator.storage?.persist?.()
      await download(missing, (share) => setState({ at: 'getting', share }), stop.current.signal)
      setState({ at: 'look' })
    } catch (e) {
      const name = e instanceof Error ? e.name : ''
      setState(name === 'AbortError' ? { at: 'look' } : { at: 'said', text: name === 'QuotaExceededError' ? t.full : t.failed, bad: true })
    }
    setKept(here())
  }
  const elsewhere = typeof location !== 'undefined' && !location.pathname.endsWith('/offline/')
  return (
    <div class="service">
      {away && <p class="note" role="status"><strong>{t.now}</strong> {elsewhere && t.missing}</p>}
      {!can && <p class="error">{t.unsupported}</p>}
      <section aria-live="polite">
        {state.at === 'getting' ? (
          <>
            <p><strong>{fill(t.getting, { n: Math.round(state.share * 100) })}</strong></p>
            <progress max={1} value={state.share} aria-label={t.title} />
            <button type="button" class="button quiet" onClick={() => stop.current?.abort()}>{t.stop}</button>
          </>
        ) : (
          <>
            {state.at === 'said' && <p class={state.bad ? 'error' : ''}>{state.text}</p>}
            {wanted && !missing.length && <p><strong>{t.done}</strong></p>}
            {can && missing.length > 0 && (
              <>
                {old && <p>{t.old}</p>}
                <button type="button" class="button" onClick={() => void get()}>{fill(old ? t.update : kept.length ? t.rest : t.get, { n: mega(missing) })}</button>
                <p class="soft read">{fill(t.getText, { n: mega(wanted!, GROWS) })}</p>
              </>
            )}
            {kept.length > 0 && <button type="button" class="button quiet" onClick={() => void erase().then(() => { setKept([]); setState({ at: 'said', text: t.removed }) })}>{t.remove}</button>}
          </>
        )}
      </section>
      <section>
        <p class="read">{t.keep}</p>
        <p class="read">{t.install} <a href={link(language, '/log/')}>{ui[language].nav.log}</a></p>
        <p><a href={link(language, '/exercises/')}>{t.exercises}</a></p>
      </section>
    </div>
  )
}
