import type { Language } from '@movepedia/data'
import { FREE } from '@movepedia/data/catalogue'
import { choose, complete, understand, type Understood } from '@movepedia/coach/assistant'
import { GOALS } from '@movepedia/coach/program'
import { concern, type Concern } from '@movepedia/coach/safety'
import { useEffect, useState } from 'preact/hooks'
import { Field } from '@/components/Field'
import { Plate, type PlateWords } from '@/components/Plate'
import { Ready } from '@/components/Ready'
import { program as words } from '@/i18n/program'
import { assistant } from '@/i18n/assistant'
import { errors } from '@/i18n/errors'
import { api, codeOf } from '@/lib/api'
import { catalogue, link, type Catalogue } from '@/lib/client'
import { ready } from '@/lib/wish'

interface Props { language: Language; plate: { page: string; pictures: string; words: PlateWords }; guides: Record<string, { title: string; short: string }> }
type By = 'rules' | 'groq' | 'cloudflare'

/** What was said later completes what was said before. */
const join = (before: Understood | null, now: Understood): Understood =>
  !before ? now : { ...now, intent: now.intent === 'unclear' || (before.intent === 'program' && now.intent !== 'guide') ? before.intent : now.intent, goal: now.goal ?? before.goal, level: now.level ?? before.level, days: now.days ?? before.days, minutes: now.minutes ?? before.minutes, quiet: now.quiet ?? before.quiet, equipment: [...new Set([...before.equipment, ...now.equipment])], prefer: [...new Set([...now.prefer, ...before.prefer])].slice(0, 12) }

export default function Assistant({ language, plate, guides }: Props) {
  const t = assistant[language]
  const p = words[language]
  const [all, setAll] = useState<Catalogue | null>(null)
  const [message, setMessage] = useState('')
  const [said, setSaid] = useState<string[]>([])
  const [ai, setAi] = useState(false)
  const [busy, setBusy] = useState(false)
  const [wish, setWish] = useState<Understood | null>(null)
  const [by, setBy] = useState<By>('rules')
  const [stop, setStop] = useState<Concern | null>(null)
  const [notice, setNotice] = useState('')
  useEffect(() => void catalogue(language).then(setAll, () => setNotice(errors[language].offline)), [])

  const ask = async (text: string) => {
    if (!all || text.trim().length < 3) return
    setNotice('')
    setSaid((s) => [...s, text])
    setMessage('')
    const worry = concern(text)
    if (worry) return setStop(worry)
    setBusy(true)
    const { choices, mentioned, exact } = choose(all.entries, text)
    let found = understand(text, { mentioned })
    let from: By = 'rules'
    if (ai) {
      try {
        const answer = await api<{ health?: Concern; wish?: Understood; by?: By }>('POST', '/assistant', { language, message: text.slice(0, 500), choices, adult: true })
        if (answer.health) {
          setBusy(false)
          return setStop(answer.health)
        }
        if (answer.wish) [found, from] = [complete(found, answer.wish, exact), answer.by ?? 'groq']
      } catch (e) {
        setNotice(codeOf(e) === 'visitor_limit' ? t.limit : t.noAi)
      }
    }
    setWish(join(wish, found))
    setBy(from)
    setBusy(false)
  }
  const again = () => { setWish(null); setStop(null); setSaid([]); setNotice('') }
  const go = () => {
    if (!wish) return
    const { goal, level, days, minutes, equipment, quiet, prefer } = wish
    location.href = ready(language, { goal: goal ?? 'health', level: level ?? 'beginner', days: days ?? 3, minutes: minutes ?? 45, equipment, quiet: !!quiet, prefer })
  }
  const names = (slugs: string[]) => slugs.flatMap((s) => all?.bySlug.get(s) ?? [])
  const unsaid = (x: unknown) => x === null && <span class="soft small">{t.unsaid}</span>
  const gear = all ? Object.entries(all.names.equipment).filter(([id]) => !FREE.has(id) && all.entries.some((e) => e.equipment.includes(id))) : []
  const guide = wish?.guide ? guides[wish.guide] : null
  const lost = wish?.intent === 'unclear'

  return (
    <Ready class="service">
      {said.length > 0 && <ul class="said">{said.map((s) => <li>{s}</li>)}</ul>}
      {stop && (
        <section class="note read" role="alert">
          <p>{t.stops[stop]}</p>
          <p><a href={link(language, '/exercises/')}>{t.look}</a></p>
          <button type="button" class="button quiet" onClick={again}>{t.again}</button>
        </section>
      )}
      <div aria-live="polite">
        {notice && <p class="note read">{notice}</p>}
        {!stop && lost && <p class="read"><strong>{t.unclear}</strong></p>}
        {!stop && wish && !lost && <p class="hidden">{guide ? `${t.guide} ${guide.title}` : wish.intent === 'search' ? `${t.found} ${names(wish.prefer).map((e) => e.name).join(', ')}` : t.understood}</p>}
      </div>
      {!stop && wish && all && !lost && (
        <section>
          <p class="soft">{t.by[by]}</p>
          {guide && <><h2>{t.guide}</h2><p class="read"><a href={link(language, `/guides/${wish.guide}/`)}><strong>{guide.title}</strong></a> {guide.short}</p></>}
          {wish.intent === 'search' && <><h2>{t.found}</h2><Plate items={names(wish.prefer)} {...plate} /><p><a href={link(language, '/exercises/')}>{t.all}</a></p></>}
          {wish.intent === 'program' && (
            <form class="understood" onSubmit={(e) => { e.preventDefault(); go() }}>
              <h2>{t.understood}</h2>
              <p class="read">{t.check}</p>
              <div class="fields">
                <div class="field"><label for="goal">{p.goal} {unsaid(wish.goal)}</label><select id="goal" class="input" value={wish.goal ?? 'health'} onChange={(e) => setWish({ ...wish, goal: e.currentTarget.value as (typeof GOALS)[number] })}>{GOALS.map((g) => <option value={g}>{p.goals[g]}</option>)}</select></div>
                <div class="field"><label for="level">{p.level} {unsaid(wish.level)}</label><select id="level" class="input" value={wish.level ?? 'beginner'} onChange={(e) => setWish({ ...wish, level: e.currentTarget.value as 'beginner' })}>{Object.entries(all.names.levels).map(([id, n]) => <option value={id}>{n}</option>)}</select></div>
                <div class="field"><label for="days">{p.days} {unsaid(wish.days)}</label><Field id="days" class="input" type="number" min={1} max={6} required value={wish.days ?? 3} read={(text) => { if (text) setWish({ ...wish, days: Number(text) }) }} /></div>
                <div class="field"><label for="minutes">{p.minutes} (min) {unsaid(wish.minutes)}</label><Field id="minutes" class="input" type="number" min={15} max={90} required value={wish.minutes ?? 45} read={(text) => { if (text) setWish({ ...wish, minutes: Number(text) }) }} /></div>
              </div>
              <details open={wish.equipment.length > 0}><summary>{p.equipment} <span class="soft">{wish.equipment.map((x) => all.names.equipment[x]).join(', ') || all.names.equipment.none}</span></summary><div class="many">{gear.map(([id, n]) => <label class="check"><input type="checkbox" checked={wish.equipment.includes(id)} onChange={(e) => setWish({ ...wish, equipment: e.currentTarget.checked ? [...wish.equipment, id] : wish.equipment.filter((x) => x !== id) })} />{n}</label>)}</div></details>
              <label class="check"><input type="checkbox" checked={!!wish.quiet} onChange={(e) => setWish({ ...wish, quiet: e.currentTarget.checked })} />{p.quiet}</label>
              {wish.prefer.length > 0 && <fieldset><legend>{t.prefer}</legend><div class="many">{names(wish.prefer).map((e) => <label class="check"><input type="checkbox" checked onChange={() => setWish({ ...wish, prefer: wish.prefer.filter((s) => s !== e.slug) })} />{e.name}</label>)}</div></fieldset>}
              <div class="row"><button class="button">{t.next}</button><button type="button" class="button quiet" onClick={again}>{t.again}</button></div>
            </form>
          )}
        </section>
      )}
      {!stop && (
        <form class="ask" onSubmit={(e) => { e.preventDefault(); void ask(message) }}>
          <div class="field"><label for="message">{t.label}</label><textarea key={said.length} id="message" class="input" rows={3} minLength={3} maxLength={500} required placeholder={said.length ? '' : t.placeholder} aria-describedby="ai-text" value={message} onInput={(e) => setMessage(e.currentTarget.value)} />{wish && !lost && <p class="soft small">{t.refine}</p>}</div>
          <label class="check"><input type="checkbox" checked={ai} onChange={(e) => setAi(e.currentTarget.checked)} />{t.ai}</label>
          <p id="ai-text" class="soft small read">{t.aiText}</p>
          <button class="button" disabled={busy || !all}>{busy ? t.thinking : t.send}</button>
        </form>
      )}
      {!stop && (!said.length || lost) && <section><h2>{t.examples}</h2><ul class="tries">{t.example.map((x) => <li><button type="button" class="link" disabled={!all} onClick={() => void ask(x)}>{x}</button></li>)}</ul></section>}
    </Ready>
  )
}
