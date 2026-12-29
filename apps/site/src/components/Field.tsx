import type { LooseInputHTMLAttributes, TextareaHTMLAttributes } from 'preact'
import { useState } from 'preact/hooks'

interface Own { value: string | number; /** Gets the text when the reader leaves the field or presses Enter. */ read: (text: string) => void }
type Taken = 'value' | 'onInput' | 'onChange' | 'ref'
type Short = Own & { long?: false } & Omit<LooseInputHTMLAttributes<HTMLInputElement>, Taken>
type Long = Own & { long: true } & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, Taken>

/** A field that is read when one leaves it. What is being typed stays there, however often the page draws itself again meanwhile. */
export function Field({ value, read, ...props }: Short | Long) {
  const [typed, setTyped] = useState<string | null>(null)
  const live = {
    value: typed ?? value,
    onInput: (e: { currentTarget: { value: string } }) => setTyped(e.currentTarget.value),
    // A text that is refused leaves its place to the last good one.
    onChange: (e: { currentTarget: { value: string } }) => { setTyped(null); read(e.currentTarget.value) },
  }
  if (props.long) {
    const { long: _, ...rest } = props
    return <textarea {...rest} {...live} />
  }
  const { long: _, ...rest } = props
  return <input {...(rest as object)} {...live} />
}
