import type { Language } from '@movepedia/data'
import type { Player, View } from '@movepedia/player'
import { bodyFile, supported } from '@movepedia/player/before'
import { useEffect, useRef, useState } from 'preact/hooks'
import { Icon } from '@/components/Icon'
import { fill, ui } from '@/i18n/ui'
import { ahead } from '@/lib/ahead'
import { base, link, load } from '@/lib/client'
import { body, plainBody } from '@/lib/settings'

export interface MuscleLink { id: string; name: string; plain: string; structures: string[]; count: number }
interface Props { language: Language; media: string; groups: { name: string; muscles: MuscleLink[] }[]; still: { front: string; back: string } }

/** A body to click, with the same muscles as a list beside it. */
export default function BodyMap({ language, media, groups, still }: Props) {
  const t = ui[language]
  const host = useRef<HTMLDivElement>(null)
  const player = useRef<Player | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'off'>('loading')
  const [view, setView] = useState<View>('front')
  const [part, setPart] = useState<string | null>(null)
  const [chosen, setChosen] = useState<MuscleLink | null>(null)
  const [deep, setDeep] = useState(false)
  const all = groups.flatMap((g) => g.muscles)

  const mark = (m: MuscleLink | null) => {
    setChosen(m)
    player.current?.color({ primary: m?.structures ?? [], secondary: [] })
  }
  useEffect(() => {
    let gone = false
    void (async () => {
      if (!supported()) return setState('off')
      const own = plainBody(body())
      const files = ahead(media, bodyFile(own))
      const { Player } = await import('@movepedia/player')
      if (gone || !host.current) return
      const p = new Player(host.current, { base: base + media, ahead: files, label: t.muscles.map })
      player.current = p
      p.on('pick', async (found) => {
        if (!found) return (setPart(null), mark(null))
        const id = found.base ?? found.id
        const parts = await load<Record<string, { name?: string; muscle?: string }>>(`/data/v1/anatomy.${language}.json`)
        setPart(parts[id]?.name ?? found.names[language] ?? found.names.en)
        mark(all.find((m) => m.id === parts[id]?.muscle) ?? null)
      })
      await p.stand(own, { primary: [], secondary: [] })
      p.look('front')
      setState('ready')
    })().catch(() => setState('off'))
    return () => { gone = true; player.current?.dispose(); player.current = null }
  }, [])

  return (
    <div class="bodymap">
      <div class="figure">
        <div class="stage">
          {state === 'off' && <div class="stills"><img src={base + still.front} alt="" /><img src={base + still.back} alt="" /></div>}
          <div class="canvas" ref={host} hidden={state === 'off'} />
          {state === 'loading' && <p class="status" role="status">{t.player.loading}</p>}
        </div>
        {state !== 'off' && (
          <fieldset class="row turn" aria-label={t.player.view} disabled={state !== 'ready'}>
            {(['front', 'side', 'back'] as const).map((v) => <button type="button" class="button quiet" aria-pressed={view === v} onClick={() => { setView(v); player.current?.look(v) }}>{t.player[v === 'back' ? 'behind' : v]}</button>)}
            <button type="button" class="button quiet" aria-pressed={deep} onClick={() => { if (player.current) player.current.deep = !deep; setDeep(!deep) }}><Icon name="eye" />{t.player.deep}</button>
          </fieldset>
        )}
        <div class="result" role="status">
          {part || chosen ? (
            <>
              {part && <p>{part}</p>}
              {chosen && <p><a class="button" href={link(language, `/muscles/${chosen.id}/`)}>{chosen.name}, {fill(t.muscles.count, { n: chosen.count })}</a></p>}
            </>
          ) : <p class="soft">{t.muscles.none}</p>}
        </div>
      </div>
      <div class="lists">
        {groups.map((g) => (
          <section>
            <h2>{g.name}</h2>
            <ul>
              {g.muscles.map((m) => (
                <li onMouseEnter={() => { setPart(null); mark(m) }} class={chosen?.id === m.id ? 'on' : ''}>
                  <a href={link(language, `/muscles/${m.id}/`)} onFocus={() => { setPart(null); mark(m) }}>{m.name}</a>{m.plain.toLowerCase() !== m.name.toLowerCase() && <> <span class="soft">{m.plain}</span></>}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
