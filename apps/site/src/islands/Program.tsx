import type { Language } from '@movepedia/data'
import { alternatives, FREE, type Entry } from '@movepedia/data/catalogue'
import { build, duration, GOALS, pool, Program as Schema, volume, type Item, type Part, type Profile, type Program as Plan } from '@movepedia/coach/program'
import { QUESTIONS, type Question } from '@movepedia/coach/questions'
import { calendar, pack, unpack } from '@movepedia/coach/share'
import { inflate } from '@movepedia/player/inflate'
import { useEffect, useState } from 'preact/hooks'
import { Field } from '@/components/Field'
import { Icon } from '@/components/Icon'
import { Ready } from '@/components/Ready'
import { Second } from '@/components/Second'
import { program as words } from '@/i18n/program'
import { fill, plural, ui } from '@/i18n/ui'
import { catalogue, link, type Catalogue } from '@/lib/client'
import { download } from '@/lib/download'
import { land } from '@/lib/land'
import { get, list, put, remove, type Doc } from '@/lib/store'
import { readWish, type Wish } from '@/lib/wish'
import { Finder } from './Finder'

interface Props { language: Language; pictures: string }
type Screen = { at: 'home' } | { at: 'check' } | { at: 'stop'; why: Question } | { at: 'form' } | { at: 'plan'; plan: Plan; id: string | null; shared?: boolean }
const PARTS: Part[] = ['warmup', 'main', 'extra', 'cardio', 'loose']
/** What most people have, at home or in a gym: always in sight. The rest waits behind one click. */
const USUAL = new Set(['dumbbell', 'band', 'kettlebell', 'pullup_bar', 'bench', 'barbell', 'machine', 'cable', 'treadmill', 'bike'])
/** What nearly every gym has. */
const GYM = ['dumbbell', 'band', 'kettlebell', 'pullup_bar', 'bench', 'barbell', 'machine', 'cable', 'treadmill', 'bike', 'rack', 'plate', 'incline_bench', 'ez_bar', 'smith_machine', 'dip_bars', 'box', 'step', 'ball', 'roller', 'hyper_bench', 'preacher_bench', 'elliptical', 'rower']
const EMPTY: Wish = { goal: 'health', level: 'beginner', days: 3, minutes: 45, equipment: [], quiet: false, prefer: [] }

export default function Program({ language, pictures }: Props) {
  const t = words[language]
  const c = ui[language].common
  const [all, setAll] = useState<Catalogue | null>(null)
  const [failed, setFailed] = useState(false)
  const [mine, setMine] = useState<Doc<Plan>[]>([])
  const [screen, setScreen] = useState<Screen>({ at: 'home' })
  const [yes, setYes] = useState<Question[]>([])
  const [form, setForm] = useState(EMPTY)
  const [message, setMessage] = useState('')
  const [adding, setAdding] = useState<Entry | null>(null)

  const refresh = () => list<Plan>('program').then(setMine, () => {})
  const open = (s: Screen) => {
    setScreen(s)
    setMessage('')
    history.replaceState(null, '', s.at === 'plan' && s.id ? `#${s.id}` : location.pathname)
    land()
  }
  const plan = (p: Profile) => build(p, all!.entries, { program: t.names[p.goal], session: (kind, n) => `${fill(t.session, { n })}, ${t.sessions[kind as keyof typeof t.sessions].toLowerCase()}` })

  useEffect(() => {
    void refresh()
    void (async () => {
      const data = await catalogue(language)
      setAll(data)
      const hash = location.hash.slice(1)
      if (hash.startsWith('p=')) {
        const shared = await unpack(hash.slice(2), inflate)
        if (!shared) return setMessage(t.opened)
        const known = { ...shared, sessions: shared.sessions.map((s) => ({ ...s, items: s.items.filter((i) => data.bySlug.has(i.slug)) })) }
        setScreen({ at: 'plan', plan: known, id: null, shared: true })
      } else if (hash) {
        const doc = await get<Plan>(hash)
        if (doc) setScreen({ at: 'plan', plan: doc.data, id: doc.id })
      }
      const q = new URLSearchParams(location.search)
      const add = q.get('add')
      if (add) setAdding(data.bySlug.get(add) ?? null)
      const wish = q.has('from') ? readWish() : null
      if (wish) {
        setForm({ ...wish, prefer: wish.prefer.filter((s) => data.bySlug.has(s)) })
        setScreen({ at: 'check' })
      }
    })().catch(() => setFailed(true))
  }, [])

  const readFile = async (file: File | undefined) => {
    if (!file) return
    const parsed = file.size < 500_000 ? Schema.safeParse(await file.text().then(JSON.parse).catch(() => null)) : null
    if (!parsed?.success) return setMessage(t.badFile)
    const doc = await put('program', parsed.data)
    await refresh()
    open({ at: 'plan', plan: doc.data, id: doc.id })
  }
  const blank = (): Plan => ({ version: 1, name: t.names.blank, weeks: 8, missing: [], sessions: [{ name: fill(t.session, { n: 1 }), items: [] }] })
  const itemOf = (e: Entry): Item => (e.measure === 'time' ? { slug: e.slug, part: 'main', sets: 3, from: 30, to: 45, unit: 'seconds', rest: 60 } : { slug: e.slug, part: 'main', sets: 3, from: 8, to: 12, unit: 'reps', rest: 90 })

  if (failed) return <p class="error" role="alert">{t.failed}</p>
  if (adding && all) {
    const into = async (doc: Doc<Plan> | null, index: number) => {
      const base = doc?.data ?? blank()
      const next = { ...base, sessions: base.sessions.map((s, i) => (i === index ? { ...s, items: [...s.items, itemOf(adding)] } : s)) }
      const saved = await put('program', next, doc?.id)
      await refresh()
      setAdding(null)
      open({ at: 'plan', plan: saved.data, id: saved.id })
    }
    return (
      <section>
        <h2>{fill(t.addTo, { x: adding.name })}</h2>
        <ul class="choices">
          {mine.map((d) => d.data.sessions.map((s, i) => <li><button type="button" class="button quiet" onClick={() => void into(d, i)}>{d.data.name}, {s.name}<Second doc={d} language={language} /></button></li>))}
          <li><button type="button" class="button" onClick={() => void into(null, 0)}><Icon name="plus" />{t.newProgram}</button></li>
        </ul>
      </section>
    )
  }
  if (screen.at === 'plan') return all ? <Editor key={screen.id ?? 'new'} {...{ language, pictures, all, screen, open, refresh }} another={(p) => plan(p)} /> : <p>{c.loading}</p>
  if (screen.at === 'check')
    return (
      <form class="narrowform" onSubmit={(e) => { e.preventDefault(); if (yes.length) open({ at: 'stop', why: yes.includes('heart') ? 'heart' : yes.length === 1 ? yes[0] : 'pain' }); else open({ at: 'form' }) }}>
        <h2 data-title>{t.check}</h2>
        <fieldset>
          <legend>{t.checkText}</legend>
          {QUESTIONS.map((q) => <label class="check"><input type="checkbox" checked={yes.includes(q)} onChange={(e) => setYes(e.currentTarget.checked ? [...yes, q] : yes.filter((x) => x !== q))} />{t.questions[q]}</label>)}
        </fieldset>
        <div class="row"><button class="button">{yes.length ? t.next : t.nothing}</button><button type="button" class="button quiet" onClick={() => open({ at: 'home' })}>{t.back}</button></div>
      </form>
    )
  if (screen.at === 'stop')
    return (
      <section class="narrowform" role="alert">
        <h2 data-title>{t.stop}</h2>
        <p class="note">{screen.why === 'minor' ? t.stopMinor : screen.why === 'heart' ? t.stopHeart : t.stopText}</p>
        <div class="row"><a class="button" href={link(language, '/exercises/')}>{t.look}</a><button type="button" class="button quiet" onClick={() => open({ at: 'check' })}>{t.back}</button></div>
      </section>
    )
  if (screen.at === 'form') {
    const names = all?.names
    const gear = names ? Object.entries(names.equipment).filter(([id]) => !FREE.has(id) && all!.entries.some((e) => e.equipment.includes(id))) : []
    const tick = ([id, n]: [string, string]) => <label class="check" key={id}><input type="checkbox" checked={form.equipment.includes(id)} onChange={(e) => setForm({ ...form, equipment: e.currentTarget.checked ? [...form.equipment, id] : form.equipment.filter((x) => x !== id) })} />{n}</label>
    const others = form.equipment.filter((x) => !USUAL.has(x)).length
    return (
      <>
        <h2 data-title>{t.create}</h2>
        <form class="wizard" aria-label={t.create} onSubmit={(e) => { e.preventDefault(); if (all) open({ at: 'plan', plan: plan({ ...form, skip: [], seed: 0 }), id: null }) }}>
          <fieldset class="goals"><legend>{t.goal}</legend>{GOALS.map((g) => <label class={form.goal === g ? 'on' : ''}><input type="radio" name="goal" checked={form.goal === g} onChange={() => setForm({ ...form, goal: g })} /><span><strong>{t.goals[g]}</strong> {t.goalText[g]}</span></label>)}</fieldset>
          <div class="fields">
            <div class="field"><label for="level">{t.level}</label><select id="level" class="input" value={form.level} onChange={(e) => setForm({ ...form, level: e.currentTarget.value as Profile['level'] })}>{names && Object.entries(names.levels).map(([id, n]) => <option value={id}>{n}</option>)}</select></div>
            <div class="field"><label for="days">{t.days}</label><select id="days" class="input" aria-describedby="days-text" value={form.days} onChange={(e) => setForm({ ...form, days: Number(e.currentTarget.value) })}>{[1, 2, 3, 4, 5, 6].map((n) => <option value={n}>{n}</option>)}</select><p id="days-text" class="soft hint">{t.daysText}</p></div>
            <div class="field"><label for="minutes">{t.minutes}</label><select id="minutes" class="input" value={form.minutes} onChange={(e) => setForm({ ...form, minutes: Number(e.currentTarget.value) })}>{[...new Set([15, 20, 30, 45, 60, 75, 90, form.minutes])].sort((a, b) => a - b).map((n) => <option value={n}>{fill(t.minute, { n })}</option>)}</select></div>
          </div>
          <fieldset class="kit">
            <legend>{t.equipment}</legend>
            <p class="soft">{t.equipmentText}</p>
            <div class="row">
              <button type="button" class="button quiet" aria-pressed={form.equipment.length === 0} onClick={() => setForm({ ...form, equipment: [] })}>{t.kitNone}</button>
              <button type="button" class="button quiet" aria-pressed={GYM.every((x) => form.equipment.includes(x))} onClick={() => setForm({ ...form, equipment: GYM })}>{t.kitGym}</button>
            </div>
            <div class="boxes">{gear.filter(([id]) => USUAL.has(id)).map(tick)}</div>
            <details><summary>{t.kitMore}{others > 0 && <span class="soft"> ({fill(t.kitTicked[plural(others, language)], { n: others })})</span>}</summary><div class="boxes">{gear.filter(([id]) => !USUAL.has(id)).map(tick)}</div></details>
          </fieldset>
          <label class="check"><input type="checkbox" checked={form.quiet} onChange={(e) => setForm({ ...form, quiet: e.currentTarget.checked })} />{t.quiet}</label>
          {all && form.prefer.length > 0 && <fieldset class="kit"><legend>{t.prefer}</legend><p class="soft">{t.preferText}</p><div class="boxes">{form.prefer.map((s) => <label class="check" key={s}><input type="checkbox" checked onChange={() => setForm({ ...form, prefer: form.prefer.filter((x) => x !== s) })} />{all.bySlug.get(s)!.name}</label>)}</div></fieldset>}
          <div class="row"><button class="button" disabled={!all}>{t.make}</button><button type="button" class="button quiet" onClick={() => open({ at: 'check' })}>{t.back}</button></div>
        </form>
      </>
    )
  }
  return (
    <Ready>
      <div class="row">
        <button type="button" class="button" onClick={() => open({ at: 'check' })}><Icon name="plus" />{t.create}</button>
        <button type="button" class="button quiet" disabled={!all} onClick={() => open({ at: 'plan', plan: blank(), id: null })}>{t.blank}</button>
        <label class="button quiet filebutton">{t.read}<input type="file" accept="application/json,.json" onChange={(e) => void readFile(e.currentTarget.files?.[0])} /></label>
      </div>
      {message && <p class="error" role="alert">{message}</p>}
      <h2>{t.mine}</h2>
      {mine.length ? <ul class="choices">{mine.map((d) => <li><button type="button" class="link big" onClick={() => open({ at: 'plan', plan: d.data, id: d.id })}>{d.data.name}</button><Second doc={d} language={language} /> <span class="soft">{d.data.sessions.map((s) => s.name).join(' / ')}</span></li>)}</ul> : <p class="soft">{t.none}</p>}
    </Ready>
  )
}

interface EditorProps { language: Language; pictures: string; all: Catalogue; screen: Extract<Screen, { at: 'plan' }>; open: (s: Screen) => void; refresh: () => Promise<void>; another: (p: Profile) => Plan }

function Editor({ language, pictures, all, screen, open, refresh, another }: EditorProps) {
  const t = words[language]
  const [plan, setPlan] = useState(screen.plan)
  const [id, setId] = useState(screen.id)
  const [clean, setClean] = useState(!!screen.id)
  const [swapping, setSwapping] = useState<string | null>(null)
  const [state, setState] = useState<'' | 'copied' | 'sure' | 'calendar'>('')
  const [when, setWhen] = useState(() => ({ first: new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10), time: '18:00', days: plan.sessions.map((_, i) => (Math.round((i * 7) / Math.max(1, plan.sessions.length)) % 7) + 1) }))
  const change = (next: Plan) => { setPlan(next); setClean(false) }
  const items = (s: number, act: (list: Item[]) => Item[]) => change({ ...plan, sessions: plan.sessions.map((x, i) => (i === s ? { ...x, items: act([...x.items]) } : x)) })
  const edit = (s: number, slug: string, part: Partial<Item>) => items(s, (l) => l.map((i) => (i.slug === slug ? { ...i, ...part } : i)))
  const name = (slug: string) => all.bySlug.get(slug)?.name ?? slug

  const save = async () => {
    const doc = await put('program', plan, id ?? undefined)
    setId(doc.id)
    setClean(true)
    history.replaceState(null, '', `#${doc.id}`)
    await refresh()
    return doc.id
  }
  const share = async () => {
    const url = `${location.origin}${location.pathname}#p=${await pack(plan)}`
    if (navigator.share && matchMedia('(pointer: coarse)').matches) return navigator.share({ title: plan.name, url }).catch(() => {})
    await navigator.clipboard.writeText(url)
    setState('copied')
    setTimeout(() => setState(''), 2500)
  }
  const dose = (i: Item) => {
    const long = i.unit === 'seconds' && i.from >= 120
    const n = long ? `${Math.round(i.from / 60)} min` : `${i.from === i.to ? i.from : `${i.from}–${i.to}`}${i.unit === 'seconds' ? ' s' : ''}`
    return `${i.sets > 1 ? fill(t.dose, { s: i.sets, r: n }) : i.unit === 'reps' ? `${n} ${ui[language].common.reps}` : n}${all.bySlug.get(i.slug)?.oneSided && i.part !== 'cardio' ? ` ${t.side}` : ''}${i.rest && i.sets > 1 ? `, ${fill(t.rest, { n: i.rest })}` : ''}`
  }
  const ics = () => {
    const events = plan.sessions.map((s, i) => {
      const start = new Date(`${when.first}T00:00:00Z`)
      const shift = (when.days[i] - (start.getUTCDay() || 7) + 7) % 7
      const day = new Date(start.getTime() + shift * 86400000).toISOString().slice(0, 10)
      return { title: `${plan.name}, ${s.name}`, text: s.items.map((x) => `${name(x.slug)} : ${dose(x)}`).join('\n'), at: `${day}T${when.time}`, minutes: Math.max(10, Math.round(duration(s, all.bySlug) / 60)), id: `${id ?? 'x'}-${i}-${when.first}` }
    })
    download(new Blob([calendar(events, plan.weeks, new Date())], { type: 'text/calendar' }), 'movepedia.ics')
    setState('')
  }
  const days = Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(2024, 0, 1 + i)).toLocaleDateString(language, { weekday: 'long', timeZone: 'UTC' }))
  const sets = [...volume(plan, all.bySlug)].sort((a, b) => b[1] - a[1])
  const most = Math.max(1, ...sets.map(([, n]) => n))
  const swaps = (slug: string) => {
    const of = all.bySlug.get(slug)!
    const profile = plan.profile
    return alternatives(of, (profile ? pool({ ...profile, quiet: false }, all.entries) : all.entries).filter((e) => !plan.sessions.some((s) => s.items.some((i) => i.slug === e.slug))), 6, true)
  }

  return (
    <article class="plan" data-title aria-label={plan.name}>
      <p class="no-print"><button type="button" class="link" onClick={() => open({ at: 'home' })}>{t.all}</button></p>
      {screen.shared && !id && <p class="note no-print">{t.shared}</p>}
      <div class="field title"><label class="hidden" for="plan-name">{t.rename}</label><input id="plan-name" class="input" maxLength={120} value={plan.name} onInput={(e) => change({ ...plan, name: e.currentTarget.value })} /></div>
      <div class="row no-print actions">
        <button type="button" class="button" disabled={clean} onClick={() => void save()}><Icon name="check" />{clean ? t.saved : screen.shared && !id ? t.keep : t.save}</button>
        {plan.profile && !id && <button type="button" class="button quiet" onClick={() => change(another({ ...plan.profile!, seed: plan.profile!.seed + 1 }))}>{t.another}</button>}
        <button type="button" class="button quiet" title={t.shareText} onClick={() => void share()}><Icon name="share" /><span aria-live="polite">{state === 'copied' ? t.copied : t.share}</span></button>
        <button type="button" class="button quiet" onClick={() => print()}><Icon name="print" />{t.print}</button>
        <button type="button" class="button quiet" aria-expanded={state === 'calendar'} onClick={() => setState(state === 'calendar' ? '' : 'calendar')}><Icon name="calendar" />{t.calendar}</button>
        <button type="button" class="button quiet" onClick={() => download(new Blob([JSON.stringify(plan, null, 2)], { type: 'application/json' }), 'movepedia-programme.json')}><Icon name="save" />{t.file}</button>
        {id && <button type="button" class="button quiet" onClick={() => setState('sure')}><Icon name="trash" />{t.delete}</button>}
      </div>
      {state === 'sure' && <p class="note no-print" role="alert">{t.sure} <button type="button" class="button" onClick={() => void remove(id!).then(refresh).then(() => open({ at: 'home' }))}>{t.yes}</button> <button type="button" class="button quiet" onClick={() => setState('')}>{t.no}</button></p>}
      {state === 'calendar' && (
        <form class="plain no-print calendar" onSubmit={(e) => { e.preventDefault(); ics() }}>
          <h2>{t.calendarTitle}</h2>
          <p>{t.calendarText}</p>
          <div class="fields">
            <div class="field"><label for="first">{t.first}</label><input id="first" class="input" type="date" required value={when.first} onInput={(e) => setWhen({ ...when, first: e.currentTarget.value })} /></div>
            <div class="field"><label for="time">{t.time}</label><input id="time" class="input" type="time" required value={when.time} onInput={(e) => setWhen({ ...when, time: e.currentTarget.value })} /></div>
            {plan.sessions.map((s, i) => <div class="field"><label for={`day-${i}`}>{s.name}</label><select id={`day-${i}`} class="input" value={when.days[i] ?? 1} onChange={(e) => setWhen({ ...when, days: Object.assign([...when.days], { [i]: Number(e.currentTarget.value) }) })}>{days.map((d, k) => <option value={k + 1}>{d}</option>)}</select></div>)}
          </div>
          <button class="button">{t.make2}</button>
        </form>
      )}
      {plan.missing.map((m) => <p class="note">{t.missing[m as keyof typeof t.missing] ?? m}</p>)}

      {plan.sessions.map((s, si) => (
        <section class="session">
          <header>
            <h2><label class="hidden" for={`s-${si}`}>{t.rename}</label><input id={`s-${si}`} class="input" maxLength={80} value={s.name} onInput={(e) => change({ ...plan, sessions: plan.sessions.map((x, i) => (i === si ? { ...x, name: e.currentTarget.value } : x)) })} /></h2>
            <p>{fill(t.about, { n: Math.round(duration(s, all.bySlug) / 60) })}</p>
            {s.items.length > 0 && <button type="button" class="button no-print" onClick={() => void save().then((doc) => (location.href = link(language, `/log/?program=${doc}&session=${si}`)))}><Icon name="play" solid />{t.train}</button>}
          </header>
          {PARTS.filter((p) => s.items.some((i) => i.part === p)).map((p) => (
            <>
              <h3>{t.parts[p]}</h3>
              <ol class="moves">
                {s.items.filter((i) => i.part === p).map((i) => (
                  <li key={i.slug}>
                    <img src={`${pictures}${i.slug}.webp`} alt="" width={96} height={96} loading="lazy" />
                    <div>
                      <p><a href={link(language, `/exercises/${i.slug}/`)}>{name(i.slug)}</a></p>
                      <p><strong>{dose(i)}</strong></p>
                      <p class="soft small">{t.jobs[(i.job ?? i.part) as keyof typeof t.jobs] ?? ''}</p>
                      <details class="no-print">
                        <summary>{ui[language].common.edit}</summary>
                        <div class="dose">
                          {([['sets', t.sets, 1, 20], ['from', `${i.unit === 'reps' ? t.reps : t.seconds}, ${t.from.toLowerCase()}`, 1, 7200], ['to', t.to, 1, 7200], ['rest', t.restLabel, 0, 900]] as const).map(([key, label, low, high]) => <label>{label}<Field class="input" type="number" min={low} max={high} value={i[key]} read={(text) => { const n = text ? Math.round(Number(text)) : NaN; if (n >= low && n <= high) edit(si, i.slug, key === 'from' ? { from: n, to: Math.max(n, i.to) } : key === 'to' ? { to: n, from: Math.min(n, i.from) } : { [key]: n }) }} /></label>)}
                        </div>
                        <div class="row">
                          <button type="button" class="button quiet" aria-expanded={swapping === `${si}/${i.slug}`} onClick={() => setSwapping(swapping === `${si}/${i.slug}` ? null : `${si}/${i.slug}`)}>{t.swap}</button>
                          <button type="button" class="button quiet square" aria-label={t.up} title={t.up} onClick={() => items(si, (l) => { const a = l.findIndex((x) => x.slug === i.slug); if (a > 0) [l[a - 1], l[a]] = [l[a], l[a - 1]]; return l })}><Icon name="up" /></button>
                          <button type="button" class="button quiet square" aria-label={t.down} title={t.down} onClick={() => items(si, (l) => { const a = l.findIndex((x) => x.slug === i.slug); if (a < l.length - 1) [l[a + 1], l[a]] = [l[a], l[a + 1]]; return l })}><Icon name="down" /></button>
                          <button type="button" class="button quiet" onClick={() => items(si, (l) => l.filter((x) => x.slug !== i.slug))}><Icon name="trash" />{t.remove}</button>
                        </div>
                        {swapping === `${si}/${i.slug}` && (
                          <div class="swaps">
                            <p>{fill(t.swapFor, { x: name(i.slug) })}</p>
                            {swaps(i.slug).length ? <ul>{swaps(i.slug).map((e) => <li><button type="button" onClick={() => { items(si, (l) => l.map((x) => (x.slug === i.slug ? { ...x, slug: e.slug, ...(e.measure === (x.unit === 'reps' ? 'reps' : 'time') ? {} : { unit: e.measure === 'reps' ? ('reps' as const) : ('seconds' as const), from: e.measure === 'reps' ? 8 : 30, to: e.measure === 'reps' ? 12 : 45 }) } : x))); setSwapping(null) }}><img src={`${pictures}${e.slug}.webp`} alt="" width={72} height={72} />{e.name}</button></li>)}</ul> : <p class="soft">{t.noSwap}</p>}
                          </div>
                        )}
                      </details>
                    </div>
                  </li>
                ))}
              </ol>
            </>
          ))}
          <div class="no-print more">
            <details><summary class="button quiet"><Icon name="plus" />{t.addExercise}</summary><Finder catalogue={all} label={t.find} pictures={pictures} pick={(e) => items(si, (l) => (l.some((x) => x.slug === e.slug) ? l : [...l, e.measure === 'time' ? { slug: e.slug, part: 'main', sets: 3, from: 30, to: 45, unit: 'seconds', rest: 60 } : { slug: e.slug, part: 'main', sets: 3, from: 8, to: 12, unit: 'reps', rest: 90 }]))} /></details>
            {plan.sessions.length > 1 && <button type="button" class="button quiet" onClick={() => change({ ...plan, sessions: plan.sessions.filter((_, i) => i !== si) })}>{t.removeSession}</button>}
          </div>
        </section>
      ))}
      {plan.sessions.length < 14 && <p class="no-print"><button type="button" class="button quiet" onClick={() => change({ ...plan, sessions: [...plan.sessions, { name: fill(t.session, { n: plan.sessions.length + 1 }), items: [] }] })}><Icon name="plus" />{t.addSession}</button></p>}

      <div class="notes">
        <section><h2>{t.how}</h2><ul>{t.howText.map((x) => <li>{x}</li>)}</ul><p><strong>{t.stopRule}</strong></p></section>
        {sets.length > 0 && <section class="no-print"><h2>{t.volume}</h2><table class="volume"><tbody>{sets.map(([m, n]) => <tr><th scope="row">{all.names.muscles[m]}</th><td><i style={{ width: `${(100 * n) / most}%` }} /><span>{n}</span></td></tr>)}</tbody></table></section>}
        <section><h2>{t.why}</h2><p>{t.rules} <a href="https://doi.org/10.1249/MSS.0000000000003897">ACSM</a>, <a href="https://doi.org/10.1136/bjsports-2020-102955">WHO</a>.</p></section>
      </div>
    </article>
  )
}
