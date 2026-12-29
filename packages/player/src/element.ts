/**
 * <movepedia-exercise name="barbell-squat" lang="fr"></movepedia-exercise>
 * One exercise in 3D on any website. No cookie, no counter: it only reads public files.
 *
 * name        the exercise, as in its address on Movepedia
 * lang        "en" or "fr"; by default the language of the page
 * body        "male", "female", and where the exercise allows it "male-large", "female-large", "male-old" or "female-old"
 * view        "best", "front", "side" or "back"
 * mistake     a mistake of this exercise, shown next to the good form
 * background  any CSS colour, or "transparent"
 * paused      starts still
 * base        where the files are, for people who host them themselves
 */
import { supported } from './before'
import { Player, type View } from './player'

const HOME = 'https://movepedia.sillageresearch.com'
const WORDS = {
  en: { play: 'Play', pause: 'Pause', page: 'See on Movepedia', none: 'This exercise could not be loaded.', label: '3D animation: ' },
  fr: { play: 'Lecture', pause: 'Pause', page: 'Voir sur Movepedia', none: 'Cet exercice n’a pas pu être chargé.', label: 'Animation 3D : ' },
}
type Language = keyof typeof WORDS
interface Named { id: string; name: Record<Language, string> }
interface Page { exercise: { slug: string; name: Record<Language, string>; muscles: (Named & { role: 'primary' | 'secondary' })[]; mistakes: { id: string; form?: string | null }[]; animation: { file: string } | null; bodies?: string[] } }

const CSS = `
:host{display:block;position:relative;aspect-ratio:1;overflow:hidden;background:var(--movepedia-background,#d6e7e1);color:#12352f;font:600 14px/1.3 system-ui,sans-serif;container-type:inline-size}
:host([hidden]){display:none}
.stage{position:absolute;inset:0 0 2.75rem}
.still{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.bar{position:absolute;inset:auto 0 0;height:2.75rem;display:flex;align-items:center;gap:.5rem;padding-inline:.25rem .75rem;background:#fff;border-top:2px solid #12352f}
button{all:unset;box-sizing:border-box;width:2.5rem;height:2.5rem;display:grid;place-items:center;cursor:pointer}
button:focus-visible,a:focus-visible{outline:3px solid #12352f;outline-offset:-3px}
svg{width:1.3rem;fill:currentColor}
.name{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
a{color:#0a6455;white-space:nowrap}
.message{position:absolute;inset:0;display:grid;place-items:center;padding:1rem;text-align:center}
@container (max-width:18rem){.name{display:none}a{margin-inline-start:auto}}`

const near = (element: Element) =>
  new Promise<void>((done) => {
    const watch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      watch.disconnect()
      done()
    }, { rootMargin: '300px' })
    watch.observe(element)
  })

/** In Node, where pages are prepared in advance, there is no HTMLElement: the import must still work. */
const Base = globalThis.HTMLElement ?? (class {} as typeof HTMLElement)

export class MovepediaExercise extends Base {
  static observedAttributes = ['name', 'lang', 'body', 'view', 'mistake', 'background', 'paused', 'base']
  player: Player | null = null
  private job = 0

  connectedCallback() {
    void this.start()
  }
  disconnectedCallback() {
    this.job++
    this.player?.dispose()
    this.player = null
  }
  attributeChangedCallback(_: string, before: string | null, after: string | null) {
    if (this.isConnected && before !== after) void this.start()
  }

  private get home() {
    const own = this.getAttribute('base')
    if (own) return own.replace(/\/$/, '')
    // The script lies at <site>/player/v1/movepedia.js.
    const at = import.meta.url
    return /^https?:.*\/player\/v1\//.test(at) ? at.replace(/\/player\/v1\/.*$/, '') : HOME
  }

  private async start() {
    // Several attributes often change together: only the last change counts.
    const job = ++this.job
    await Promise.resolve()
    if (job !== this.job) return
    this.player?.dispose()
    this.player = null
    const wanted = (this.getAttribute('lang') ?? (this.closest('[lang]')?.getAttribute('lang') || 'en')).slice(0, 2)
    const language: Language = wanted === 'fr' ? 'fr' : 'en'
    const t = WORDS[language]
    const root = this.shadowRoot ?? this.attachShadow({ mode: 'open' })
    const make = <K extends keyof HTMLElementTagNameMap>(tag: K, name: string, parent: ParentNode & Node = root) => {
      const node = document.createElement(tag)
      if (name) node.className = name
      parent.append(node)
      return node
    }
    root.replaceChildren()
    make('style', '').textContent = CSS
    const background = this.getAttribute('background')
    if (background) this.style.setProperty('--movepedia-background', background)
    const stage = make('div', 'stage')
    const fail = () => {
      stage.replaceChildren()
      make('p', 'message', stage).textContent = t.none
      this.dispatchEvent(new CustomEvent('movepedia-error'))
    }
    const slug = this.getAttribute('name') ?? ''
    if (!/^[a-z0-9-]{1,80}$/.test(slug)) return fail()
    try {
      const { home } = this
      const read = async <T>(path: string): Promise<T> => {
        const r = await fetch(home + path)
        if (!r.ok) throw new Error(`${path}: ${r.status}`)
        return r.json() as Promise<T>
      }
      const [{ exercise }, media] = await Promise.all([read<Page>(`/data/v1/exercises/${slug}.json`), read<{ base: string; structures: Record<string, string[]> }>('/data/v1/media.json')])
      if (job !== this.job) return
      const name = exercise.name[language]
      const bar = make('div', 'bar')
      const button = make('button', '', bar)
      make('span', 'name', bar).textContent = name
      const link = make('a', '', bar)
      link.href = `${home}/${language}/exercises/${slug}/`
      link.target = '_blank'
      link.rel = 'noopener'
      link.textContent = 'Movepedia'
      link.title = `${t.page}. CC BY 4.0`
      const show3D = supported() && !!exercise.animation
      const still = exercise.animation ? make('img', 'still', stage) : null
      if (still) {
        still.src = `${home}${media.base}/pictures/small/${slug}.webp`
        still.alt = show3D ? '' : t.label + name
      }
      if (!show3D) return button.remove()
      // A page may hold many exercises: each one starts when the reader comes near.
      await near(this)
      if (job !== this.job) return
      const parts = (role: string) => exercise.muscles.filter((m) => m.role === role).flatMap((m) => media.structures[m.id] ?? [])
      const primary = parts('primary')
      const player = new Player(stage, { base: home + media.base, label: t.label + name, ...(this.hasAttribute('paused') ? { paused: true } : {}) })
      this.player = player
      const show = (on: boolean) => {
        button.setAttribute('aria-label', on ? t.pause : t.play)
        button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${on ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4v16l13-8z'}"/></svg>`
      }
      show(player.playing)
      player.on('play', show)
      button.onclick = () => player.play(!player.playing)
      // A body that this movement would go through is replaced by the usual one.
      const wanted = this.getAttribute('body') ?? 'male'
      const body = exercise.bodies?.includes(wanted) ? wanted : wanted.startsWith('female') ? 'female' : 'male'
      await player.load(exercise.animation!.file, body, { primary, secondary: parts('secondary').filter((s) => !primary.includes(s)) })
      if (job !== this.job) return
      still?.remove()
      const view = this.getAttribute('view')
      if (view && ['front', 'side', 'back'].includes(view)) player.look(view as View)
      const wrong = exercise.mistakes.find((m) => m.id === this.getAttribute('mistake'))?.form
      if (wrong) {
        await player.show(wrong)
        await player.compare(true)
      }
      this.dispatchEvent(new CustomEvent('movepedia-ready'))
    } catch (error) {
      if (job !== this.job) return
      console.warn('Movepedia:', error)
      this.player?.dispose()
      this.player = null
      fail()
    }
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('movepedia-exercise')) customElements.define('movepedia-exercise', MovepediaExercise)
declare global {
  interface HTMLElementTagNameMap { 'movepedia-exercise': MovepediaExercise }
}
