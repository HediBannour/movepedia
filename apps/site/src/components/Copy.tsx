import { useState } from 'preact/hooks'

/** Copies a text, and says so. */
export function Copy({ text, label, done, quiet = true }: { text: string; label: string; done: string; quiet?: boolean }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }
  return <button type="button" class={quiet ? 'button quiet' : 'button'} onClick={() => void copy()}><span aria-live="polite">{copied ? done : label}</span></button>
}
