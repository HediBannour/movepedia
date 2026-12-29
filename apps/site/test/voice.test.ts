import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { silence, speak } from '../src/lib/voice'

type Line = { text: string; onstart: (() => void) | null; onend: (() => void) | null; onerror: (() => void) | null }
const said: string[] = []
let cancelled = 0
/** A browser that takes `each` milliseconds for a line, and that may forget to tell the end. */
function browser(each: (text: string) => number, tells: (n: number) => boolean) {
  let busy: Line | undefined, over: ReturnType<typeof setTimeout> | undefined
  vi.stubGlobal('window', globalThis)
  vi.stubGlobal('SpeechSynthesisUtterance', class { onstart = null; onend = null; onerror = null; constructor(readonly text: string) {} })
  vi.stubGlobal('speechSynthesis', {
    getVoices: () => [{ lang: 'fr-FR', localService: true, default: true }],
    speak(line: Line) {
      if (busy) return // still speaking, as far as it knows
      busy = line
      setTimeout(() => { said.push(line.text); line.onstart?.() }, 30)
      if (tells(said.length)) over = setTimeout(() => { busy = undefined; line.onend?.() }, 30 + each(line.text))
    },
    cancel() { cancelled++; clearTimeout(over); const was = busy; busy = undefined; if (was) setTimeout(() => was.onerror?.(), 5) },
  })
}
const text = 'Pompe\nMains au sol sous les épaules ou un peu plus larges, pieds reculés.\nDescendez la poitrine vers le sol.\nPoussez le sol.'
const lines = text.split('\n')
beforeEach(() => { vi.useFakeTimers(); said.length = 0; cancelled = 0 })
afterEach(() => { silence(); vi.useRealTimers(); vi.unstubAllGlobals() })

it('a browser that tells each end is followed at once', async () => {
  browser((t) => 300 + t.length * 60, () => true)
  const read = speak(text, 'fr')
  const before = cancelled
  await vi.advanceTimersByTimeAsync(lines.reduce((s, l) => s + 330 + l.length * 60, 50))
  await read
  expect(said).toEqual(lines)
  expect(cancelled).toBe(before)
})
it('a browser that forgets to tell the ends does not stop the reading', async () => {
  browser((t) => 300 + t.length * 60, (n) => n === 0)
  const read = speak(text, 'fr')
  await vi.advanceTimersByTimeAsync(60_000)
  await read
  expect(said).toEqual(lines)
})
it('a voice twice as slow is never cut', async () => {
  browser((t) => 2 * (300 + t.length * 60), () => true)
  const read = speak(text, 'fr')
  const before = cancelled
  await vi.advanceTimersByTimeAsync(60_000)
  await read
  expect(said).toEqual(lines)
  expect(cancelled).toBe(before)
})
it('nothing more is said once it has been stopped, even when the browser tells nothing', async () => {
  browser((t) => 300 + t.length * 60, () => false)
  const read = speak(text, 'fr')
  await vi.advanceTimersByTimeAsync(500)
  silence()
  await vi.advanceTimersByTimeAsync(60_000)
  await read
  expect(said).toEqual([lines[0]])
})
