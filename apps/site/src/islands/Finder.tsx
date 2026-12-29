import type { Entry } from '@movepedia/data/catalogue'
import { useId, useState } from 'preact/hooks'
import { colon, fill, plural, ui } from '@/i18n/ui'
import { wake, type Catalogue } from '@/lib/client'

interface Props { catalogue: Catalogue; label: string; pick: (e: Entry) => void; pictures: string; /** Lets a reader keep a name that is not in Movepedia. */ own?: { label: string; pick: (name: string) => void } }

/** A small search box that gives back one exercise. */
export function Finder({ catalogue, label, pick, pictures, own }: Props) {
  const [q, setQ] = useState('')
  const asked = q.trim().length > 1
  const t = ui[catalogue.language].list
  const found = asked ? catalogue.search.find(q, 6).map((s) => catalogue.bySlug.get(s)!) : []
  const id = useId()
  return (
    <div class="finder">
      <div class="field"><label for={id}>{label}</label><input id={id} class="input" type="search" autocomplete="off" value={q} onFocus={wake(catalogue)} onInput={(e) => setQ(e.currentTarget.value)} /></div>
      <p class={asked && !found.length && !own ? '' : 'hidden'} role="status">{asked && (found.length ? fill(t.results[plural(found.length, catalogue.language)], { n: found.length }) : t.none)}</p>
      {asked && (
        <ul>
          {found.map((e) => <li><button type="button" onClick={() => { pick(e); setQ('') }}><img src={`${pictures}${e.slug}.webp`} alt="" width={56} height={56} loading="lazy" />{e.name}</button></li>)}
          {own && <li><button type="button" onClick={() => { own.pick(q.trim()); setQ('') }}>{own.label}{colon(catalogue.language)}{q.trim()}</button></li>}
        </ul>
      )}
    </div>
  )
}
