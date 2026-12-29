/** Sounds of the timer, set in advance on the clock of the sound card, so that a slow page never delays them. */
let audio: AudioContext | null = null
let planned: OscillatorNode[] = []

/** Must be called from a click: browsers keep sound off until then. */
export function wake() {
  audio ??= new AudioContext()
  if (audio.state === 'suspended') audio.resume().catch(() => {}) // a page that closes takes its sound away
}
export function beep(delay: number, high: boolean, length = 0.12) {
  if (!audio) return
  const at = audio.currentTime + Math.max(0, delay)
  const tone = audio.createOscillator()
  const volume = audio.createGain()
  tone.frequency.value = high ? 1046.5 : 659.25
  volume.gain.setValueAtTime(0, at)
  volume.gain.linearRampToValueAtTime(0.35, at + 0.01)
  volume.gain.setValueAtTime(0.35, at + length - 0.03)
  volume.gain.linearRampToValueAtTime(0, at + length)
  tone.connect(volume).connect(audio.destination)
  tone.start(at)
  tone.stop(at + length)
  planned.push(tone)
  tone.onended = () => (planned = planned.filter((t) => t !== tone))
}
export function hush() {
  for (const t of planned) t.stop()
  planned = []
}
