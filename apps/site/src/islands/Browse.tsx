import type { Entry, Filter, Language } from '@movepedia/data'
import { fits, usual } from '@movepedia/data/catalogue'
import { useEffect, useMemo, useState } from 'preact/hooks'
import { Icon } from '@/components/Icon'
import { Plate, type PlateEntry, type PlateWords } from '@/components/Plate'
import { Ready } from '@/components/Ready'
import { reuse } from '@/i18n/reuse'
import { fill, plural, ui } from '@/i18n/ui'
import { catalogue, link, wake, type Catalogue } from '@/lib/client'
import { download } from '@/lib/download'
import { favorites } from '@/lib/store'

interface Props {
  language: Language
  first: PlateEntry[]
  total: number
  plate: { page: string; pictures: string; words: PlateWords }
  options: Record<'muscle' | 'equipment' | 'place' | 'level' | 'position' | 'goal' | 'pattern' | 'practice', [string, string][]>
}
type Single = 'muscle' | 'place' | 'level' | 'position' | 'goal' | 'pattern' | 'practice'
interface State extends Partial<Record<Single, string>> { q: string; equipment: string[]; favorites: boolean; seen: boolean }
const SINGLES: Single[] = ['muscle', 'place', 'level', 'goal', 'practice', 'pattern', 'position']
const PAGE = 48

const readAddress = (): State => {
  const p = new URLSearchParams(location.search)
  const state: State = { q: p.get('q') ?? '', equipment: p.get('equipment')?.split(',').filter(Boolean) ?? [], favorites: p.has('favorites'), seen: p.has('3d') }
  for (const k of SINGLES) if (p.get(k)) state[k] = p.get(k)!
  return state
}
const writeAddress = (s: State) => {
  const p = new URLSearchParams()
  if (s.q.trim()) p.set('q', s.q.trim())
  for (const k of SINGLES) if (s[k]) p.set(k, s[k]!)
  if (s.equipment.length) p.set('equipment', s.equipment.join(','))
  if (s.favorites) p.set('favorites', '1')
  if (s.seen) p.set('3d', '1')
  history.replaceState(null, '', p.size ? `?${p.toString().replaceAll('%2C', ',')}` : location.pathname)
}

/** The list as it is filtered now, for a spreadsheet. The mark at the start tells Excel that it is UTF-8. */
function csv(list: Entry[], { names }: Catalogue, language: Language) {
  const cell = (x: string) => `"${x.replaceAll('"', '""')}"`
  const rows = list.map((e) => [e.id, e.name, names.levels[e.level], e.primary.map((m) => names.muscles[m]).join(', '), e.secondary.map((m) => names.muscles[m]).join(', '), e.equipment.map((x) => names.equipment[x]).join(', '), location.origin + link(language, `/exercises/${e.slug}/`)])
  const x = ui[language].exercise
  const head = [x.id, ui[language].list.title, x.level, x.primary, x.secondary, x.equipment, 'URL']
  return new Blob(['\ufeff' + [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })
}

export default function Browse({ language, first, total, plate, options }: Props) {
  const t = ui[language].list
  const [state, setState] = useState<State>({ q: '', equipment: [], favorites: false, seen: false })
  const [all, setAll] = useState<Catalogue | null>(null)
  const [loved, setLoved] = useState<string[]>([])
  const [shown, setShown] = useState(PAGE)
  const [open, setOpen] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setState(readAddress())
    setOpen(matchMedia('(min-width: 62rem)').matches)
    catalogue(language).then(setAll, () => setFailed(true))
    favorites().then(setLoved, () => {})
    const back = () => setState(readAddress())
    addEventListener('popstate', back)
    return () => removeEventListener('popstate', back)
  }, [])

  const change = (next: Partial<State>) => {
    const s = { ...state, ...next }
    setState(s)
    setShown(PAGE)
    writeAddress(s)
  }
  const found = useMemo<Entry[] | null>(() => {
    if (!all) return null
    const filter: Filter = { equipment: state.equipment, place: state.place, animated: state.seen }
    for (const k of ['muscle', 'level', 'position', 'goal', 'pattern', 'practice'] as const) if (state[k]) filter[k] = [state[k]!]
    const pool = state.q.trim()
      // All of them: the filters and the number of answers need the whole list.
      ? all.search.find(state.q, Infinity).map((slug) => all.bySlug.get(slug)!)
      : [...all.entries].sort(usual(language))
    return pool.filter((e) => fits(e, filter, all.names.places_of) && (!state.favorites || loved.includes(e.slug)))
  }, [all, state, loved])

  const active = SINGLES.filter((k) => state[k]).length + state.equipment.length + +state.favorites + +state.seen
  const items: PlateEntry[] = found?.slice(0, shown) ?? first
  const count = found?.length ?? total
  // The address asks for a part of the list, and the list is still on its way: what is on the screen is not the answer.
  const waiting = !all && !failed && (active > 0 || !!state.q.trim())
  return (
    <Ready class="browse">
      <search>
        <form role="search" onSubmit={(e) => e.preventDefault()}>
          <div class="ask">
            <label class="hidden" for="q">{t.search}</label>
            <Icon name="search" />
            <input id="q" class="input" type="search" name="q" autocomplete="off" enterkeyhint="search" placeholder={t.placeholder} value={state.q} onFocus={wake(all)} onInput={(e) => change({ q: e.currentTarget.value })} />
          </div>
          <a class="hidden skip" href="#results">{t.toResults}</a>
          <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
            <summary class="button quiet">{t.filters}{active > 0 && ` (${active})`}</summary>
            <div class="filters">
              {SINGLES.map((k) => (
                <div class="field">
                  <label for={`f-${k}`}>{t[k]}</label>
                  <select id={`f-${k}`} class="input" value={state[k] ?? ''} onChange={(e) => change({ [k]: e.currentTarget.value || undefined })}>
                    <option value="">{t.any}</option>
                    {options[k].map(([id, name]) => <option value={id}>{name}</option>)}
                  </select>
                </div>
              ))}
              <fieldset class="gear">
                <legend>{t.equipment}</legend>
                <div>
                  {options.equipment.map(([id, name]) => (
                    <label class="check"><input type="checkbox" checked={state.equipment.includes(id)} onChange={(e) => change({ equipment: e.currentTarget.checked ? [...state.equipment, id] : state.equipment.filter((x) => x !== id) })} />{name}</label>
                  ))}
                </div>
              </fieldset>
              <label class="check"><input type="checkbox" checked={state.seen} onChange={(e) => change({ seen: e.currentTarget.checked })} />{t.seen}</label>
              {loved.length > 0 && <label class="check"><input type="checkbox" checked={state.favorites} onChange={(e) => change({ favorites: e.currentTarget.checked })} />{t.favorites}</label>}
              {active > 0 && <button type="button" class="button quiet" onClick={() => change({ q: state.q, equipment: [], favorites: false, seen: false, ...Object.fromEntries(SINGLES.map((k) => [k, undefined])) })}>{t.clear}</button>}
            </div>
          </details>
        </form>
      </search>
      <section id="results" tabIndex={-1} aria-label={t.title} aria-busy={waiting}>
        <p class="count" role="status">{failed ? ui[language].common.offline : waiting ? ui[language].common.loading : fill(t.results[plural(count, language)], { n: count.toLocaleString(language) })}</p>
        {count === 0 ? <p class="plain"><strong>{t.none}</strong> {t.noneHelp} <a href={link(language, `/feedback/?missing=${encodeURIComponent(state.q.trim())}`)}>{reuse[language].missing}</a></p> : <Plate {...plate} items={items} eager={8} />}
        {found && found.length > 0 && <p class="again"><button type="button" class="link" onClick={() => download(csv(found, all!, language), 'movepedia.csv')}>{reuse[language].csv}</button></p>}
        {found && found.length > shown && <p class="again"><button type="button" class="button" onClick={() => setShown(shown + PAGE)}>{t.more}</button></p>}
      </section>
    </Ready>
  )
}
