import type { Player, View } from '@movepedia/player'
import { bodyFile, motionFile, supported } from '@movepedia/player/before'
import type { Language } from '@movepedia/data'
import { useEffect, useRef, useState } from 'preact/hooks'
import { Icon } from '@/components/Icon'
import { colon, fill, ui } from '@/i18n/ui'
import { ahead } from '@/lib/ahead'
import { base, link, load } from '@/lib/client'
import { body as rememberedBody, plainBody, setBody as remember, type BodyName } from '@/lib/settings'
import { SaveFile } from './SaveFile'

export interface Wrong { form: string | null; label: string; fix: string }
interface Props {
  language: Language
  slug: string
  name: string
  media: string
  poster: string | null
  /** Parts of the body that work. */
  primary: string[]
  secondary: string[]
  mistakes: Wrong[]
  /** Bodies that can show this movement. */
  bodies?: BodyName[]
  /** Only the figure and its main controls, for the first page and for other sites. */
  small?: boolean
  /** Wait for a click before loading 3D. */
  wait?: boolean
}
interface Part { name?: string; muscle?: string }

const RATES = [1, 0.5, 0.25]

export default function Movement({ language, slug, name, media, poster, primary, secondary, mistakes, bodies = ['female', 'male'], small = false, wait = false }: Props) {
  const t = ui[language].player
  const x = ui[language].exercise
  const host = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const line = useRef<HTMLInputElement>(null)
  const player = useRef<Player | null>(null)
  /** The page is drawn before this program arrives: until then, its button does nothing and says so. */
  const [live, setLive] = useState(false)
  const [state, setState] = useState<'still' | 'loading' | 'ready' | 'failed' | 'unsupported'>('still')
  const [playing, setPlaying] = useState(true)
  const [speed, setSpeed] = useState(1)
  const [view, setView] = useState<View>('best')
  const [body, setBody] = useState<BodyName>('male')
  const [deep, setDeep] = useState(false)
  const [form, setForm] = useState('good')
  const [picked, setPicked] = useState<{ name: string; muscle?: string; muscleName?: string } | null>(null)

  const start = async () => {
    if (!host.current || player.current || state === 'loading') return
    if (!supported()) return setState('unsupported')
    setState('loading')
    const asked = rememberedBody()
    const own = bodies.includes(asked) ? asked : plainBody(asked)
    const files = ahead(media, motionFile(slug, own), bodyFile(own))
    try {
      const { Player } = await import('@movepedia/player')
      const p = new Player(host.current, { base: base + media, ahead: files, label: fill(t.label, { name }) })
      player.current = p
      setBody(own)
      setPlaying(p.playing)
      p.on('play', setPlaying)
      p.on('speed', setSpeed)
      p.on('time', (time) => {
        if (!line.current) return
        line.current.value = String(time)
        line.current.style.setProperty('--at', `${time * 100}%`)
        // What a screen reader says: "71 %", not "0.711".
        const told = `${Math.round(time * 100)} %`
        if (line.current.getAttribute('aria-valuetext') !== told) line.current.setAttribute('aria-valuetext', told)
      })
      p.on('pick', async (part) => {
        const id = part ? (part.base ?? part.id) : null
        p.choose(id)
        if (!id || !part) return setPicked(null)
        const [parts, names] = await Promise.all([load<Record<string, Part>>(`/data/v1/anatomy.${language}.json`), load<{ muscles: Record<string, string> }>(`/data/v1/names.${language}.json`)])
        const own = parts[id]
        setPicked({ name: own?.name ?? part.names[language] ?? part.names.en, muscle: own?.muscle, muscleName: own?.muscle && names.muscles[own.muscle] })
      })
      await p.load(slug, own, { primary, secondary })
      setState('ready')
    } catch (error) {
      player.current?.dispose()
      player.current = null
      // Firefox stops every download as soon as somebody follows a link: the page has only a moment left, and nothing has failed.
      setTimeout(() => {
        console.error(error)
        setState('failed')
      }, 700)
    }
  }

  useEffect(() => setLive(true), [])
  useEffect(() => {
    const slow = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    if (wait || slow?.saveData || /2g$/.test(slow?.effectiveType ?? '')) return
    // After the page itself: the text comes first.
    if (typeof requestIdleCallback === 'function') {
      const idle = requestIdleCallback(() => void start(), { timeout: 1500 })
      return () => cancelIdleCallback(idle)
    }
    const later = setTimeout(() => void start(), 300)
    return () => clearTimeout(later)
  }, [])
  useEffect(() => () => player.current?.dispose(), [])

  const p = () => player.current!
  const ready = state === 'ready'
  const show = async (next: string) => {
    if (!ready) await start()
    if (!player.current) return
    setForm(next)
    await p().show(next)
    await p().compare(next !== 'good')
    if (!p().playing && !matchMedia('(prefers-reduced-motion: reduce)').matches) p().play()
    if (next !== 'good') frame.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  const swap = async (next: BodyName) => {
    setBody(next)
    remember(next)
    await p().load(slug, next)
  }
  const views: [View, string][] = [['best', t.best], ['front', t.front], ['side', t.side], ['back', t.behind]]
  const wrong = mistakes.find((m) => m.form === form)

  return (
    <div class={`movement${small ? ' small' : ''}${live ? '' : ' early'}`}>
      <div class="stage" ref={frame}>
        <div class="picture">
          {poster && <img class={`poster${ready ? ' paper' : state === 'still' || state === 'loading' ? ' one' : ''}`} src={base + poster} alt={fill(t.label, { name })} width={1260} height={420} />}
          <div class="canvas no-print" ref={host} hidden={state === 'unsupported' || state === 'failed'} />
          {ready && wrong && (
            <div class="sides no-print" aria-hidden="true"><span>{x.good}</span><span>{wrong.label}</span></div>
          )}
          {state === 'still' && <button type="button" class="button start no-print" disabled={!live} onClick={() => void start()}><Icon name="play" solid />{t.start}</button>}
          {state === 'loading' && <p class="status" role="status">{t.loading}</p>}
          {state === 'failed' && <p class="status" role="alert">{t.failed} <button type="button" class="button" onClick={() => void start()}>{t.retry}</button></p>}
          {state === 'unsupported' && <p class="status">{t.unsupported}</p>}
          {picked && (
            <div class="picked no-print" role="status">
              <strong>{picked.name}</strong>
              {picked.muscle && <a href={link(language, `/muscles/${picked.muscle}/`)}>{picked.muscleName}{colon(language)}{t.see.toLowerCase()}</a>}
              <button type="button" aria-label={t.close} onClick={() => { p().choose(null); setPicked(null) }}><Icon name="close" /></button>
            </div>
          )}
        </div>
        <input ref={line} class="floor no-print" type="range" min={0} max={1} step={0.001} defaultValue="0" aria-label={t.time} disabled={!ready}
          onInput={(e) => { p().play(false); p().seek(Number(e.currentTarget.value) * 0.9999) }} />
      </div>

      <div class="controls no-print" role="group" aria-label={x.animation}>
        <button type="button" class="button" disabled={!ready} onClick={() => p().play(!playing)}><Icon name={playing ? 'pause' : 'play'} solid={!playing} />{playing ? t.pause : t.play}</button>
        <button type="button" class="button quiet square" disabled={!ready} aria-label={t.back} title={t.back} onClick={() => p().step(-1)}><Icon name="back" /></button>
        <button type="button" class="button quiet square" disabled={!ready} aria-label={t.next} title={t.next} onClick={() => p().step(1)}><Icon name="next" /></button>
        <label class="pick"><span class="hidden">{t.slower}</span>
          <select class="input" disabled={!ready} value={String(speed)} onChange={(e) => (p().speed = Number(e.currentTarget.value))}>
            {RATES.map((r) => <option value={String(r)}>{t.slower} {r.toLocaleString(language)}×</option>)}
          </select>
        </label>
        <label class="pick"><span class="hidden">{t.view}</span>
          <select class="input" disabled={!ready} value={view} onChange={(e) => { const v = e.currentTarget.value as View; setView(v); p().look(v) }}>
            {views.map(([v, label]) => <option value={v}>{label}</option>)}
          </select>
        </label>
        {!small && <>
          <label class="pick"><span class="hidden">{t.body}</span>
            <select class="input" disabled={!ready} value={body} onChange={(e) => void swap(e.currentTarget.value as BodyName)}>
              {bodies.map((b) => <option value={b}>{t.bodies[b]}</option>)}
            </select>
          </label>
          <span class="zoom">
            <button type="button" class="button quiet square" disabled={!ready} aria-label={t.zoomOut} title={t.zoomOut} onClick={() => p().zoomBy(1 / 1.3)}><Icon name="minus" /></button>
            <button type="button" class="button quiet square" disabled={!ready} aria-label={t.zoomIn} title={t.zoomIn} onClick={() => p().zoomBy(1.3)}><Icon name="plus" /></button>
          </span>
          <button type="button" class="button quiet" disabled={!ready || body.includes('-')} aria-pressed={deep} onClick={() => { p().deep = !deep; setDeep(!deep) }}><Icon name="eye" />{t.deep}</button>
          <details class="menu">
            <summary class="button quiet"><Icon name="save" />{t.export}</summary>
            {ready && <SaveFile language={language} slug={slug} player={p} />}
          </details>
        </>}
      </div>
      <div role="status" class="no-print">{!small && body.includes('-') && <p class="note small">{t.shapeNote}</p>}</div>
      {!small && <p class="soft small help no-print">{t.help} <span class="keys">{t.keys}</span></p>}

      {!small && mistakes.length > 0 && (
        <section class="mistakes" aria-labelledby="mistakes">
          <h2 id="mistakes">{x.mistakes}</h2>
          <p class="soft no-print">{x.mistakesText}</p>
          <ul>
            <li class="no-print"><button type="button" class="button quiet" aria-pressed={form === 'good'} disabled={!live} onClick={() => void show('good')}><Icon name="check" />{x.good}</button></li>
            {mistakes.map((m) => (
              <li class={m.form && m.form === form ? 'on' : ''}>
                <button type="button" class="button quiet" aria-pressed={!!m.form && m.form === form} disabled={!live || !m.form} onClick={() => m.form && void show(m.form)}><Icon name="close" />{m.label}</button>
                <p>{m.fix}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
