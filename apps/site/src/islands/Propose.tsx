import type { Language } from '@movepedia/data'
import type { Proposal } from '@movepedia/data/proposal'
import { useEffect, useMemo, useState } from 'preact/hooks'
import { Ready } from '@/components/Ready'
import { errors, type ErrorCode } from '@/i18n/errors'
import { feedback } from '@/i18n/feedback'
import { propose } from '@/i18n/propose'
import { fill } from '@/i18n/ui'
import { api, codeOf } from '@/lib/api'
import { link } from '@/lib/base'
import { catalogue, type Catalogue } from '@/lib/client'
import { land } from '@/lib/land'
import { meta, setMeta } from '@/lib/store'

/** What is being written: some answers are still empty. */
interface Form extends Omit<Proposal, 'language' | 'own' | 'aliases' | 'level' | 'measure'> { aliases: string; level: Proposal['level'] | ''; measure: Proposal['measure']; own: boolean }
const EMPTY: Form = { name: '', aliases: '', position: '', level: '', measure: 'reps', one_sided: false, goals: [], equipment: [], main: [], helping: [], steps: ['', '', ''], mistakes: '', own: false }
const KEPT = 'movepedia:proposal'

interface PickProps { id: string; label: string; names: Record<string, string>; chosen: string[]; most: number; add: string; remove: string; change: (ids: string[]) => void }
/** A list from which several things are chosen one by one. */
function Pick({ id, label, names, chosen, most, add, remove, change }: PickProps) {
  return (
    <div class="field">
      <label for={id}>{label}</label>
      <select id={id} class="input" value="" disabled={chosen.length >= most} onChange={(e) => { const x = e.currentTarget.value; e.currentTarget.value = ''; if (x) change([...chosen, x]) }}>
        <option value="">{add}</option>
        {Object.entries(names).filter(([x]) => !chosen.includes(x)).sort((a, b) => a[1].localeCompare(b[1])).map(([x, n]) => <option value={x}>{n}</option>)}
      </select>
      {chosen.length > 0 && <ul class="picked">{chosen.map((x) => <li key={x}><button type="button" class="button quiet" aria-label={fill(remove, { x: names[x] ?? x })} onClick={() => change(chosen.filter((y) => y !== x))}>{names[x] ?? x}<span aria-hidden="true">×</span></button></li>)}</ul>}
    </div>
  )
}

export default function Propose({ language }: { language: Language }) {
  const t = propose[language]
  const [form, setForm] = useState(EMPTY)
  const [all, setAll] = useState<Catalogue | null>(null)
  const [trap, setTrap] = useState('')
  const [state, setState] = useState<'write' | 'sending' | { id: string }>('write')
  const [error, setError] = useState('')
  useEffect(() => {
    catalogue(language).then(setAll, () => setError(errors[language].offline))
    try {
      const kept = JSON.parse(sessionStorage.getItem(KEPT) ?? 'null') as Partial<Form> | null
      if (kept) setForm({ ...EMPTY, ...kept })
    } catch { /* A tab without storage starts empty. */ }
  }, [])
  const change = (part: Partial<Form>) => {
    const next = { ...form, ...part }
    setForm(next)
    try { sessionStorage.setItem(KEPT, JSON.stringify(next)) } catch { /* Not kept, still sent. */ }
  }
  const alike = useMemo(() => (all && form.name.trim().length > 2 ? all.search.find(form.name).slice(0, 3).flatMap((slug) => all.bySlug.get(slug) ?? []) : []), [all, form.name])

  const names = all?.names
  const steps = form.steps.map((s) => s.trim()).filter(Boolean)
  const missing = [
    form.name.trim().length < 3 && t.name, !form.position && t.position, !form.level && t.level, !form.goals.length && t.goals, !form.equipment.length && t.equipment, !form.main.length && t.main,
    steps.filter((s) => s.length >= 5).length < Math.max(3, steps.length) && t.steps,
  ].filter((x) => typeof x === 'string')
  const send = async (e: Event) => {
    e.preventDefault()
    if (missing.length) return setError(fill(t.missing, { x: missing.join(', ').toLowerCase() }))
    setError('')
    setState('sending')
    try {
      const aliases = form.aliases.split(',').map((x) => x.trim()).filter((x) => x.length > 1).slice(0, 5)
      const { id } = await api<{ id: string }>('POST', '/proposals', { ...form, aliases, steps, language, website: trap })
      void meta<string[]>('sent').then((ids) => setMeta('sent', [id, ...(ids ?? [])].slice(0, 20))).catch(() => {})
      try { sessionStorage.removeItem(KEPT) } catch { /* Nothing was kept. */ }
      setForm(EMPTY)
      setState({ id })
      land()
    } catch (x) {
      setError(errors[language][codeOf(x) as ErrorCode] ?? errors[language].server)
      setState('write')
    }
  }
  if (typeof state === 'object')
    return (
      <div class="service">
        <section role="status">
          <h2 data-title>{t.sent}</h2>
          <p class="code">{fill(feedback[language].code, { x: state.id })}</p>
          <p class="read">{t.codeText}</p>
          <div class="actions"><a class="button" href={link(language, '/feedback/')}>{t.follow}</a><button type="button" class="button quiet" onClick={() => { setState('write'); land() }}>{t.another}</button></div>
        </section>
      </div>
    )
  const pick = (id: 'goals' | 'equipment' | 'main' | 'helping', list: Record<string, string>, most: number) => (
    <Pick id={id} label={t[id]} names={list} chosen={form[id]} most={most} add={t.add} remove={t.remove}
      // "No equipment" and a dumbbell exclude each other: the last choice wins.
      change={(ids) => change({ [id]: id === 'equipment' && ids.length > 1 && ids.includes('none') ? (ids.at(-1) === 'none' ? ['none'] : ids.filter((x) => x !== 'none')) : ids })} />
  )
  const without = (list: Record<string, string>, out: string[]) => Object.fromEntries(Object.entries(list).filter(([id]) => !out.includes(id)))
  return (
    <Ready class="service">
      <form onSubmit={(e) => void send(e)}>
        <div class="field"><label for="name">{t.name}</label><input id="name" class="input" required minLength={3} maxLength={80} autocomplete="off" value={form.name} onInput={(e) => change({ name: e.currentTarget.value })} /></div>
        <div aria-live="polite">{alike.length > 0 && <p class="note">{t.known} {alike.map((x, i) => <>{i > 0 && ', '}<a href={link(language, `/exercises/${x.slug}/`)}>{x.name}</a></>)}</p>}</div>
        <div class="field"><label for="aliases">{t.aliases}</label><input id="aliases" class="input" maxLength={300} autocomplete="off" aria-describedby="aliases-help" value={form.aliases} onInput={(e) => change({ aliases: e.currentTarget.value })} /><p id="aliases-help" class="soft small">{t.aliasesHelp}</p></div>
        <div class="trio">
          <div class="field"><label for="position">{t.position}</label><select id="position" class="input" required value={form.position} onChange={(e) => change({ position: e.currentTarget.value })}><option value="">{t.choose}</option>{names && Object.entries(names.positions).map(([id, n]) => <option value={id}>{n}</option>)}</select></div>
          <div class="field"><label for="level">{t.level}</label><select id="level" class="input" required value={form.level} onChange={(e) => change({ level: e.currentTarget.value as Form['level'] })}><option value="">{t.choose}</option>{names && Object.entries(names.levels).map(([id, n]) => <option value={id}>{n}</option>)}</select></div>
          <div class="field"><label for="measure">{t.measure}</label><select id="measure" class="input" value={form.measure} onChange={(e) => change({ measure: e.currentTarget.value as Form['measure'] })}>{Object.entries(t.measures).map(([id, n]) => <option value={id}>{n}</option>)}</select></div>
        </div>
        <label class="check"><input type="checkbox" checked={form.one_sided} onChange={(e) => change({ one_sided: e.currentTarget.checked })} />{t.oneSided}</label>
        {names && <div class="pairs">{pick('goals', names.goals, 4)}{pick('equipment', names.equipment, 6)}{pick('main', without(names.muscles, form.helping), 4)}{pick('helping', without(names.muscles, form.main), 6)}</div>}
        <fieldset class="steps">
          <legend>{t.steps}</legend>
          <p class="soft small">{t.stepsHelp}</p>
          {form.steps.map((s, i) => <div class="field" key={i}><label for={`step-${i}`}>{fill(t.step, { n: i + 1 })}</label><textarea id={`step-${i}`} class="input" rows={2} required={i < 3} minLength={5} maxLength={240} value={s} onInput={(e) => { const x = e.currentTarget.value; change({ steps: form.steps.map((y, j) => (j === i ? x : y)) }) }} /></div>)}
          <div class="actions">
            {form.steps.length < 6 && <button type="button" class="button quiet" onClick={() => change({ steps: [...form.steps, ''] })}>{t.addStep}</button>}
            {form.steps.length > 3 && <button type="button" class="button quiet" onClick={() => change({ steps: form.steps.slice(0, -1) })}>{t.removeStep}</button>}
          </div>
        </fieldset>
        <div class="field"><label for="mistakes">{t.mistakes}</label><textarea id="mistakes" class="input" rows={3} maxLength={600} aria-describedby="mistakes-help" value={form.mistakes} onInput={(e) => change({ mistakes: e.currentTarget.value })} /><p id="mistakes-help" class="soft small">{t.mistakesHelp}</p></div>
        <div class="trap" aria-hidden="true"><label for="website">{t.website}</label><input id="website" name="website" tabIndex={-1} autocomplete="off" value={trap} onInput={(e) => setTrap(e.currentTarget.value)} /></div>
        <label class="check promise"><input type="checkbox" required checked={form.own} onChange={(e) => change({ own: e.currentTarget.checked })} /><span>{t.own}</span></label>
        {error && <p class="error" role="alert">{error}</p>}
        <div class="actions"><button class="button" disabled={state === 'sending' || !all}>{state === 'sending' ? t.sending : t.send}</button><button type="button" class="link" onClick={() => { change(EMPTY); setError('') }}>{t.clear}</button></div>
        <p class="soft small">{t.kept}</p>
      </form>
    </Ready>
  )
}
