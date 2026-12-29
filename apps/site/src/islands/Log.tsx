import type { Goal } from '@movepedia/coach/documents'
import { progress, records, streak, weeks, type Point, type Workout as Session } from '@movepedia/coach/log'
import type { Program } from '@movepedia/coach/program'
import type { Language } from '@movepedia/data'
import { useEffect, useMemo, useState } from 'preact/hooks'
import { Bars, Line } from '@/components/Chart'
import { Icon } from '@/components/Icon'
import { Second } from '@/components/Second'
import { log } from '@/i18n/log'
import { program as programs } from '@/i18n/program'
import { fill, plural, ui } from '@/i18n/ui'
import { catalogue, link, type Catalogue } from '@/lib/client'
import { land } from '@/lib/land'
import { setUnit, unit as savedUnit } from '@/lib/settings'
import { get, list, meta, put, remove, setMeta, watch, type Doc } from '@/lib/store'
import { dateText, kept, localTime, number, plain, setsText, setText, shown, typed, type Unit } from '@/lib/units'
import { Keep } from './Keep'
import { again, draftDone, reopen, Workout, type Draft } from './Workout'

const WEEK = 'goal:week'
const MEASURES = ['max', 'weight', 'reps', 'seconds', 'meters', 'volume'] as const
type Measure = (typeof MEASURES)[number]

export default function Log({ language, pictures }: { language: Language; pictures: string }) {
  const t = log[language]
  const [all, setAll] = useState<Catalogue | null>(null)
  const [sessions, setSessions] = useState<Doc<Session>[]>([])
  const [plans, setPlans] = useState<Doc<Program>[]>([])
  const [goals, setGoals] = useState<Doc<Goal>[]>([])
  const [draft, setDraft] = useState<Draft | null>(null)
  const [writing, setWriting] = useState(false)
  const [asked, setAsked] = useState<Draft | null>(null)
  const [saved, setSaved] = useState<{ workout: Session; best: string[] } | null>(null)
  const [unit, choose] = useState<Unit>('kg')
  const [trouble, setTrouble] = useState<'' | 'storage' | 'offline'>('')
  const [ready, setReady] = useState(false)

  const history = useMemo(() => sessions.map((d) => d.data).sort((a, b) => b.at.localeCompare(a.at)), [sessions])
  const refresh = async () => {
    const [s, p, g] = await Promise.all([list<Session>('session'), list<Program>('program'), list<Goal>('goal')])
    setSessions(s)
    setPlans(p)
    setGoals(g)
    return s.map((d) => d.data).sort((a, b) => b.at.localeCompare(a.at))
  }
  const nameOf = (slug: string) => all?.bySlug.get(slug)?.name ?? slug

  const change = (next: Draft | null) => {
    setDraft(next)
    void setMeta('draft', next)
  }
  const enter = (next: Draft) => {
    if (draft && !asked) return setAsked(next)
    setAsked(null)
    setSaved(null)
    change(next)
    setWriting(true)
    land()
  }
  const follow = (plan: Program, index: number, data: Catalogue, past: Session[]): Draft => {
    const now = Date.now()
    const words = programs[language]
    return {
      id: null, started: now, at: localTime(now), name: plan.sessions[index].name,
      done: plan.sessions[index].items.map((i) => {
        const n = i.unit === 'seconds' && i.from >= 120 ? `${Math.round(i.from / 60)} min` : `${i.from === i.to ? i.from : `${i.from}–${i.to}`}${i.unit === 'seconds' ? ' s' : ''}`
        const entry = data.bySlug.get(i.slug) ?? null
        const done = draftDone(entry, entry?.name ?? i.slug, past, i, `${i.sets > 1 ? fill(words.dose, { s: i.sets, r: n }) : i.unit === 'reps' ? `${n} ${ui[language].common.reps}` : n}${entry?.oneSided && i.part !== 'cardio' ? ` ${words.side}` : ''}`)
        return i.part === 'warmup' ? { ...done, rest: 0 } : done
      }),
    }
  }

  useEffect(() => {
    choose(savedUnit())
    let asking: [string, number] | null = null
    const query = new URLSearchParams(location.search)
    if (query.has('program')) {
      asking = [query.get('program')!, Number(query.get('session') ?? 0)]
      window.history.replaceState(null, '', location.pathname)
    }
    void (async () => {
      const [before, kept] = await Promise.all([refresh(), meta<Draft | null>('draft')])
      setReady(true)
      if (kept) setDraft(kept)
      const data = await catalogue(language).catch(() => { setTrouble('offline'); return null })
      setAll(data)
      const plan = asking && data ? await get<Program>(asking[0]) : null
      if (!plan || !data || !plan.data.sessions[asking![1]]) return
      const next = follow(plan.data, asking![1], data, before)
      if (kept) setAsked(next)
      else { change(next); setWriting(true) }
    })().catch(() => setTrouble('storage'))
    return watch(() => void refresh().catch(() => {}))
  }, [])

  const save = async (workout: Session, id: string | null) => {
    const before = history.filter((w) => w.at < workout.at && w !== sessions.find((d) => d.id === id)?.data)
    await put('session', workout, id ?? undefined)
    await refresh()
    change(null)
    setWriting(false)
    setSaved({ workout, best: records(workout, before).map((b) => `${nameOf(b.slug)}, ${setText(b.set, unit, language)}${b.what === 'reps' ? ` ${ui[language].common.reps}` : ''}`) })
    land()
  }

  if (trouble === 'storage') return <p class="error" role="alert">{t.storage}</p>
  if (!ready) return <p>{ui[language].common.loading}</p>
  if (writing && draft && all)
    return <Workout {...{ language, pictures, all, unit, draft, change }} history={history.filter((w) => draft.started !== null || w.at < draft.at)} save={(w, id) => void save(w, id)} cancel={() => { if (draft.started === null) change(null); setWriting(false); land() }} />

  const goal = goals.find((g) => g.id === WEEK)?.data
  const sets = saved?.workout.done.reduce((n, d) => n + d.sets.length, 0) ?? 0
  const target = goal?.type === 'week' ? goal.sessions : 0
  return (
    <div class="logbook">
      {trouble === 'offline' && <p class="note" role="alert">{ui[language].common.offline}</p>}
      {saved && (
        <section class="saved" role="status">
          <h2 data-title>{t.done}</h2>
          <p>{fill(t.doneText[plural(sets, language)], { sets, minutes: saved.workout.minutes ?? 0 })}</p>
          {saved.best.map((x) => <p><strong>{fill(t.best, { x })}</strong></p>)}
        </section>
      )}
      {asked && draft && <p class="note" role="alert">{t.replace} <span class="row"><button type="button" class="button" onClick={() => enter(asked)}>{t.replaceYes}</button><button type="button" class="button quiet" onClick={() => setAsked(null)}>{t.replaceNo}</button></span></p>}
      {draft && !asked && <div class="note running"><p><strong>{t.running}</strong> {draft.name}</p><p class="row"><button type="button" class="button" disabled={!all} onClick={() => { setWriting(true); land() }}>{t.resume}</button><button type="button" class="button quiet" onClick={() => change(null)}>{t.drop}</button></p></div>}
      <section>
        <div class="row">
          <button type="button" class="button" disabled={!all} onClick={() => enter({ id: null, started: Date.now(), at: localTime(Date.now()), name: t.blank, done: [] })}><Icon name="play" solid />{t.start}</button>
          <button type="button" class="button quiet" disabled={!all} onClick={() => enter({ id: null, started: null, at: localTime(Date.now()), name: t.blank, done: [] })}><Icon name="plus" />{t.past}</button>
          {!plans.length && <a class="button quiet" href={link(language, '/program/')}>{t.plan}</a>}
        </div>
        {plans.length > 0 && all && <><h3>{t.plans}</h3><ul class="choices">{plans.map((p) => <li><strong>{p.data.name}</strong> <span class="row">{p.data.sessions.map((s, i) => s.items.length > 0 && <button type="button" class="button quiet" onClick={() => enter(follow(p.data, i, all, history))}>{s.name}</button>)}</span></li>)}</ul></>}
      </section>
      {history.length > 0 && <Weeks {...{ language, history, target }} />}
      {all && <Progress {...{ language, history, all, unit, goals }} unitChange={(u) => { setUnit(u); choose(u) }} />}
      <History {...{ language, sessions, unit, all }} edit={(d) => enter(reopen(d.data, d.id))} again={(d) => enter(again(d.data))} />
      <Keep {...{ language, all, workouts: sessions }} />
    </div>
  )
}

function Weeks({ language, history, target }: { language: Language; history: Session[]; target: number }) {
  const t = log[language]
  const today = localTime(Date.now())
  const data = weeks(history, today)
  const run = streak(history, today, Math.max(1, target))
  const marks = data.map((w, i) => ({
    label: dateText(w.week, language, { day: 'numeric', month: 'short' }),
    long: i === data.length - 1 ? t.this.toLowerCase() : fill(t.weekOf, { d: dateText(w.week, language, { day: 'numeric', month: 'long' }) }),
    value: w.sessions,
    more: w.minutes ? fill(t.minutesOf, { n: w.minutes }) : undefined,
  }))
  const setGoal = (n: number) => void (n ? put<Goal>('goal', { type: 'week', sessions: n }, WEEK) : remove(WEEK))
  return (
    <section>
      <h2>{t.weeks}</h2>
      <div class="split">
        <p>{run > 0 && <strong class="count">{fill(run === 1 ? t.streak.one : t.streak.other, { n: run })}</strong>} {target > 0 && <span class="soft">{t.streakNone}</span>}</p>
        <div class="field"><label for="goal">{t.goal}</label><select id="goal" class="input" value={target} onChange={(e) => setGoal(Number(e.currentTarget.value))}><option value={0}>{t.noGoal}</option>{[1, 2, 3, 4, 5, 6, 7].map((n) => <option value={n}>{n}</option>)}</select></div>
      </div>
      <Bars marks={marks} title={t.weeks} unit={t.sessions} table={t.table} column={t.week} goal={target ? { value: target, label: fill(t.goalLabel, { n: target }) } : undefined} />
    </section>
  )
}

interface ProgressProps { language: Language; history: Session[]; all: Catalogue; unit: Unit; unitChange: (u: Unit) => void; goals: Doc<Goal>[] }
function Progress({ language, history, all, unit, unitChange, goals }: ProgressProps) {
  const t = log[language]
  const [chosen, setChosen] = useState<string | null>(null)
  const [what, setWhat] = useState<Measure | null>(null)
  const choices = useMemo(() => {
    const count = new Map<string, number>()
    for (const w of history) for (const key of new Set(w.done.filter((d) => d.sets.some((s) => s.kind === 'work')).map((d) => d.slug ?? `=${d.name}`))) count.set(key, (count.get(key) ?? 0) + 1)
    return [...count].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).map(([key]) => ({ key, name: key.startsWith('=') ? key.slice(1) : (all.bySlug.get(key)?.name ?? key) }))
  }, [history, all])
  const key = chosen ?? choices[0]?.key
  if (!key) return history.length ? <section><h2>{t.progress}</h2><p class="soft">{t.noProgress}</p></section> : null
  const points = progress(history, (d) => (d.slug ?? `=${d.name}`) === key)
  const offered = MEASURES.filter((m) => points.filter((p) => p[m]).length > 1)
  const measure = what && offered.includes(what) ? what : offered[0]
  const heavy = measure === 'max' || measure === 'weight' || measure === 'volume'
  const show = (v: number) => (heavy ? shown(v, unit) : measure === 'meters' ? v / 1000 : v)
  const label = heavy ? unit : measure === 'meters' ? 'km' : measure ? t.units[measure] : ''
  const seen = points.filter((p): p is Point & Record<Measure, number> => !!measure && !!p[measure])
  // Each measure has its own goal, except the estimated maximum, which is compared with the goal for the weight.
  const aim = measure === 'max' ? 'weight' : measure
  const id = `goal:${key}:${aim}`
  const goal = goals.find((g) => g.id === id)?.data
  const value = goal?.type === 'exercise' ? show(goal.value) : null
  const setGoal = (e: Event) => {
    e.preventDefault()
    const n = typed(String(new FormData(e.currentTarget as HTMLFormElement).get('target') ?? ''))
    if (!n || !(n > 0) || !aim || aim === 'volume') return
    void put<Goal>('goal', { type: 'exercise', slug: key, what: aim, value: heavy ? kept(n, unit) : aim === 'meters' ? n * 1000 : n }, id)
  }
  return (
    <section>
      <h2>{t.progress}</h2>
      <div class="fields">
        <div class="field"><label for="p-name">{t.exercise}</label><select id="p-name" class="input" value={key} onChange={(e) => { setChosen(e.currentTarget.value); setWhat(null) }}>{choices.map((c) => <option value={c.key}>{c.name}</option>)}</select></div>
        {offered.length > 0 && <div class="field"><label for="p-what">{t.measure}</label><select id="p-what" class="input" value={measure} onChange={(e) => setWhat(e.currentTarget.value as Measure)}>{offered.map((m) => <option value={m}>{t.what[m]}</option>)}</select></div>}
        <div class="field"><label for="p-unit">{t.units2}</label><select id="p-unit" class="input" value={unit} onChange={(e) => unitChange(e.currentTarget.value as Unit)}><option value="kg">{t.kg}</option><option value="lb">{t.lb}</option></select></div>
      </div>
      {measure && seen.length > 1 ? (
        <>
          <Line key={`${key}-${measure}`} title={`${choices.find((c) => c.key === key)?.name}, ${t.what[measure].toLowerCase()}`} unit={label} table={t.table} column={t.date} format={(n) => number(n, language)}
            times={seen.map((p) => Date.parse(`${p.at}:00Z`))}
            marks={seen.map((p) => ({ label: dateText(p.at, language, { day: 'numeric', month: 'short', year: '2-digit' }), long: dateText(p.at, language, { day: 'numeric', month: 'long', year: 'numeric' }), value: show(p[measure]) }))}
            goal={value ? { value, label: fill(t.targetLabel, { n: `${number(value, language)} ${label}` }) } : undefined} />
          {measure === 'max' && <p class="soft small">{t.estimate}</p>}
          {measure !== 'volume' && !key.startsWith('=') && (
            <form class="target row" onSubmit={setGoal} key={id}>
              <label for="target">{t.target} ({label})</label><input id="target" name="target" class="input" inputMode="decimal" autocomplete="off" pattern="\s*[0-9]+([.,][0-9]+)?\s*" required defaultValue={value ? plain(value, language) : ''} />
              <button class="button quiet">{t.targetSet}</button>
              {value !== null && <button type="button" class="link" onClick={() => void remove(id)}>{t.targetOff}</button>}
            </form>
          )}
        </>
      ) : <p class="soft">{t.noProgress}</p>}
    </section>
  )
}

interface HistoryProps { language: Language; sessions: Doc<Session>[]; unit: Unit; all: Catalogue | null; edit: (d: Doc<Session>) => void; again: (d: Doc<Session>) => void }
function History({ language, sessions, unit, all, edit, again: redo }: HistoryProps) {
  const t = log[language]
  const [count, setCount] = useState(12)
  const [sure, setSure] = useState<string | null>(null)
  const list = useMemo(() => [...sessions].sort((a, b) => b.data.at.localeCompare(a.data.at)), [sessions])
  return (
    <section>
      <h2>{t.history}</h2>
      {!list.length && <p class="soft">{t.none}</p>}
      {list.length > 0 && <ul class="past">
        {list.slice(0, count).map((d) => (
          <li key={d.id}>
            <details>
              <summary><strong>{dateText(d.data.at, language)}</strong> <span>{d.data.name}{d.data.minutes ? `, ${fill(t.minutesOf, { n: d.data.minutes })}` : ''}{d.data.from && <span class="soft"> {fill(t.from, { x: d.data.from === 'hevy' ? 'Hevy' : 'Strong' })}</span>}<Second doc={d} language={language} /></span></summary>
              <table><tbody>{d.data.done.map((x) => <tr><th scope="row">{x.slug && all?.bySlug.has(x.slug) ? <a href={link(language, `/exercises/${x.slug}/`)}>{all.bySlug.get(x.slug)!.name}</a> : x.name}</th><td>{setsText(x.sets, unit, language)}{x.note && <p class="soft">{x.note}</p>}</td></tr>)}</tbody></table>
              {d.data.note && <p class="words">{d.data.note}</p>}
              <div class="row">
                <button type="button" class="button quiet" disabled={!all} onClick={() => redo(d)}>{t.again}</button>
                <button type="button" class="button quiet" disabled={!all} onClick={() => edit(d)}>{t.change}</button>
                {sure === d.id ? <span class="row" role="alert">{t.sure} <button type="button" class="button" onClick={() => void remove(d.id)}>{t.yes}</button><button type="button" class="button quiet" onClick={() => setSure(null)}>{t.no}</button></span> : <button type="button" class="button quiet" onClick={() => setSure(d.id)}><Icon name="trash" />{t.delete}</button>}
              </div>
            </details>
          </li>
        ))}
      </ul>}
      {list.length > count && <button type="button" class="button quiet" onClick={() => setCount(count + 40)}>{t.showMore}</button>}
    </section>
  )
}
