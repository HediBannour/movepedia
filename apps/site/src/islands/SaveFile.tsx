import type { Player } from '@movepedia/player'
import type { Language } from '@movepedia/data'
import { useState } from 'preact/hooks'
import { Copy } from '@/components/Copy'
import { Icon } from '@/components/Icon'
import { reuse } from '@/i18n/reuse'
import { fill } from '@/i18n/ui'
import { CREDIT } from '@/lib/credit'
import type { SaveKind } from '@/lib/export'

const KINDS: SaveKind[] = ['mp4', 'webm', 'apng', 'gif', 'png', 'glb', 'zip']
const SIZES: Partial<Record<SaveKind, number[]>> = { mp4: [480, 720, 1080, 2160], webm: [480, 720, 1080], apng: [320, 480, 720], gif: [320, 480, 720], png: [480, 1080, 2160] }
const FIRST: Partial<Record<SaveKind, number>> = { mp4: 1080, webm: 1080, apng: 480, gif: 480, png: 1080 }
const COLORS = { site: '#d6e7e1', white: '#ffffff', dark: '#10201c', key: '#00b140' } as const
type Ground = keyof typeof COLORS | 'clear' | 'own'
const SHAPES = ['square', 'wide', 'tall'] as const

/** Dark letters on light colours, light letters on dark ones. */
const inkOn = (color: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16))
  return 0.299 * r + 0.587 * g + 0.114 * b > 140 ? '#12352f' : '#e9f3ef'
}

export function SaveFile({ language, slug, player }: { language: Language; slug: string; player: () => Player }) {
  const t = reuse[language]
  const [kind, setKind] = useState<SaveKind>('mp4')
  const [sizes, setSizes] = useState(FIRST)
  const [shape, setShape] = useState<(typeof SHAPES)[number]>('square')
  const [ground, setGround] = useState<Ground>('site')
  const [own, setOwn] = useState('#ffcb2e')
  const [signed, setSigned] = useState(true)
  const [state, setState] = useState<{ percent: number } | { message: string } | { error: string } | null>(null)
  const busy = !!state && 'percent' in state

  // Only some files can be transparent, and two of them have no other reason to exist.
  const clear = kind === 'webm' || kind === 'apng'
  const grounds: Ground[] = clear ? ['clear'] : kind === 'png' ? ['clear', 'site', 'white', 'dark', 'key', 'own'] : ['site', 'white', 'dark', 'key', 'own']
  const shown = grounds.includes(ground) ? ground : grounds[0]
  const drawn = kind !== 'glb'
  const make = async (e: Event) => {
    e.preventDefault()
    setState({ percent: 0 })
    try {
      const { exportMovement } = await import('@/lib/export')
      const color = shown === 'clear' ? null : shown === 'own' ? own : COLORS[shown]
      const file = await exportMovement(player(), kind, slug, { background: color, ink: inkOn(color ?? '#ffffff'), size: sizes[kind], shape, signed }, (percent) => setState({ percent }))
      setState({ message: fill(t.done, { x: file.name, n: (file.bytes / 1e6).toLocaleString(language, { maximumFractionDigits: 1 }) }) })
    } catch (error) {
      console.error(error)
      setState({ error: t.cannot })
    }
  }
  return (
    <form class="savefile" onSubmit={(e) => void make(e)}>
      <div class="field"><label for="s-kind">{t.format}</label><select id="s-kind" class="input" value={kind} onChange={(e) => { setKind(e.currentTarget.value as SaveKind); setState(null) }}>{KINDS.map((k) => <option value={k}>{t.formats[k]}</option>)}</select><p class="soft small">{t.help[kind]}</p></div>
      {(SIZES[kind] || kind === 'zip') && <div class="pair">
        {SIZES[kind] && <div class="field"><label for="s-size">{t.size}</label><select id="s-size" class="input" value={sizes[kind]} onChange={(e) => setSizes({ ...sizes, [kind]: Number(e.currentTarget.value) })}>{SIZES[kind].map((n) => <option value={n}>{t.sizes[n as keyof typeof t.sizes]}</option>)}</select></div>}
        <div class="field"><label for="s-shape">{t.shape}</label><select id="s-shape" class="input" value={shape} onChange={(e) => setShape(e.currentTarget.value as typeof shape)}>{SHAPES.map((s) => <option value={s}>{t.shapes[s]}</option>)}</select></div>
      </div>}
      {drawn && !clear && (
        <fieldset class="grounds"><legend>{t.background}</legend>
          {grounds.map((g) => <label><input type="radio" name="ground" checked={shown === g} onChange={() => setGround(g)} /><i class={g} style={g === 'clear' ? undefined : { background: g === 'own' ? own : COLORS[g] }} />{t.backgrounds[g]}</label>)}
          {shown === 'own' && <label><span>{t.own}</span><input type="color" value={own} onInput={(e) => setOwn(e.currentTarget.value)} /></label>}
        </fieldset>
      )}
      {drawn && kind !== 'zip' && <label class="check"><input type="checkbox" checked={signed} onChange={(e) => setSigned(e.currentTarget.checked)} />{t.signed}</label>}
      {(!signed || !drawn || kind === 'zip') && <div class="small"><p>{t.unsigned}</p><p class="credit">{CREDIT}</p><Copy text={CREDIT} label={t.copy} done={reuse[language].copied} /></div>}
      <button class="button" disabled={busy}><Icon name="save" />{t.make}</button>
      {state && 'percent' in state && <label class="making">{fill(t.working, { n: Math.round(state.percent * 100) })}<progress max={1} value={state.percent} /></label>}
      <p class="soft small">{t.stays}</p>
      {/* Read aloud once, when the file is there or cannot be. The bar says the rest. */}
      <div role="status">{state && !('percent' in state) && <p class={'error' in state ? 'error' : ''}>{'error' in state ? state.error : state.message}</p>}</div>
    </form>
  )
}
