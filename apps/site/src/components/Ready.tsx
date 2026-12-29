import type { ComponentChildren } from 'preact'
import { useEffect, useState } from 'preact/hooks'

/** On a slow connection the fields are drawn before the program that reads them: they wait, so that nothing typed is lost. */
export function Ready({ class: name, children }: { class?: string; children: ComponentChildren }) {
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  return <fieldset class={name} disabled={!ready}>{children}</fieldset>
}
