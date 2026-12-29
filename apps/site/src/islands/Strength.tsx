import type { Language } from '@movepedia/data'
import { loadFor, MAX_REPS, oneRepMax, plates } from '@movepedia/coach/strength'
import { useState } from 'preact/hooks'
import { Ready } from '@/components/Ready'
import { tools } from '@/i18n/tools'
import { fill } from '@/i18n/ui'

type Unit = 'kg' | 'lb'
const SETS: Record<Unit, { bars: number[]; plates: number[]; step: number }> = {
  kg: { bars: [20, 15, 10, 7], plates: [25, 20, 15, 10, 5, 2.5, 1.25, 0.5], step: 0.5 },
  lb: { bars: [45, 35, 25, 15], plates: [45, 35, 25, 10, 5, 2.5], step: 1 },
}
const read = (s: string) => Number(s.replace(',', '.'))

export default function Strength({ language }: { language: Language }) {
  const t = tools[language].strength
  const [unit, setUnit] = useState<Unit>('kg')
  const [load, setLoad] = useState('')
  const [reps, setReps] = useState('')
  const [target, setTarget] = useState('')
  const [bar, setBar] = useState(20)
  const [own, setOwn] = useState<Record<number, number>>(Object.fromEntries(SETS.kg.plates.map((p) => [p, 2])))
  const say = (n: number) => n.toLocaleString(language, { maximumFractionDigits: 2 })
  const round = (n: number) => Math.round(n / SETS[unit].step) * SETS[unit].step
  const r = read(reps)
  const found = oneRepMax(read(load), r)
  const bars = read(target) > 0 ? plates(read(target), bar, Object.entries(own).map(([w, pairs]) => ({ weight: Number(w), pairs }))) : undefined
  const swap = (u: Unit) => {
    setUnit(u)
    setBar(SETS[u].bars[0])
    setOwn(Object.fromEntries(SETS[u].plates.map((p) => [p, 2])))
  }
  return (
    <Ready class="tool">
      <section>
        <div class="fields">
          <div class="field"><label for="unit">{t.unit}</label><select id="unit" class="input" value={unit} onChange={(e) => swap(e.currentTarget.value as Unit)}><option value="kg">kg</option><option value="lb">lb</option></select></div>
          <div class="field"><label for="load">{t.weight} ({unit})</label><input id="load" class="input" inputMode="decimal" autocomplete="off" value={load} onInput={(e) => setLoad(e.currentTarget.value)} /></div>
          <div class="field"><label for="reps">{t.reps}</label><input id="reps" class="input" inputMode="numeric" autocomplete="off" value={reps} onInput={(e) => setReps(e.currentTarget.value)} /></div>
        </div>
        <div class="answer" role="status">
          {found ? (
            <>
              <p>{t.max}</p>
              <p class="big">{say(round(found.mean))} {unit}</p>
              {found.low !== found.high && <p>{fill(t.between, { a: say(round(found.low)), b: say(round(found.high)), u: unit })}</p>}
            </>
          ) : <p>{r > MAX_REPS ? fill(t.refuse, { n: MAX_REPS }) : t.type}</p>}
        </div>
        {found && (
          <div class="scroll">
            <h2>{t.table}</h2>
            <table>
              <thead><tr><th scope="col">{t.times}</th><th scope="col">{t.load}</th><th scope="col">{t.share}</th><th><span class="hidden">{t.plates}</span></th></tr></thead>
              <tbody>
                {[1, 2, 3, 5, 8, 10].map((n) => {
                  const w = round(loadFor(found.mean, n)!)
                  return <tr><th scope="row">{n}</th><td>{say(w)} {unit}</td><td>{Math.round((100 * w) / found.mean)} %</td><td><button type="button" class="link" onClick={() => { setTarget(say(w)); document.getElementById('target')?.focus() }}>{t.use}</button></td></tr>
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section>
        <h2>{t.plates}</h2>
        <div class="fields">
          <div class="field"><label for="target">{t.target} ({unit})</label><input id="target" class="input" inputMode="decimal" autocomplete="off" value={target} onInput={(e) => setTarget(e.currentTarget.value)} /></div>
          <div class="field"><label for="bar">{t.bar}</label><select id="bar" class="input" value={bar} onChange={(e) => setBar(Number(e.currentTarget.value))}>{SETS[unit].bars.map((b) => <option value={b}>{b} {unit}</option>)}</select></div>
        </div>
        <div class="answer" role="status">
          {bars === null && <p>{t.low}</p>}
          {bars && (
            <>
              <p>{t.side}</p>
              {bars.perSide.length ? (
                <div class="barbell" role="img" aria-label={bars.perSide.map((p) => `${say(p)} ${unit}`).join(', ')}>
                  <i class="sleeve" />
                  {bars.perSide.map((p) => <span style={{ '--size': `${Math.round(34 + 66 * Math.sqrt(p / SETS[unit].plates[0]))}%` }}><b>{say(p)}</b></span>)}
                  <i class="end" />
                </div>
              ) : <p class="big">{t.none}</p>}
              <p>{bars.missing > 0 ? fill(t.missing, { t: say(bars.total), m: say(bars.missing), u: unit }) : fill(t.total, { t: say(bars.total), u: unit })}</p>
            </>
          )}
        </div>
        <fieldset>
          <legend>{t.own}</legend>
          <div class="own">
            {SETS[unit].plates.map((p) => <label><span>{say(p)} {unit}</span><input class="input" type="number" min={0} max={12} value={own[p]} onInput={(e) => setOwn({ ...own, [p]: Math.max(0, Math.min(12, Number(e.currentTarget.value) || 0)) })} /></label>)}
          </div>
        </fieldset>
      </section>
    </Ready>
  )
}
