import type { Collection } from '@movepedia/coach/documents'
import type { Language } from '@movepedia/data'
import { FREE } from '@movepedia/data/catalogue'
import { useEffect, useState } from 'preact/hooks'
import { Field } from '@/components/Field'
import { Icon } from '@/components/Icon'
import { Plate, type PlateWords } from '@/components/Plate'
import { Ready } from '@/components/Ready'
import { Second } from '@/components/Second'
import { favorites as words } from '@/i18n/favorites'
import { fill, ui } from '@/i18n/ui'
import { catalogue, link, type Catalogue } from '@/lib/client'
import { favorites, list, put, remove, watch, type Doc } from '@/lib/store'
import { ready } from '@/lib/wish'
import { Finder } from './Finder'

interface Props { language: Language; plate: { page: string; pictures: string; words: PlateWords } }

export default function Favorites({ language, plate }: Props) {
  const t = words[language]
  const [all, setAll] = useState<Catalogue | null>(null)
  const [loved, setLoved] = useState<string[]>([])
  const [groups, setGroups] = useState<Doc<Collection>[]>([])
  const [name, setName] = useState('')
  const [sure, setSure] = useState<string | null>(null)
  const [failed, setFailed] = useState('')
  useEffect(() => {
    const refresh = () => void Promise.all([favorites(), list<Collection>('collection')]).then(([f, c]) => { setLoved(f); setGroups(c.sort((a, b) => a.data.name.localeCompare(b.data.name))) }, () => setFailed(t.failed))
    refresh()
    catalogue(language).then(setAll, () => setFailed(ui[language].common.offline))
    return watch(refresh)
  }, [])
  const items = (slugs: string[]) => slugs.flatMap((s) => all?.bySlug.get(s) ?? [])
  const create = (e: Event) => {
    e.preventDefault()
    if (name.trim()) void put<Collection>('collection', { name: name.trim(), slugs: [] }).then(() => setName(''))
  }
  const change = (g: Doc<Collection>, data: Collection) => {
    setGroups((all) => all.map((x) => (x.id === g.id ? { ...x, data } : x)))
    void put('collection', data, g.id).catch(() => setFailed(t.failed))
  }
  return (
    <Ready class="service wide">
      {failed && <p class="error" role="alert">{failed}</p>}
      <section><h2>{t.favorites}</h2>{loved.length ? all && <Plate items={items(loved)} {...plate} /> : <p class="soft">{t.none}</p>}</section>
      <section>
        <h2>{t.collections}</h2>
        <p class="read">{t.collectionsText}</p>
        <form class="inline no-print" onSubmit={create}><div class="field"><label for="collection">{t.name}</label><input id="collection" class="input" required maxLength={120} value={name} onInput={(e) => setName(e.currentTarget.value)} /></div><button class="button"><Icon name="plus" />{t.create}</button></form>
        {!groups.length && <p class="soft">{t.noCollections}</p>}
        {groups.map((g) => (
          <article class="collection" key={g.id}>
            <div class="field"><label class="hidden" for={`name-${g.id}`}>{t.rename}</label><Field id={`name-${g.id}`} class="input title" maxLength={120} value={g.data.name} read={(text) => { const name = text.trim(); if (name && name !== g.data.name) change(g, { ...g.data, name }) }} /></div>
            <p class="soft">{fill(g.data.slugs.length === 1 ? t.count.one : t.count.other, { n: g.data.slugs.length })}<Second doc={g} language={language} /></p>
            {g.data.slugs.length ? all && <><Plate items={items(g.data.slugs)} {...plate} /><details class="no-print"><summary>{ui[language].common.edit}</summary><ul class="ideas small">{items(g.data.slugs).map((e) => <li><span>{e.name}</span><button type="button" class="link" aria-label={fill(t.remove, { x: e.name })} onClick={() => change(g, { ...g.data, slugs: g.data.slugs.filter((s) => s !== e.slug) })}>{ui[language].common.remove}</button></li>)}</ul></details></> : <p class="soft">{t.empty}</p>}
            <div class="no-print">
              {all && <Finder catalogue={all} pictures={plate.pictures} label={`${t.add} (${g.data.name})`} pick={(e) => { if (!g.data.slugs.includes(e.slug)) change(g, { ...g.data, slugs: [...g.data.slugs, e.slug] }) }} />}
              <div class="row">{g.data.slugs.length > 0 && <button type="button" class="button quiet" onClick={() => { location.href = ready(language, { goal: 'health', level: 'beginner', days: 3, minutes: 45, equipment: [...new Set(items(g.data.slugs).flatMap((e) => e.equipment))].filter((x) => !FREE.has(x)), quiet: false, prefer: g.data.slugs }) }}>{t.program}</button>}{sure === g.id ? <><span>{fill(t.sure, { x: g.data.name })}</span><button type="button" class="button" onClick={() => void remove(g.id).then(() => setSure(null))}>{t.yes}</button><button type="button" class="button quiet" onClick={() => setSure(null)}>{t.cancel}</button></> : <button type="button" class="button quiet" onClick={() => setSure(g.id)}><Icon name="trash" />{t.delete}</button>}</div>
            </div>
          </article>
        ))}
      </section>
      <p class="no-print"><a href={link(language, '/exercises/')}>{ui[language].list.title}</a></p>
    </Ready>
  )
}
