import { backup, Doc as Known, exportDue, incoming, restore, unseen, type Settings } from '@movepedia/coach/documents'
import { importLog, matcher, type Imported, type Workout } from '@movepedia/coach/log'
import type { Language } from '@movepedia/data'
import { useEffect, useState } from 'preact/hooks'
import { Icon } from '@/components/Icon'
import { log } from '@/i18n/log'
import { fill } from '@/i18n/ui'
import type { Catalogue } from '@/lib/client'
import { download } from '@/lib/download'
import type { InstallOffer } from '@/lib/look'
import { applySettings, settings } from '@/lib/settings'
import { every, meta, newId, setMeta, write, type Doc } from '@/lib/store'
import { dateText, localTime } from '@/lib/units'

interface Props { language: Language; all: Catalogue | null; workouts: Doc<Workout>[] }

/** Export, import, reminder and installation: what keeps a log alive without an account. */
export function Keep({ language, all, workouts }: Props) {
  const t = log[language]
  const [last, setLast] = useState<number | null>(null)
  const [message, setMessage] = useState<string[]>([])
  const [found, setFound] = useState<{ text: string; result: Imported } | null>(null)
  const [offer, setOffer] = useState<InstallOffer | null>(null)
  const first = workouts.length ? Math.min(...workouts.map((w) => w.changed)) : null
  useEffect(() => {
    void meta<number>('exported').then((x) => setLast(x ?? null), () => {})
    const seen = () => setOffer(window.movepediaInstall ?? null)
    seen()
    addEventListener('movepedia:install', seen)
    return () => removeEventListener('movepedia:install', seen)
  }, [])

  const save = async () => {
    const now = Date.now()
    const kept = (await every()).filter((d) => !d.deleted && d.kind !== 'settings').flatMap((d) => {
      const doc = Known.safeParse(d)
      return doc.success ? [doc.data] : []
    })
    const own = settings()
    if (Object.keys(own).length) kept.push({ id: 'settings', kind: 'settings', data: own, changed: now })
    download(new Blob([backup(kept, new Date(now))], { type: 'application/json' }), `movepedia-${localTime(now).slice(0, 10)}.json`)
    await setMeta('exported', now)
    setLast(now)
  }
  const match = () => matcher(all?.entries ?? [])
  const read = async (input: HTMLInputElement) => {
    const file = input.files?.[0]
    input.value = ''
    setMessage([])
    setFound(null)
    if (!file) return
    if (file.size > 30_000_000) return setMessage([t.big])
    const text = await file.text()
    if (/^\s*\{/.test(text)) {
      const back = restore(text)
      if (!back) return setMessage([t.bad])
      const own = back.docs.find((d) => d.kind === 'settings')
      if (own) applySettings(own.data as Settings)
      const docs = incoming(await every(), back.docs.filter((d) => d.kind !== 'settings'))
      await write(docs.map((d) => ({ ...d, dirty: true })))
      return setMessage([docs.length ? fill(t.restored, { n: docs.length }) : t.same, ...(back.refused ? [fill(t.refused, { n: back.refused })] : [])])
    }
    const result = importLog(text, match())
    if (!result?.workouts.length) return setMessage([t.bad])
    setFound({ text, result })
  }
  const fresh = found ? unseen(workouts.map((w) => w.data), found.result.workouts) : []
  const bring = async () => {
    const now = Date.now()
    await write(fresh.map((data) => ({ id: newId(), kind: 'session' as const, data, changed: now, dirty: true })))
    setMessage([fill(t.added, { n: fresh.length })])
    setFound(null)
  }
  return (
    <section class="keep">
      <h2>{t.keep}</h2>
      {exportDue(first, last, Date.now()) ? <p class="note" role="status">{t.due}</p> : <p class="read">{t.keepText}</p>}
      <p class="soft">{last ? fill(t.exported, { d: dateText(localTime(last), language) }) : t.never}</p>
      <div class="row">
        <button type="button" class="button" onClick={() => void save()}><Icon name="save" />{t.export}</button>
        <label class="button quiet filebutton">{t.import}<input type="file" accept=".json,.csv,application/json,text/csv" disabled={!all} onChange={(e) => void read(e.currentTarget)} /></label>
        {offer && <button type="button" class="button quiet" onClick={() => void offer.prompt().then(() => setOffer(null))}>{t.install}</button>}
      </div>
      <p class="soft small">{t.importText}</p>
      <div aria-live="polite">{message.map((m) => <p class="note">{m}</p>)}</div>
      {found && (
        <div class="plain found">
          <p><strong>{fill(t.found, { n: found.result.workouts.length, x: found.result.kind === 'hevy' ? 'Hevy' : 'Strong' })}</strong> {found.result.workouts.length > fresh.length && fill(t.already, { n: found.result.workouts.length - fresh.length })}</p>
          {found.result.unsure && (
            <fieldset class="row"><legend>{t.unit}</legend>
              {(['kg', 'lb'] as const).map((u) => <label class="check"><input type="radio" name="pounds" defaultChecked={u === 'kg'} onChange={() => { const result = importLog(found.text, match(), u); if (result) setFound({ ...found, result }) }} />{t[u]}</label>)}
            </fieldset>
          )}
          {found.result.problems.length > 0 && <p>{fill(t.problems, { n: found.result.problems.length, x: found.result.problems.slice(0, 20).map((p) => p.line).join(', ') })}</p>}
          {found.result.unknown.length > 0 && <details><summary>{t.unknown} {found.result.unknown.length}</summary><ul>{found.result.unknown.map((x) => <li>{x}</li>)}</ul></details>}
          <div class="row"><button type="button" class="button" disabled={!fresh.length} onClick={() => void bring()}>{fill(t.bring, { n: fresh.length })}</button><button type="button" class="button quiet" onClick={() => setFound(null)}>{t.cancel}</button></div>
        </div>
      )}
      <p class="soft small read">{t.installText}</p>
    </section>
  )
}
