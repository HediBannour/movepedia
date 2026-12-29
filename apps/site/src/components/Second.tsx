import type { Language } from '@movepedia/data'
import { fill, ui } from '@/i18n/ui'
import type { Doc } from '@/lib/store'

/** Tells two versions apart when two devices changed the same thing without a network. Their names come from `settle`, in packages/coach/src/sync.ts. */
export function Second({ doc, language }: { doc: Doc; language: Language }) {
  if (!doc.id.includes('~')) return null
  return <span class="soft"> ({fill(ui[language].common.second, { d: new Date(doc.changed).toLocaleString(language, { dateStyle: 'long', timeStyle: 'short' }) })})</span>
}
