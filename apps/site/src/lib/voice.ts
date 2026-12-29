/** Reads a text aloud with the voices of the device. Nothing is sent anywhere by this site. */
import type { Language } from '@movepedia/data'

const best = (language: Language) => {
  const fit = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(language))
  return fit.find((v) => v.localService && v.default) ?? fit.find((v) => v.localService) ?? fit[0]
}
/** Tells whether the device has a voice for this language, now and each time its list of voices changes: some devices need several seconds to find them. */
export function watchVoice(language: Language, tell: (yes: boolean) => void) {
  if (!('speechSynthesis' in window)) return () => {}
  const look = () => tell(!!best(language))
  look()
  const later = setTimeout(look, 1200) // for a browser that does not say when its list is ready
  speechSynthesis.addEventListener?.('voiceschanged', look)
  return () => { clearTimeout(later); speechSynthesis.removeEventListener?.('voiceschanged', look) }
}

/** The time a line takes at an ordinary speed, in milliseconds. A figure is said as a whole word. */
const usual = (line: string) => 400 + line.replace(/\d/g, 'three').length * 65
/** How slow the voice is, compared with that: learnt from each line whose end the browser tells. */
let slow = 1.6

/** One line at a time: some browsers stop in the middle of long texts. Others start a line and never tell that it has ended (Chrome on Linux): the next one then starts once this one has had more than its time. */
export async function speak(text: string, language: Language) {
  silence()
  const voice = best(language)
  if (!voice) return
  const turn = ++current
  for (const line of text.split('\n').filter(Boolean)) {
    if (turn !== current) return
    await new Promise<void>((done) => {
      const say = new SpeechSynthesisUtterance(line)
      say.voice = voice
      say.lang = voice.lang
      say.rate = 0.95
      let began = 0
      const giveUp = () => {
        if (turn === current) speechSynthesis.cancel() // the browser believes it is still speaking, and would keep the next line waiting
        setTimeout(done, 100)
      }
      let limit = setTimeout(giveUp, 10_000)
      say.onstart = () => {
        began = performance.now()
        clearTimeout(limit)
        limit = setTimeout(giveUp, usual(line) * slow * 1.4 + 800)
      }
      say.onend = () => {
        clearTimeout(limit)
        if (began) slow = Math.min(3, Math.max(0.8, (performance.now() - began) / usual(line)))
        done()
      }
      say.onerror = () => { clearTimeout(limit); done() }
      speechSynthesis.speak(say)
    })
  }
}
let current = 0
export function silence() {
  current++
  if ('speechSynthesis' in window) speechSynthesis.cancel()
}
