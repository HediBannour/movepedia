import type { Measure as Result } from '@movepedia/coach/documents'
import type { Language } from '@movepedia/data'
import { useEffect, useState } from 'preact/hooks'
import { Line } from '@/components/Chart'
import { Ready } from '@/components/Ready'
import { tests } from '@/i18n/guides'
import { fill, ui } from '@/i18n/ui'
import { beep, hush, wake } from '@/lib/beep'
import { useClock } from '@/lib/clock'
import { list, put, remove, watch, type Doc } from '@/lib/store'
import { dateText, localTime, number } from '@/lib/units'

interface Props { language: Language; test: string; unit: 'seconds' | 'reps' | 'cm'; sides: boolean; most: number; least: number; title: string }
type Side = 'left' | 'right' | 'value'
const READY = 5
const LENGTH = 30

/** The clock of a test, its results on this device, and what a change means. */
export default function Measure({ language, test, unit, sides, most, least, title }: Props) {
  const t = tests[language]
  const all: Side[] = sides ? ['left', 'right'] : ['value']
  const [typed, setTyped] = useState<Record<Side, string>>({ left: '', right: '', value: '' })
  const [day, setDay] = useState('')
  const [results, setResults] = useState<Doc<Result>[]>([])
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null)
  const [side, setSide] = useState<Side>(all[0])
  const clock = useClock()
  const read = () => list<Result>('measure').then((d) => setResults(d.filter((x) => x.data.test === test).sort((a, b) => a.data.at.localeCompare(b.data.at) || a.changed - b.changed)), () => setMessage({ text: ui[language].common.error, bad: true }))
  useEffect(() => {
    setDay(localTime(Date.now()).slice(0, 10))
    void read()
    const off = watch(() => void read())
    return () => { off(); hush() }
  }, [])

  const label = (s: Side) => (s === 'value' ? t.result : t[s])
  const save = async (e: Event) => {
    e.preventDefault()
    const given = all.filter((s) => typed[s].trim())
    const values = Object.fromEntries(given.map((s) => [s, Number(typed[s].replace(',', '.'))]))
    if (!given.length || !day || Object.values(values).some((v) => !Number.isFinite(v) || v < 0 || v > most)) return setMessage({ text: fill(t.bad, { n: most }), bad: true })
    try {
      await put('measure', { test, at: day, ...values })
      setTyped({ left: '', right: '', value: '' })
      setMessage({ text: t.saved })
    } catch { setMessage({ text: ui[language].common.error, bad: true }) }
  }

  // The chair test: five seconds to sit down, then thirty.
  const spent = clock.time / 1000
  const over = unit === 'reps' && spent >= READY + LENGTH
  useEffect(() => { if (over && clock.going) clock.hold() }, [over])
  const chair = () => {
    wake()
    hush()
    clock.restart()
    beep(READY, true, 0.4)
    beep(READY + LENGTH, true, 0.8)
  }

  const points = results.filter((r) => r.data[side] !== undefined).map((r) => ({ at: r.data.at, value: r.data[side]! }))
  const [first, last] = [points[0], points.at(-1)]
  const step = first && last ? Math.round((last.value - first.value) * 10) / 10 : 0
  const say = (n: number) => number(n, language)
  return (
    <Ready class="measure no-print">
      {unit === 'seconds' && (
        <div class="clock">
          <output aria-live="off">{say(Math.floor(spent * 10) / 10)}</output>
          <button type="button" class="button" onClick={() => (clock.going ? clock.hold() : clock.restart())}>{clock.going ? t.stop : t.go}</button>
          {!clock.going && spent > 0 && <span class="row">{t.fill} {all.map((s) => <button type="button" class="button quiet" onClick={() => setTyped({ ...typed, [s]: say(Math.min(most, Math.floor(spent * 10) / 10)) })}>{label(s)}</button>)}</span>}
        </div>
      )}
      {unit === 'reps' && (
        <div class="clock">
          <output role="timer" aria-live="off">{over ? 0 : spent < READY ? LENGTH : Math.ceil(READY + LENGTH - spent)}</output>
          <button type="button" class="button" onClick={() => { if (clock.going) { hush(); clock.reset() } else chair() }}>{clock.going ? t.stop : t.chair}</button>
          <span aria-live="assertive">{over ? t.chairDone : clock.going ? (spent < READY ? fill(t.soon, { n: Math.ceil(READY - spent) }) : t.chairGo) : ''}</span>
        </div>
      )}
      <form class="fields" onSubmit={(e) => void save(e)}>
        {all.map((s) => <div class="field"><label for={`${test}-${s}`}>{label(s)} ({t.units[unit]})</label><input id={`${test}-${s}`} class="input" inputMode="decimal" autocomplete="off" value={typed[s]} onInput={(e) => setTyped({ ...typed, [s]: e.currentTarget.value })} /></div>)}
        <div class="field"><label for={`${test}-day`}>{t.day}</label><input id={`${test}-day`} class="input" type="date" required value={day} max={localTime(Date.now()).slice(0, 10)} onInput={(e) => setDay(e.currentTarget.value)} /></div>
        <button class="button">{t.save}</button>
      </form>
      <p role="status" class={message?.bad ? 'error' : ''}>{message?.text}</p>
      {results.length > 0 && (
        <section>
          <h4>{t.history}</h4>
          {sides && <div class="row" role="group" aria-label={t.side}>{all.map((s) => <button type="button" class="button quiet" aria-pressed={side === s} onClick={() => setSide(s)}>{label(s)}</button>)}</div>}
          {points.length > 0 && <Line title={`${title}, ${label(side).toLowerCase()}`} unit={t.units[unit]} column={t.date} table={t.table} times={points.map((p) => Date.parse(p.at))} format={say} marks={points.map((p) => ({ value: p.value, label: dateText(p.at, language, { day: 'numeric', month: 'short' }), long: dateText(p.at, language) }))} />}
          {points.length > 1 ? <p>{fill(t.since, { d: dateText(first.at, language, { day: 'numeric', month: 'long', year: 'numeric' }) })} <strong>{step === 0 ? t.same : fill(step > 0 ? t.more : t.less, { n: `${say(Math.abs(step))} ${t.units[unit]}` })}</strong>. {step !== 0 && (Math.abs(step) < least ? t.chance : t.real)}</p> : <p class="soft">{t.first}</p>}
          <button type="button" class="link" onClick={() => void remove(results.reduce((a, b) => (b.changed > a.changed ? b : a)).id)}>{t.remove}</button>
        </section>
      )}
    </Ready>
  )
}
