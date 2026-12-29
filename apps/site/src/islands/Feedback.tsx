import type { Language } from '@movepedia/data'
import { useEffect, useState } from 'preact/hooks'
import { Ready } from '@/components/Ready'
import { errors, type ErrorCode } from '@/i18n/errors'
import { feedback } from '@/i18n/feedback'
import { colon, fill } from '@/i18n/ui'
import { api, codeOf } from '@/lib/api'
import { catalogue, type Catalogue } from '@/lib/client'
import { link } from '@/lib/base'
import { land } from '@/lib/land'
import { project } from '@/lib/project'
import { meta, setMeta } from '@/lib/store'
import { dateText } from '@/lib/units'

const KINDS = ['danger', 'error', 'missing', 'idea', 'other'] as const
type Kind = (typeof KINDS)[number]
interface Answer { kind: Kind | 'page'; about: string; status: 'new' | 'open' | 'done' | 'refused'; reply: string; created: number }
const MOST = 2000

export default function Feedback({ language, names }: { language: Language; names: Record<string, string> }) {
  const t = feedback[language]
  const say = (code: string) => errors[language][code as ErrorCode] ?? errors[language].server
  const [kind, setKind] = useState<Kind>('error')
  const [about, setAbout] = useState('')
  const [text, setText] = useState('')
  const [trap, setTrap] = useState('')
  const [state, setState] = useState<'write' | 'sending' | { id: string }>('write')
  const [error, setError] = useState('')
  const [mine, setMine] = useState<string[]>([])
  const [code, setCode] = useState('')
  const [answers, setAnswers] = useState<Record<string, Answer | string>>({})
  const [all, setAll] = useState<Catalogue | null>(null)
  const named = (page: string) => names[page] ?? all?.bySlug.get(page)?.name ?? page
  // The names of the exercises are only needed when a message is about one.
  const exercise = !!about || Object.values(answers).some((a) => typeof a === 'object' && a.about)
  useEffect(() => { if (exercise) catalogue(language).then(setAll, () => {}) }, [exercise])

  const look = (id: string) => api<Answer>('GET', `/feedback/${encodeURIComponent(id)}`).then((a) => setAnswers((x) => ({ ...x, [id]: a })), (e) => setAnswers((x) => ({ ...x, [id]: codeOf(e) })))
  useEffect(() => {
    const q = new URLSearchParams(location.search)
    const page = (q.get('about') ?? '').toLowerCase()
    if (/^[a-z0-9/-]{1,120}$/.test(page)) setAbout(page)
    const missing = q.get('missing')
    if (missing !== null) {
      setKind('missing')
      setText(missing.slice(0, 200))
    }
    if (q.get('kind') === 'danger') setKind('danger')
    void meta<string[]>('sent').then((ids) => { setMine(ids ?? []); ids?.slice(0, 5).forEach((id) => void look(id)) }, () => {})
  }, [])

  const send = async (e: Event) => {
    e.preventDefault()
    setError('')
    setState('sending')
    try {
      const { id } = await api<{ id: string }>('POST', '/feedback', { kind, about: kind === 'missing' || kind === 'idea' ? '' : about, text, language, website: trap })
      const ids = [id, ...mine].slice(0, 20)
      setMine(ids)
      void setMeta('sent', ids).catch(() => {})
      setState({ id })
      setText('')
      land()
      void look(id)
      sessionStorage.removeItem('movepedia:alerts')
    } catch (x) {
      setError(say(codeOf(x)))
      setState('write')
    }
  }
  const answer = (id: string) => {
    const a = answers[id]
    if (!a) return null
    if (typeof a === 'string') return <p class="error">{say(a)}</p>
    return (
      <div>
        <p><strong>{t.status[a.status]}</strong> {t.kinds[a.kind]}{a.about && `, ${named(a.about)}`}. {fill(t.on, { d: dateText(new Date(a.created).toISOString(), language) })}</p>
        <p class={a.reply ? '' : 'soft'}>{a.reply ? `${t.reply}${colon(language)}${a.reply}` : t.noReply}</p>
      </div>
    )
  }
  return (
    <Ready class="service">
      {typeof state === 'object' ? (
        <section role="status">
          <h2 data-title>{t.sent}</h2>
          <p class="code">{fill(t.code, { x: state.id })}</p>
          <p class="read">{t.codeText}</p>
          <button type="button" class="button quiet" onClick={() => { setState('write'); land() }}>{t.another}</button>
        </section>
      ) : (
        <form onSubmit={(e) => void send(e)}>
          <fieldset class="kinds"><legend>{t.what}</legend>{KINDS.map((k) => <label class="check"><input type="radio" name="kind" checked={kind === k} onChange={() => setKind(k)} />{t.kinds[k]}</label>)}</fieldset>
          {kind === 'danger' && <div class="note read"><p>{t.dangerText}</p><p><strong>{t.emergency}</strong></p></div>}
          {kind === 'missing' && <p class="read"><a href={link(language, '/propose/')}>{t.write}</a></p>}
          {about && kind !== 'missing' && kind !== 'idea' && <p>{t.page}{colon(language)}<strong>{named(about)}</strong></p>}
          <div class="field"><label for="text">{t.text}</label><textarea id="text" class="input" rows={6} required minLength={3} maxLength={MOST} value={text} aria-describedby="help" onInput={(e) => setText(e.currentTarget.value)} /><p id="help" class="soft small">{t.textHelp}{text.length > MOST - 300 && ` ${fill(t.left, { n: MOST - text.length })}`}</p></div>
          <div class="trap" aria-hidden="true"><label for="website">{t.website}</label><input id="website" name="website" tabIndex={-1} autocomplete="off" value={trap} onInput={(e) => setTrap(e.currentTarget.value)} /></div>
          {error && <p class="error" role="alert">{error}</p>}
          {/* A danger must find another door when this one is closed. */}
          {error && project.repository && <p><a href={`${project.repository}/issues/new?template=correction.yml`}>{t.elsewhere}</a></p>}
          <button class="button" disabled={state === 'sending'}>{state === 'sending' ? t.sending : t.send}</button>
        </form>
      )}
      <section>
        <h2>{t.follow}</h2>
        <form class="inline" onSubmit={(e) => { e.preventDefault(); const id = code.trim().toLowerCase(); if (id) { if (!mine.includes(id)) setMine([id, ...mine]); void look(id) } }}>
          <div class="field"><label for="code">{t.codeLabel}</label><input id="code" class="input" autocomplete="off" spellcheck={false} maxLength={40} value={code} onInput={(e) => setCode(e.currentTarget.value)} /></div>
          <button class="button quiet">{t.look}</button>
        </form>
        {mine.length > 0 && <ul class="sent" aria-live="polite">{mine.map((id) => <li><p class="soft">{t.codeLabel}{colon(language)}{id} {!answers[id] && <button type="button" class="link" onClick={() => void look(id)}>{t.look}</button>}</p>{answer(id)}</li>)}</ul>}
      </section>
    </Ready>
  )
}
