import type { Collection } from '@movepedia/coach/documents'
import type { Language } from '@movepedia/data'
import { useEffect, useState } from 'preact/hooks'
import { Icon } from '@/components/Icon'
import { Ready } from '@/components/Ready'
import { favorites as kept } from '@/i18n/favorites'
import { fill, ui } from '@/i18n/ui'
import { link } from '@/lib/base'
import { isFavorite, list, put, toggleFavorite, type Doc } from '@/lib/store'
import { silence, speak, watchVoice } from '@/lib/voice'

export default function ExerciseActions({ language, slug, name, text }: { language: Language; slug: string; name: string; text: string }) {
  const x = ui[language].exercise
  const k = kept[language]
  const [favorite, setFavorite] = useState(false)
  const [voice, setVoice] = useState(false)
  const [talking, setTalking] = useState(false)
  const [copied, setCopied] = useState(false)
  const [groups, setGroups] = useState<Doc<Collection>[] | null>(null)
  const [title, setTitle] = useState('')
  const [said, setSaid] = useState('')
  useEffect(() => {
    isFavorite(slug).then(setFavorite, () => {})
    const unwatch = watchVoice(language, setVoice)
    return () => { unwatch(); silence() }
  }, [])
  const share = async () => {
    const url = location.origin + location.pathname
    if (navigator.share) return navigator.share({ title: name, url }).catch(() => {})
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }
  const into = (data: Collection, id?: string) =>
    put<Collection>('collection', { ...data, slugs: [...data.slugs.filter((s) => s !== slug), slug] }, id).then(() => { setGroups(null); setTitle(''); setSaid(fill(k.added, { x: data.name })) }, () => setSaid(k.failed))
  return (
    <Ready class="actions no-print">
      <div class="row">
        {voice && <button type="button" class="button quiet" aria-pressed={talking} onClick={() => { if (talking) { silence(); setTalking(false) } else { setTalking(true); void speak(text, language).then(() => setTalking(false)) } }}><Icon name="sound" />{talking ? x.stopListening : x.listen}</button>}
        <button type="button" class="button quiet" aria-pressed={favorite} onClick={() => void toggleFavorite(slug).then(setFavorite, () => setSaid(k.failed))}><Icon name="heart" solid={favorite} />{favorite ? x.favoriteOff : x.favorite}</button>
        <button type="button" class="button quiet" aria-expanded={!!groups} onClick={() => { setSaid(''); if (groups) setGroups(null); else list<Collection>('collection').then(setGroups, () => setSaid(k.failed)) }}><Icon name="list" />{k.toCollection}</button>
        <a class="button quiet" href={link(language, `/program/?add=${slug}`)}><Icon name="plus" />{x.add}</a>
        <button type="button" class="button quiet" onClick={() => void share()}><Icon name="share" /><span aria-live="polite">{copied ? x.copied : x.share}</span></button>
      </div>
      {groups && (
        <div class="plain">
          {groups.length > 0 && <ul class="row">{groups.map((g) => <li><button type="button" class="button quiet" disabled={g.data.slugs.includes(slug)} onClick={() => void into(g.data, g.id)}>{g.data.name}</button></li>)}</ul>}
          <form class="row" onSubmit={(e) => { e.preventDefault(); if (title.trim()) void into({ name: title.trim(), slugs: [] }) }}>
            <div class="field"><label for="new-collection">{k.newOne}</label><input id="new-collection" class="input" required maxLength={120} value={title} onInput={(e) => setTitle(e.currentTarget.value)} /></div>
            <button class="button">{k.create}</button>
          </form>
        </div>
      )}
      <p aria-live="polite">{said && <>{said}. <a href={link(language, '/favorites/')}>{k.collections}</a></>}</p>
    </Ready>
  )
}
