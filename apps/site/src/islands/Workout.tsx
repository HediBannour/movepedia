import { type SetDone, type Workout as Log } from '@movepedia/coach/log'
import type { Item } from '@movepedia/coach/program'
import { clock } from '@movepedia/coach/timer'
import type { Language } from '@movepedia/data'
import type { Entry } from '@movepedia/data/catalogue'
import { useEffect, useRef, useState } from 'preact/hooks'
import { Field } from '@/components/Field'
import { Icon } from '@/components/Icon'
import { log } from '@/i18n/log'
import { colon, fill } from '@/i18n/ui'
import { beep, hush, wake } from '@/lib/beep'
import { link, type Catalogue } from '@/lib/client'
import { useAwake } from '@/lib/clock'
import { land } from '@/lib/land'
import { kept, localTime, plain, setsText, shown, typed, type Unit } from '@/lib/units'
import { Finder } from './Finder'

interface DraftSet extends SetDone { ticked: boolean }
interface DraftDone { slug: string | null; name: string; note?: string; plan?: string; rest: number; sets: DraftSet[] }
/** A session being written. It is kept after every change: a closed tab or an empty battery loses nothing. */
export interface Draft { id: string | null; /** Milliseconds. Null when an old session is edited. */ started: number | null; at: string; minutes?: number; name: string; note?: string; from?: string; done: DraftDone[] }

const LOADS = new Set(['dumbbell', 'kettlebell', 'barbell', 'ez_bar', 'trap_bar', 'plate', 'landmine', 'cable', 'machine', 'smith_machine', 'medicine_ball', 'backpack', 'sled', 'wrist_roller'])
/** Where a distance makes sense. */
const MACHINES = new Set(['treadmill', 'bike', 'elliptical', 'rower', 'ski_erg', 'pool', 'sled'])
const OUTSIDE = /(^|-)(run|running|ride|hiking|hill|carry|walk|walks)(-|$)/

const lastOf = (history: Log[], slug: string | null, name: string) => history.flatMap((w) => w.done.filter((d) => (slug ? d.slug === slug : d.name === name) && d.sets.length)).at(0)

export function draftDone(entry: Entry | null, name: string, history: Log[], item?: Item, plan?: string): DraftDone {
  const before = lastOf(history, entry?.slug ?? null, name)
  const work = before?.sets.filter((s) => s.kind === 'work') ?? []
  const count = item?.sets ?? (work.length || 1)
  const timed = item ? item.unit === 'seconds' : entry?.measure === 'time'
  const sets = Array.from({ length: count }, (_, i): DraftSet => {
    const like = work[Math.min(i, work.length - 1)]
    if (like) return { kind: 'work', weight: like.weight, reps: like.reps, seconds: like.seconds, meters: like.meters, ticked: false }
    return timed ? { kind: 'work', seconds: item?.from ?? 30, ticked: false } : { kind: 'work', reps: item?.from ?? 10, ticked: false }
  })
  return { slug: entry?.slug ?? null, name, plan, rest: item?.rest ?? 90, sets }
}
export const again = (w: Log): Draft => ({ id: null, started: Date.now(), at: localTime(Date.now()), name: w.name, done: w.done.map((d) => ({ slug: d.slug, name: d.name, rest: 90, sets: d.sets.map(({ effort: _, mark: __, ...s }) => ({ ...s, ticked: false })) })) })
export const reopen = (w: Log, id: string): Draft => ({ id, started: null, at: w.at, minutes: w.minutes, name: w.name, note: w.note, from: w.from, done: w.done.map((d) => ({ ...d, rest: 0, sets: d.sets.map((s) => ({ ...s, ticked: true })) })) })

function finish(d: Draft): Log {
  const clean = <T extends object>(x: T) => Object.fromEntries(Object.entries(x).filter(([, v]) => v !== undefined && v !== '')) as T
  return clean({
    at: d.at, name: d.name.trim(), minutes: d.minutes, note: d.note?.trim(), from: d.from,
    done: d.done.map((e) => clean({ slug: e.slug, name: e.name, note: e.note, sets: e.sets.filter((s) => s.ticked).map(({ ticked: _, ...s }) => clean(s)) })).filter((e) => e.sets.length || e.note),
  })
}

interface Props { language: Language; pictures: string; all: Catalogue; history: Log[]; unit: Unit; draft: Draft; change: (d: Draft) => void; save: (w: Log, id: string | null) => void; cancel: () => void }

export function Workout({ language, pictures, all, history, unit, draft, change, save, cancel }: Props) {
  const t = log[language]
  const live = draft.started !== null
  const [closing, setClosing] = useState(!live)
  const [now, setNow] = useState(Date.now())
  const [rest, setRest] = useState<{ from: number; until: number; i: number; k: number } | null>(null)
  const [message, setMessage] = useState('')
  const top = useRef<HTMLDivElement>(null)
  useAwake(live)
  useEffect(() => {
    if (!live) return
    const timer = setInterval(() => setNow(Date.now()), 250)
    return () => { clearInterval(timer); hush() }
  }, [live])
  const left = rest ? rest.until - now : 0

  const sounds = (ms: number) => {
    hush()
    for (const s of [3, 2, 1]) if (ms > s * 1000) beep(ms / 1000 - s, false)
    beep(ms / 1000, true, 0.4)
  }
  const pause = (seconds: number, i: number, k: number, tick: HTMLElement) => {
    if (!live || !seconds) return
    const at = Date.now()
    setNow(at)
    setRest({ from: at, until: at + seconds * 1000, i, k })
    // The bar comes over the foot of the screen: the set stays above it.
    requestAnimationFrame(() => tick.scrollIntoView({ block: 'nearest' }))
    wake()
    sounds(seconds * 1000)
  }
  const longer = () => {
    if (!rest) return
    const until = Math.max(rest.until, Date.now()) + 30_000
    setRest({ ...rest, until })
    sounds(until - Date.now())
  }
  const skip = () => { hush(); setRest(null) }

  const exercise = (i: number, act: (d: DraftDone) => DraftDone) => change({ ...draft, done: draft.done.map((d, k) => (k === i ? act(d) : d)) })
  const set = (i: number, k: number, part: Partial<DraftSet>) => exercise(i, (d) => ({ ...d, sets: d.sets.map((s, n) => (n === k ? { ...s, ...part } : s)) }))
  const add = (kind: 'work' | 'warmup', i: number) => exercise(i, (d) => {
    const like = d.sets.at(-1)
    const next: DraftSet = { kind, weight: like?.weight, reps: like?.reps ?? (like ? undefined : 10), seconds: like?.seconds, meters: like?.meters, ticked: !live }
    return { ...d, sets: kind === 'warmup' ? [next, ...d.sets] : [...d.sets, next] }
  })
  const open = draft.done.flatMap((d) => d.sets).filter((s) => !s.ticked).length
  const ready = () => {
    if (live) change({ ...draft, minutes: Math.min(1440, Math.max(1, Math.round((Date.now() - draft.started!) / 60000))) })
    skip()
    setClosing(true)
    land('#closing')
  }
  const submit = (e: Event) => {
    e.preventDefault()
    const workout = finish(draft)
    if (!workout.done.some((d) => d.sets.length)) return setMessage(t.nothing)
    hush()
    save(workout, draft.id)
  }

  // Drawn at the foot of the screen, but written next to the set that was just ticked: the next Tab reaches it.
  const resting = rest && (
    <div role="group" class={left > 0 ? 'resting' : 'resting over'} aria-label={t.rest}>
      <p role="timer"><span>{left > 0 ? t.rest : t.over}</span> <strong>{clock(Math.max(0, Math.ceil(left / 1000) * 1000))}</strong></p>
      <button type="button" class="button quiet" onClick={longer}>{t.more}</button>
      <button type="button" class="button" onClick={(e) => { const tick = e.currentTarget.closest('td')?.querySelector<HTMLElement>('.tick'); skip(); tick?.focus({ preventScroll: true }) }}>{left > 0 ? t.skip : t.over}</button>
      <i style={{ width: `${Math.max(0, Math.min(100, (100 * left) / (rest.until - rest.from)))}%` }} />
    </div>
  )
  return (
    <div class={live ? 'workout live' : 'workout'} ref={top}>
      <header class="row">
        <h2 data-title>{live ? draft.name || t.blank : t.edit}</h2>
        {live && <p class="elapsed" role="timer">{clock(now - draft.started!)}</p>}
      </header>
      {live && <p class="soft small">{t.stop}</p>}
      {draft.done.map((d, i) => {
        const entry = d.slug ? all.bySlug.get(d.slug) : null
        const name = entry?.name ?? d.name
        const before = lastOf(history, d.slug, d.name)
        const has = (key: 'weight' | 'reps' | 'seconds' | 'meters') => d.sets.some((s) => s[key] !== undefined)
        const timed = entry ? entry.measure === 'time' : has('seconds') && !has('reps')
        const moving = !!entry && (entry.pattern === 'swim' || entry.equipment.some((x) => MACHINES.has(x)) || (OUTSIDE.test(entry.slug) && entry.slug !== 'high-knees-running'))
        const loaded = !entry || (!moving && entry.equipment.some((x) => LOADS.has(x)))
        const cols = ([['weight', loaded || has('weight')], ['reps', !timed || has('reps')], ['seconds', timed || has('seconds')], ['meters', moving || has('meters')]] as const).filter(([, on]) => on).map(([c]) => c)
        const label = { weight: `${t.weight} (${unit})`, reps: t.reps, seconds: t.seconds, meters: t.distance }
        return (
          <section class="lift" key={`${d.slug ?? d.name}-${i}`}>
            <header>
              {entry?.animated && <img src={`${pictures}${entry.slug}.webp`} alt="" width={96} height={96} />}
              <div>
                <h3>{entry ? <a href={link(language, `/exercises/${entry.slug}/`)} target={live ? '_blank' : undefined}>{name}</a> : name}</h3>
                {d.plan && <p>{t.planned}{colon(language)}{d.plan}</p>}
                {before && <p class="soft">{t.last}{colon(language)}{setsText(before.sets, unit, language)}</p>}
              </div>
              <div class="tools">
                {i > 0 && <button type="button" class="button quiet square" aria-label={fill(t.up, { x: name })} title={fill(t.up, { x: name })} onClick={() => { const l = [...draft.done]; [l[i - 1], l[i]] = [l[i], l[i - 1]]; change({ ...draft, done: l }) }}><Icon name="up" /></button>}
                <button type="button" class="button quiet square" aria-label={fill(t.removeExercise, { x: name })} title={fill(t.removeExercise, { x: name })} onClick={() => change({ ...draft, done: draft.done.filter((_, k) => k !== i) })}><Icon name="trash" /></button>
              </div>
            </header>
            <div class="scroll">
              <table class="sets">
                <thead><tr><th scope="col">{t.set}</th>{cols.map((c) => <th scope="col">{c === 'reps' ? <><span class="long">{t.reps}</span><abbr class="brief" title={t.reps}>{t.repsShort}</abbr></> : label[c]}</th>)}<th scope="col"><abbr title={t.effortHelp}>{t.effort}</abbr></th><th scope="col"><span class="hidden">{t.tick.replace('{n}', '')}</span></th></tr></thead>
                <tbody>
                  {d.sets.map((s, k) => {
                    const n = d.sets.slice(0, k + 1).filter((x) => x.kind === 'work').length
                    const title = s.kind === 'warmup' ? t.kinds.warmup : String(n)
                    const field = (c: 'weight' | 'reps' | 'seconds' | 'meters' | 'effort', high: number) => (
                      <Field class="input" inputMode={c === 'reps' || c === 'seconds' ? 'numeric' : 'decimal'} autocomplete="off" aria-label={`${c === 'effort' ? t.effort : label[c]}, ${t.set.toLowerCase()} ${title}`}
                        value={s[c] === undefined ? '' : plain(c === 'weight' ? shown(s[c], unit) : c === 'meters' ? s[c] / 1000 : s[c], language)}
                        read={(text) => {
                          const v = typed(text)
                          if (v !== undefined && !(v >= 0 && v <= high)) return
                          set(i, k, { [c]: v === undefined ? undefined : c === 'weight' ? kept(v, unit) : c === 'meters' ? Math.round(v * 1000) : c === 'effort' ? Math.round(v * 2) / 2 : Math.round(v) })
                        }} />
                    )
                    return (
                      <tr class={`${s.kind}${s.ticked ? ' ticked' : ''}`}>
                        <th scope="row">{s.kind === 'warmup' ? <abbr title={title}>{t.warmShort}</abbr> : title}</th>
                        {cols.map((c) => <td>{field(c, { weight: 2000, reps: 1000, seconds: 86400, meters: 1000 }[c])}</td>)}
                        <td>{field('effort', 10)}</td>
                        <td class="end">
                          <button type="button" class="tick" aria-pressed={s.ticked} aria-label={fill(t.tick, { n: title })} onClick={(e) => { set(i, k, { ticked: !s.ticked }); setMessage(''); if (!s.ticked) pause(s.kind === 'work' ? d.rest : 0, i, k, e.currentTarget) }}><Icon name="check" /></button>
                          {rest?.i === i && rest.k === k && resting}
                          <button type="button" class="link drop" aria-label={fill(t.removeSet, { n: title })} title={fill(t.removeSet, { n: title })} onClick={() => exercise(i, (x) => ({ ...x, sets: x.sets.filter((_, y) => y !== k) }))}><Icon name="close" /></button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <div class="row">
              <button type="button" class="link" onClick={() => add('work', i)}>{t.addSet}</button>
              <button type="button" class="link" onClick={() => add('warmup', i)}>{t.addWarm}</button>
            </div>
          </section>
        )
      })}
      <section class="more">
        <h3>{t.add}</h3>
        <Finder catalogue={all} pictures={pictures} label={t.find} pick={(e) => change({ ...draft, done: [...draft.done, draftDone(e, e.name, history)] })} own={{ label: t.own, pick: (name) => change({ ...draft, done: [...draft.done, draftDone(null, name.slice(0, 200), history)] }) }} />
      </section>
      {closing ? (
        <form id="closing" class="plain closing" aria-label={t.finish} onSubmit={submit}>
          <div class="fields">
            <div class="field"><label for="w-name">{t.name}</label><Field id="w-name" class="input" maxLength={200} value={draft.name} read={(name) => change({ ...draft, name })} /></div>
            <div class="field"><label for="w-at">{t.when}</label><Field id="w-at" class="input" type="datetime-local" required max="2199-12-31T23:59" value={draft.at} read={(at) => { if (/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(at)) change({ ...draft, at: at.slice(0, 16) }) }} /></div>
            <div class="field"><label for="w-min">{t.minutes}</label><Field id="w-min" class="input" inputMode="numeric" autocomplete="off" value={draft.minutes ?? ''} read={(text) => { const n = typed(text); if (n === undefined || (n >= 0 && n <= 1440)) change({ ...draft, minutes: n === undefined ? n : Math.round(n) }) }} /></div>
          </div>
          <div class="field"><label for="w-note">{t.note}</label><Field long id="w-note" class="input" rows={3} maxLength={5000} placeholder={t.noteHelp} value={draft.note ?? ''} read={(note) => change({ ...draft, note })} /></div>
          {open > 0 && <p class="note">{fill(open === 1 ? t.open.one : t.open.other, { n: open })}</p>}
          {message && <p class="error" role="alert">{message}</p>}
          <div class="row"><button class="button"><Icon name="check" />{t.save}</button><button type="button" class="button quiet" onClick={() => { if (!live) return cancel(); setClosing(false); land('#finish') }}>{t.cancel}</button></div>
        </form>
      ) : <button type="button" id="finish" class="button wide" onClick={ready}>{t.finish}</button>}
      {rest && !draft.done[rest.i]?.sets[rest.k] && resting}
    </div>
  )
}
