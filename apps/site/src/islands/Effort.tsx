import type { Language } from '@movepedia/data'
import { highest, SPREAD, ZONES, zones } from '@movepedia/coach/heart'
import { useState } from 'preact/hooks'
import { Ready } from '@/components/Ready'
import { tools } from '@/i18n/tools'
import { fill } from '@/i18n/ui'

export default function Effort({ language }: { language: Language }) {
  const t = tools[language].effort
  const [age, setAge] = useState('')
  const [rest, setRest] = useState('')
  const a = Number(age)
  const top = age ? highest(a) : null
  const found = top ? zones(a, rest ? Number(rest) : undefined) : null
  const talk = { light: t.talkLight, moderate: t.talkModerate, vigorous: t.talkVigorous }
  return (
    <Ready class="tool">
      <section>
        <div class="fields">
          <div class="field"><label for="age">{t.age}</label><input id="age" class="input" inputMode="numeric" autocomplete="off" value={age} onInput={(e) => setAge(e.currentTarget.value)} /></div>
          <div class="field"><label for="rest">{t.resting}</label><input id="rest" class="input" inputMode="numeric" autocomplete="off" aria-describedby="rest-text" value={rest} onInput={(e) => setRest(e.currentTarget.value)} /><p id="rest-text" class="soft small">{t.restingText}</p></div>
        </div>
        <p role="status">{!age ? '' : a < 18 && a > 0 ? t.adult : !top || !found ? t.bad : fill(t.top, { n: top, s: SPREAD })}</p>
      </section>
      <div class="scroll" role="region" tabIndex={0} aria-label={t.title}>
        <table class="zones">
          <thead><tr><th scope="col">{t.zone}</th><th scope="col">{t.talk}</th><th scope="col">{t.felt}</th>{found && <th scope="col">{t.rate}</th>}</tr></thead>
          <tbody>
            {(['light', 'moderate', 'vigorous'] as const).map((z) => <tr class={z}><th scope="row">{t[z]}</th><td>{talk[z]}</td><td>{ZONES[z].felt.join('–')}</td>{found && <td><strong>{found[z].join('–')}</strong></td>}</tr>)}
          </tbody>
        </table>
      </div>
      <p class="note">{t.care}</p>
    </Ready>
  )
}
