/** Weights are kept in kilograms. Readers may see and type pounds. */
import type { SetDone } from '@movepedia/coach/log'
import type { Language } from '@movepedia/data'
import { ui } from '@/i18n/ui'

const POUND = 0.45359237
export type Unit = 'kg' | 'lb'
export const shown = (kg: number, unit: Unit) => (unit === 'lb' ? Math.round((kg / POUND) * 10) / 10 : Math.round(kg * 100) / 100)
export const kept = (value: number, unit: Unit) => (unit === 'lb' ? Math.round(value * POUND * 1000) / 1000 : value)

/** A number as it is typed: with a comma or a point, whatever the language of the browser. Nothing for an empty field, NaN for what is not a number. */
export const typed = (text: string) => (text.trim() ? Number(text.trim().replace(',', '.')) : undefined)
/** A number as it is shown inside a field. */
export const plain = (n: number, language: Language) => n.toLocaleString(language, { maximumFractionDigits: 3, useGrouping: false })
export const number = (n: number, language: Language) => n.toLocaleString(language, { maximumFractionDigits: 1 })
const long = (s: number) => (s >= 120 ? `${Math.floor(s / 60)} min${s % 60 ? ` ${Math.round(s % 60)} s` : ''}` : `${Math.round(s)} s`)

/** One set in words: "10 × 40 kg", "45 s", "5 km, 28 min". */
export function setText(s: SetDone, unit: Unit, language: Language) {
  const weight = s.weight ? `${number(shown(s.weight, unit), language)} ${unit}` : ''
  if (s.reps) return weight ? `${s.reps} × ${weight}` : `${s.reps}`
  const rest = [s.meters ? (s.meters >= 1000 ? `${number(s.meters / 1000, language)} km` : `${number(s.meters, language)} m`) : '', s.seconds ? long(s.seconds) : '', weight].filter(Boolean)
  return rest.join(', ')
}
/** All the sets of an exercise: "3 × 10 × 40 kg" would read as a sum, so each different set is written once with its count. */
export function setsText(sets: SetDone[], unit: Unit, language: Language) {
  const parts: { text: string; n: number }[] = []
  for (const s of sets.filter((x) => x.kind === 'work')) {
    const text = setText(s, unit, language) + (s.reps && !s.weight ? ` ${ui[language].common.reps}` : '')
    const last = parts.at(-1)
    if (last?.text === text) last.n++
    else if (text) parts.push({ text, n: 1 })
  }
  return parts.map((p) => (p.n > 1 ? `${p.text} (${p.n} ${ui[language].common.times})` : p.text)).join(', ')
}

/** "2026-01-31T18:30" of the reader's own clock. */
export const localTime = (ms: number) => new Date(ms - new Date(ms).getTimezoneOffset() * 60000).toISOString().slice(0, 16)
export const dateText = (at: string, language: Language, options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) =>
  new Date(`${at.slice(0, 10)}T00:00:00Z`).toLocaleDateString(language, { ...options, timeZone: 'UTC' }).replace(/(^|\s)1(?=\s\p{L})/u, language === 'fr' ? '$11er' : '$11')
