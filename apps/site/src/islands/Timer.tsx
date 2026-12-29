import type { Language } from '@movepedia/data'
import { at, clock, length, PRESETS, steps, type Intervals, type Step } from '@movepedia/coach/timer'
import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { Field } from '@/components/Field'
import { Icon } from '@/components/Icon'
import { Ready } from '@/components/Ready'
import { tools } from '@/i18n/tools'
import { fill } from '@/i18n/ui'
import { beep, hush, wake } from '@/lib/beep'
import { useClock } from '@/lib/clock'

const LIMITS: Record<keyof Intervals, [number, number]> = { ready: [0, 120], work: [5, 3600], rest: [0, 1800], rounds: [1, 60], blocks: [1, 20], pause: [0, 1800] }

/** Sets every sound from this moment to the end. */
function plan(list: Step[], from: number) {
  let end = 0
  for (const [i, s] of list.entries()) {
    end += s.seconds
    const left = end - from / 1000
    for (const k of [3, 2, 1]) if (left - k > 0 && s.seconds > k) beep(left - k, false)
    if (left > 0) beep(left, true, i === list.length - 1 ? 0.7 : 0.3)
  }
}

export default function Timer({ language }: { language: Language }) {
  const t = tools[language].timer
  const [preset, setPreset] = useState('tabata')
  const [own, setOwn] = useState<Intervals>(PRESETS.tabata)
  const [sound, setSound] = useState(true)
  const [laps, setLaps] = useState<number[]>([])
  const time = useClock()
  const spoken = useRef(-1)
  const watch = preset === 'watch'
  const list = useMemo(() => steps(own), [own])
  const begun = time.going || time.time > 0
  const place = watch ? null : at(list, time.time)
  const done = !!place?.done
  const step = place && !place.done ? place : null

  useEffect(() => {
    if (done && time.going) time.hold()
  }, [done])
  useEffect(() => hush, [])

  const start = () => {
    wake()
    if (sound && !watch) plan(list, time.exact())
    time.start()
  }
  const pause = () => { hush(); time.hold() }
  const stop = () => { hush(); time.reset(); setLaps([]); spoken.current = -1 }
  const again = () => { hush(); time.reset(); wake(); if (sound) plan(list, 0); time.restart() }
  const change = (key: keyof Intervals, value: string) => {
    const [low, high] = LIMITS[key]
    const n = Math.round(Number(value))
    if (value === '' || !Number.isFinite(n)) return
    setPreset('own')
    setOwn({ ...own, [key]: Math.min(high, Math.max(low, n)) })
  }
  const next = step && list[step.index + 1]
  const whole = length(list) * 1000
  return (
    <Ready class="timer">
      <div class={`face ${watch ? 'ready' : done ? 'done' : (step?.step.kind ?? 'ready')}${begun ? ' begun' : ''}`}>
        {watch ? <p class="digits" role="timer">{clock(time.time, true)}</p> : (
          <>
            <p class="kind" aria-live="assertive">{done ? t.done : step ? t.kinds[step.step.kind] : ''}</p>
            <p class="digits" role="timer">{done ? clock(0) : clock(Math.ceil((step?.left ?? 0) / 1000) * 1000)}</p>
            <p class="round">
              {step && step.step.round > 0 && <>{fill(t.round, { n: step.step.round, m: own.rounds })}{own.blocks > 1 && `, ${fill(t.block, { n: step.step.block, m: own.blocks })}`}</>}
              {next && <span>{fill(t.next, { x: `${t.kinds[next.kind].toLowerCase()} ${clock(next.seconds * 1000)}` })}</span>}
            </p>
            <div class="bar" style={{ '--at': `${Math.min(100, (100 * time.time) / whole)}%` }} />
          </>
        )}
      </div>
      <div class="row buttons">
        {done ? <button type="button" class="button" onClick={again}><Icon name="play" solid />{t.again}</button>
          : time.going ? <button type="button" class="button" onClick={pause}><Icon name="pause" />{t.hold}</button>
          : <button type="button" class="button" onClick={start}><Icon name="play" solid />{begun ? t.go : t.start}</button>}
        {watch && time.going && <button type="button" class="button quiet" onClick={() => setLaps([time.exact(), ...laps])}><Icon name="flag" />{t.lap}</button>}
        {begun && <button type="button" class="button quiet" onClick={stop}>{t.stop}</button>}
        {!watch && <label class="check"><input type="checkbox" checked={sound} onChange={(e) => { setSound(e.currentTarget.checked); if (!e.currentTarget.checked) hush(); else if (time.going) { wake(); plan(list, time.exact()) } }} />{t.sound}</label>}
      </div>
      {laps.length > 0 && <ol class="laps" reversed aria-label={t.laps}>{laps.map((l, i) => <li>{clock(l - (laps[i + 1] ?? 0), true)} <span class="soft">{clock(l, true)}</span></li>)}</ol>}
      {!begun && (
        <form class="settings" onSubmit={(e) => { e.preventDefault(); start() }}>
          <div class="field wide">
            <label for="preset">{t.preset}</label>
            <select id="preset" class="input" value={preset} onChange={(e) => { const v = e.currentTarget.value; setPreset(v); if (PRESETS[v]) setOwn(PRESETS[v]) }}>
              {(['tabata', 'even', 'circuit', 'minute', 'own', 'watch'] as const).map((p) => <option value={p}>{t[p]}</option>)}
            </select>
          </div>
          {!watch && (['ready', 'work', 'rest', 'rounds', 'blocks', 'pause'] as const).map((k) => (
            <div class="field"><label for={`t-${k}`}>{t[k]}</label><Field id={`t-${k}`} class="input" type="number" inputMode="numeric" min={LIMITS[k][0]} max={LIMITS[k][1]} value={own[k]} read={(text) => change(k, text)} /></div>
          ))}
          {!watch && <p class="wide">{fill(t.whole, { t: clock(whole) })}</p>}
          <p class="wide soft small">{t.screen}</p>
        </form>
      )}
    </Ready>
  )
}
