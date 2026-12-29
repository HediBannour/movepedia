/** The few choices that must be known before the page draws. They stay in localStorage, and travel with the export. */
import type { Settings } from '@movepedia/coach/documents'

export type BodyName = NonNullable<Settings['body']>
const BODIES: BodyName[] = ['female', 'male', 'female-large', 'male-large', 'female-old', 'male-old']

const LOOK = 'movepedia:look'
const BODY = 'movepedia:body'
const UNIT = 'movepedia:unit'

const read = (key: string) => {
  try { return localStorage.getItem(key) } catch { return null }
}
const write = (key: string, value: string) => {
  try { localStorage.setItem(key, value) } catch { /* Private windows may refuse: the choice then lasts for this page. */ }
}

export interface Look { theme?: 'light' | 'dark'; comfort?: boolean }
export function look(): Look {
  try { return JSON.parse(read(LOOK) ?? '{}') as Look } catch { return {} }
}
export const setLook = (next: Look) => write(LOOK, JSON.stringify(next))
export const body = (): BodyName => BODIES.find((b) => b === read(BODY)) ?? 'male'
export const setBody = (next: BodyName) => write(BODY, next)
/** The anatomical body of the same sex. */
export const plainBody = (b: BodyName): 'male' | 'female' => (b.startsWith('female') ? 'female' : 'male')
export const unit = (): 'kg' | 'lb' => (read(UNIT) === 'lb' ? 'lb' : 'kg')
export const setUnit = (next: 'kg' | 'lb') => write(UNIT, next)

export function settings(): Settings {
  const { theme, comfort } = look()
  return { ...(theme ? { theme } : {}), ...(comfort ? { comfort } : {}), ...(read(BODY) ? { body: body() } : {}), ...(read(UNIT) ? { unit: unit() } : {}) }
}
export function applySettings(s: Settings) {
  setLook({ ...look(), ...(s.theme ? { theme: s.theme } : {}), ...(s.comfort === undefined ? {} : { comfort: s.comfort }) })
  if (s.body) setBody(s.body)
  if (s.unit) setUnit(s.unit)
}
