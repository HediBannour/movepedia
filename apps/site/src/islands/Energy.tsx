import type { Language } from '@movepedia/data'
import { ADULT, needs, type Activity } from '@movepedia/coach/energy'
import { useState } from 'preact/hooks'
import { Ready } from '@/components/Ready'
import { tools } from '@/i18n/tools'
import { land } from '@/lib/land'

export default function Energy({ language }: { language: Language }) {
  const t = tools[language].energy
  const [age, setAge] = useState('')
  const [open, setOpen] = useState<'ask' | 'young' | 'yes'>('ask')
  const [form, setForm] = useState({ sex: 'female' as 'male' | 'female', weight: '', height: '', activity: 'low' as Activity })
  const n = (s: string) => Number(s.replace(',', '.'))
  const say = (x: number) => x.toLocaleString(language)
  if (open === 'young') return <p class="note" role="alert">{t.young}</p>
  if (open === 'ask')
    return (
      <form onSubmit={(e) => { e.preventDefault(); const a = n(age); if (!(a > 0)) return; setOpen(a < ADULT ? 'young' : 'yes'); land(a < ADULT ? '[role=alert]' : '#sex') }}><Ready class="gate">
        <div class="field"><label for="age">{t.gate}</label><input id="age" class="input" inputMode="numeric" autocomplete="off" required pattern="[0-9]{1,3}" value={age} onInput={(e) => setAge(e.currentTarget.value)} /></div>
        <p class="soft">{t.gateText}</p>
        <button class="button">{t.next}</button>
      </Ready></form>
    )
  const filled = form.weight && form.height
  const found = filled ? needs({ sex: form.sex, age: n(age), weight: n(form.weight), height: n(form.height) }, form.activity) : null
  return (
    <Ready class="tool">
      <section>
        <div class="fields">
          <div class="field"><label for="sex">{t.sex}</label><select id="sex" class="input" value={form.sex} onChange={(e) => setForm({ ...form, sex: e.currentTarget.value as 'male' })}><option value="female">{t.female}</option><option value="male">{t.male}</option></select></div>
          <div class="field"><label for="weight">{t.weight}</label><input id="weight" class="input" inputMode="decimal" autocomplete="off" value={form.weight} onInput={(e) => setForm({ ...form, weight: e.currentTarget.value })} /></div>
          <div class="field"><label for="height">{t.height}</label><input id="height" class="input" inputMode="numeric" autocomplete="off" value={form.height} onInput={(e) => setForm({ ...form, height: e.currentTarget.value })} /></div>
        </div>
        <fieldset class="days"><legend>{t.activity}</legend>{(['low', 'active', 'very'] as const).map((a) => <label class="check"><input type="radio" name="activity" checked={form.activity === a} onChange={() => setForm({ ...form, activity: a })} />{t[a]}</label>)}</fieldset>
      </section>
      <section class="answer" role="status">
        {!filled ? null : !found ? <p>{t.bad}</p> : (
          <dl class="energy">
            <dt>{t.rest}</dt><dd><strong>{say(Math.round(found.rest / 10) * 10)} {t.kcal}</strong> {t.restText}</dd>
            <dt>{t.day}</dt><dd><strong>{say(found.day[0])}–{say(found.day[1])} {t.kcal}</strong> {t.dayText}</dd>
            {found.gentle ? (<><dt>{t.less}</dt><dd><strong>{say(found.gentle.less)} {t.kcal}</strong> {t.lessText}</dd><dt>{t.more}</dt><dd><strong>{say(found.gentle.more)} {t.kcal}</strong> {t.moreText}</dd></>) : <dd class="note">{t.thin}</dd>}
          </dl>
        )}
      </section>
      <p class="note">{t.help}</p>
    </Ready>
  )
}
