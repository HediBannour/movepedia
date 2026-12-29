import * as THREE from 'three'
import { motionFile } from './before'
import { Motion, type Framing } from './files'
import type { Body, Paint, Structure } from './mesh'
import { Stage, Store, type Fetch } from './stage'

/** Parts of the body to colour, by the name of the structure without its side. */
export interface Work {
  primary: string[]
  secondary: string[]
}

export interface Colors {
  primary: THREE.ColorRepresentation
  secondary: THREE.ColorRepresentation
  muscle: THREE.ColorRepresentation
  bone: THREE.ColorRepresentation
  tendon: THREE.ColorRepresentation
  skin: THREE.ColorRepresentation
  /** The part that the pointer has chosen. */
  chosen: THREE.ColorRepresentation
}

export const COLORS: Colors = { primary: 0xd8412f, secondary: 0xe58a52, muscle: 0xa9afb8, bone: 0xe9e3d0, tendon: 0xd5dae2, skin: 0xb9bec7, chosen: 0x2f6bd8 }

export type View = 'best' | 'front' | 'side' | 'back'

export interface PlayerOptions {
  /** Where motions/, bodies/ and equipment/ are. */
  base?: string
  fetch?: Fetch
  /** Files that the page has already asked for, while this program was on its way. */
  ahead?: Map<string, Promise<ArrayBuffer>>
  colors?: Partial<Colors>
  /** Label for people who cannot see the picture. */
  label?: string
  /** Start still. By default this follows the setting of the device. */
  paused?: boolean
}

export interface PlayerEvents {
  /** Place in the movement, 0 to 1. */
  time: number
  play: boolean
  pick: Structure | null
  speed: number
  error: Error
}

const VIEWS: Record<Exclude<View, 'best'>, [number, number]> = { front: [0, 0.06], side: [Math.PI / 2, 0.06], back: [Math.PI, 0.1] }
const FOV = 18
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))

/** Shows one exercise in an element of the page. Knows nothing about buttons or languages. */
export class Player {
  readonly canvas: HTMLCanvasElement
  private readonly renderer: THREE.WebGLRenderer
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100)
  private readonly store: Store
  private readonly colors: Colors
  private readonly listeners = new Map<string, Set<(value: never) => void>>()
  private readonly stop = new AbortController()
  private readonly observers: { disconnect(): void }[] = []

  private motion: Motion | null = null
  private body: Body | null = null
  private twin: Body | null = null
  private stage: Stage | null = null
  private wrong: Stage | null = null
  private job = 0

  private frame = 0
  private wrongFrame = 0
  private running: boolean
  private rate = 1
  private shape = 'good'
  private side = false
  private see = false
  private work: Work = { primary: [], secondary: [] }
  private chosen: string | null = null

  private angle = 0
  private tilt = 0
  private zoom = 1
  /** Nobody has turned the figure: each form is shown from its own best angle. */
  private unturned = true
  private visible = true
  private dirty = true
  /** A file is being made: the picture on the page waits, so that the device draws one thing, and the view of the file does not move. */
  private held = false
  private last = 0
  private request = 0
  private readonly pace: number[] = []
  private sharpness: number

  constructor(
    readonly host: HTMLElement,
    readonly options: PlayerOptions = {},
  ) {
    const base = (options.base ?? '/data').replace(/\/$/, '')
    const get =
      options.fetch ??
      (async (path: string) => {
        const response = await fetch(`${base}/${path}`, { signal: this.stop.signal })
        if (!response.ok) throw new Error(`${path}: ${response.status}`)
        return response.arrayBuffer()
      })
    this.store = new Store((path) => {
      const job = options.ahead?.get(path)
      options.ahead?.delete(path)
      return job ?? get(path)
    })
    this.colors = { ...COLORS, ...options.colors }
    this.running = !(options.paused ?? matchMedia('(prefers-reduced-motion: reduce)').matches)
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
    this.sharpness = Math.min(2, devicePixelRatio || 1)
    this.canvas = this.renderer.domElement
    this.canvas.tabIndex = 0
    this.canvas.setAttribute('role', 'img')
    if (options.label) this.canvas.setAttribute('aria-label', options.label)
    this.canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;outline-offset:-3px;cursor:grab'
    host.append(this.canvas)
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xb4bdc9, 1.9))
    for (const [strength, x, y, z] of [[2.2, -2.5, 5, 3.5], [0.8, 3, 2, -3]]) {
      const light = new THREE.DirectionalLight(0xffffff, strength)
      light.position.set(x, y, z)
      this.camera.add(light)
    }
    this.scene.add(this.camera)
    this.watch()
    this.request = requestAnimationFrame(this.tick)
  }

  on<K extends keyof PlayerEvents>(name: K, listener: (value: PlayerEvents[K]) => void) {
    const set = this.listeners.get(name) ?? new Set()
    this.listeners.set(name, set.add(listener as (value: never) => void))
    return () => set.delete(listener as (value: never) => void)
  }

  private emit<K extends keyof PlayerEvents>(name: K, value: PlayerEvents[K]) {
    this.listeners.get(name)?.forEach((f) => (f as (v: PlayerEvents[K]) => void)(value))
  }

  /** Shows a body that stands still. */
  stand(body = 'male', work: Work = this.work) {
    return this.load(null, body, work)
  }

  /** Loads a movement on a body. The latest call wins. */
  async load(id: string | null, body = 'male', work: Work = this.work) {
    const job = ++this.job
    try {
      const film = Promise.resolve(id ? this.store.fetch(motionFile(id, body)).then((d) => Motion.read(d)) : Motion.still())
      void film.then((motion) => this.store.ask(motion), () => {})
      const [motion, figure] = await Promise.all([film, this.store.body(body)])
      const stage = await Stage.build(motion, figure, this.store)
      if (job !== this.job || this.stop.signal.aborted) return stage.dispose()
      const same = this.motion?.header.id === motion.header.id
      this.stage?.dispose()
      this.dropTwin()
      this.store.only(figure)
      this.motion = motion
      this.body = figure
      this.stage = stage
      stage.mount(this.scene)
      this.work = work
      if (!same) {
        this.frame = this.running ? 0 : motion.frames * (motion.header.peak ?? 0.45)
        this.shape = 'good'
        this.side = false
        this.look('best')
      } else if (this.side) await this.compare(true)
      this.repaint()
      this.touch()
    } catch (error) {
      if (this.stop.signal.aborted) return
      this.emit('error', error as Error)
      throw error
    }
  }

  // Time ------------------------------------------------------------------

  get playing() {
    return this.running
  }

  play(on = true) {
    this.running = on
    this.last = 0
    this.emit('play', on)
    this.touch()
  }

  /** Length of one repetition, in seconds, at normal speed. */
  get seconds() {
    return this.motion ? this.motion.frames / this.motion.header.fps : 0
  }

  get time() {
    return this.motion ? this.frame / this.motion.frames : 0
  }

  seek(time: number) {
    if (!this.motion) return
    this.frame = this.wrongFrame = (((time % 1) + 1) % 1) * this.motion.frames
    this.emit('time', this.time)
    this.touch()
  }

  /** Moves by whole pictures and stops the movement. */
  step(pictures: number) {
    if (!this.motion) return
    this.play(false)
    this.seek((Math.round(this.frame) + pictures) / this.motion.frames)
  }

  get speed() {
    return this.rate
  }

  set speed(rate: number) {
    this.rate = clamp(rate, 0.1, 2)
    this.emit('speed', this.rate)
  }

  // Forms -----------------------------------------------------------------

  get forms() {
    return this.motion ? Object.keys(this.motion.header.forms) : []
  }

  get form() {
    return this.shape
  }

  /** Shows the good form or one mistake, each from the angle that tells most, unless somebody has turned the figure. */
  async show(form: string) {
    if (!this.motion || !(form in this.motion.header.forms)) return
    this.shape = form
    if (this.unturned) this.look('best')
    if (form === 'good' && this.side) await this.compare(false)
    this.wrongFrame = this.frame
    this.touch()
  }

  get comparing() {
    return this.side
  }

  /** Good form and mistake next to each other: same angle, same moment. */
  async compare(on: boolean) {
    this.side = on
    if (on && !this.wrong && this.motion && this.body) {
      const [job, motion] = [this.job, this.motion]
      const twin = this.body.twin()
      const wrong = await Stage.build(motion, twin, this.store)
      if (job !== this.job || !this.side) wrong.dispose()
      else {
        this.twin = twin
        this.wrong = wrong
        wrong.group.visible = false
        wrong.mount(this.scene)
      }
    } else if (!on) this.dropTwin()
    this.wrongFrame = this.frame
    this.touch()
  }

  private dropTwin() {
    this.wrong?.dispose()
    this.twin?.mesh.skeleton.dispose()
    this.wrong = this.twin = null
  }

  // Body ------------------------------------------------------------------

  /** Makes everything that does not work see-through, to show deep muscles. */
  set deep(on: boolean) {
    this.see = on
    this.repaint()
  }

  get deep() {
    return this.see
  }

  /** Changes the parts that are coloured. */
  color(work: Work) {
    this.work = work
    this.repaint()
  }

  /** Marks one structure, for example the one that was clicked. */
  choose(base: string | null) {
    this.chosen = base
    this.repaint()
  }

  private repaint() {
    if (!this.body) return
    const { primary, secondary } = this.work
    const c = this.colors
    this.body.paint((s): Paint => {
      const name = s.base ?? s.id
      if (name === this.chosen) return { color: c.chosen, rank: 3 }
      if (primary.includes(name)) return { color: c.primary, rank: 2 }
      if (secondary.includes(name)) return { color: c.secondary, hatch: true, rank: 1 }
      const color = this.body!.header.kind === 'smooth' ? c.skin : s.layer === 'bones' ? c.bone : s.layer === 'connective' ? c.tendon : s.layer === 'shell' ? c.skin : c.muscle
      return { color, alpha: this.see && s.layer !== 'bones' && this.body!.header.kind !== 'smooth' ? 0.16 : 1 }
    })
    this.touch()
  }

  // Camera ----------------------------------------------------------------

  private get framing(): Framing {
    const { camera, guides } = this.motion!.header
    return this.shape !== 'good' && guides?.[this.shape] ? guides[this.shape] : camera
  }

  look(view: View) {
    this.unturned = view === 'best'
    if (view === 'best') {
      const [x, y, z] = this.motion ? this.framing.from : [0, 0.1, 1]
      this.angle = Math.atan2(x, z)
      this.tilt = Math.atan2(y, Math.hypot(x, z))
      this.zoom = 1
    } else [this.angle, this.tilt] = VIEWS[view]
    this.touch()
  }

  turn(angle: number, tilt = 0) {
    if (this.held) return
    this.unturned = false
    this.angle += angle
    this.tilt = clamp(this.tilt + tilt, -0.4, 1.45)
    this.touch()
  }

  zoomBy(factor: number) {
    if (this.held) return
    this.zoom = clamp(this.zoom * factor, 0.6, 6)
    this.touch()
  }

  private aim(aspect: number) {
    const { center, height, width } = this.framing
    const half = Math.tan((FOV * Math.PI) / 360)
    // Two figures side by side get a little more room for long bars.
    const size = Math.max(height, (width / aspect) * (aspect < 0.75 ? 1.14 : 1)) * 1.08
    const distance = size / 2 / half / this.zoom + 0.6
    const out = new THREE.Vector3(Math.sin(this.angle) * Math.cos(this.tilt), Math.sin(this.tilt), Math.cos(this.angle) * Math.cos(this.tilt))
    const target = new THREE.Vector3(...center)
    this.camera.aspect = aspect
    this.camera.position.copy(target).addScaledVector(out, distance)
    this.camera.lookAt(target)
    this.camera.updateProjectionMatrix()
    this.camera.updateMatrixWorld()
  }

  // Drawing ---------------------------------------------------------------

  private touch() {
    this.dirty = true
    if (!this.request && this.visible) this.request = requestAnimationFrame(this.tick)
  }

  private readonly tick = (now: number) => {
    this.request = 0
    if (this.held) return
    const { motion } = this
    if (this.running && motion && !motion.still && this.visible) {
      const passed = this.last ? Math.min(0.1, (now - this.last) / 1000) : 0
      this.pacing(now - this.last)
      const step = passed * motion.header.fps * this.rate
      this.frame = (this.frame + step) % motion.frames
      this.wrongFrame = (this.wrongFrame + step * (motion.rushes(this.shape) ? 2 : 1)) % motion.frames
      this.last = now
      this.dirty = true
      this.emit('time', this.time)
    } else this.last = 0
    if (this.dirty) this.draw()
    if (this.visible && this.running && !motion?.still) this.request = requestAnimationFrame(this.tick)
  }

  /** Fewer pixels on devices that cannot keep up. */
  private pacing(ms: number) {
    if (ms <= 0 || ms > 200) return
    this.pace.push(ms)
    if (this.pace.length < 45) return
    const middle = this.pace.sort((a, b) => a - b)[22]
    this.pace.length = 0
    if (middle > 30 && this.sharpness > 0.75) {
      this.sharpness = Math.max(0.75, this.sharpness * 0.75)
      this.resize()
    }
  }

  private draw() {
    this.dirty = false
    const [w, h] = [this.host.clientWidth, this.host.clientHeight]
    if (w && h) this.paintOn(this.renderer, w, h, this.frame, this.wrongFrame)
  }

  /** Draws one moment with any renderer: the one on the page, or one that makes a file. */
  private paintOn(renderer: THREE.WebGLRenderer, w: number, h: number, frame: number, wrongFrame: number) {
    if (!this.stage || !this.motion) return
    const both = this.side && this.wrong && this.shape !== 'good'
    const cut = both ? w / 2 : w
    this.aim(cut / h)
    renderer.setScissorTest(!!both)
    const part = (stage: Stage, x: number, at: number, form: string) => {
      this.stage!.group.visible = stage === this.stage
      if (this.wrong) this.wrong.group.visible = stage === this.wrong
      stage.pose(at, { [form]: 1 })
      renderer.setViewport(x, 0, cut, h)
      renderer.setScissor(x, 0, cut, h)
      renderer.render(this.scene, this.camera)
    }
    if (both) {
      part(this.stage, 0, frame, 'good')
      part(this.wrong!, cut, wrongFrame, this.shape)
    } else part(this.stage, 0, this.shape === 'good' ? frame : wrongFrame, this.shape)
  }

  /** Draws the movement, as it is seen now, outside the page: for pictures and films. */
  copier(width: number, height: number) {
    if (!this.motion) throw new Error('Nothing is loaded')
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
    renderer.setPixelRatio(1)
    renderer.setSize(width, height, false)
    const { motion } = this
    const speed = motion.rushes(this.shape) ? 2 : 1
    this.held = true
    return {
      canvas: renderer.domElement,
      frames: motion.frames,
      fps: motion.header.fps,
      draw: (frame: number) => this.paintOn(renderer, width, height, frame % motion.frames, (frame * speed) % motion.frames),
      dispose: () => {
        renderer.dispose()
        renderer.forceContextLoss()
        this.held = false
        this.last = 0
        this.resize()
      },
    }
  }

  /** Two when the good form and a mistake stand next to each other. */
  get sides() {
    return this.side && this.wrong && this.shape !== 'good' ? 2 : 1
  }

  /** The current picture, in frames. */
  get now() {
    return this.frame
  }

  private resize() {
    if (this.held) return
    this.renderer.setPixelRatio(this.sharpness)
    this.renderer.setSize(this.host.clientWidth, this.host.clientHeight, false)
    this.touch()
  }

  /** For the 3D file: what is on stage now. */
  get scenery() {
    return this.stage && this.motion && this.body ? { stage: this.stage, motion: this.motion, body: this.body, form: this.shape } : null
  }

  // Input -----------------------------------------------------------------

  private pickAt(x: number, y: number) {
    if (!this.stage || !this.body) return
    const box = this.canvas.getBoundingClientRect()
    const [w, h] = [box.width, box.height]
    const both = this.side && this.wrong && this.shape !== 'good'
    const cut = both ? w / 2 : w
    const right = both && x - box.left > cut
    const body = right ? this.twin! : this.body
    this.aim(cut / h)
    const found = body.pick(this.renderer, this.camera, (x - box.left) % cut, y - box.top, cut, h)
    this.emit('pick', found)
    this.touch()
  }

  private watch() {
    const { canvas } = this
    const options = { signal: this.stop.signal }
    const fingers = new Map<number, { x: number; y: number }>()
    let start = { x: 0, y: 0, moved: false }
    const gap = () => {
      const [a, b] = [...fingers.values()]
      return Math.hypot(a.x - b.x, a.y - b.y)
    }
    canvas.addEventListener('pointerdown', (e) => {
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (fingers.size === 1) start = { x: e.clientX, y: e.clientY, moved: false }
      canvas.setPointerCapture(e.pointerId)
      canvas.style.cursor = 'grabbing'
    }, options)
    canvas.addEventListener('pointermove', (e) => {
      const from = fingers.get(e.pointerId)
      if (!from) return
      const before = fingers.size === 2 ? gap() : 0
      const [dx, dy] = [e.clientX - from.x, e.clientY - from.y]
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) start.moved = true
      if (before) this.zoomBy(gap() / before)
      else if (start.moved) this.turn(-dx * 0.009, e.pointerType === 'touch' ? 0 : dy * 0.006)
    }, options)
    const end = (e: PointerEvent) => {
      const known = fingers.delete(e.pointerId)
      canvas.style.cursor = 'grab'
      if (known && e.type === 'pointerup' && !start.moved && !fingers.size) this.pickAt(e.clientX, e.clientY)
    }
    canvas.addEventListener('pointerup', end, options)
    canvas.addEventListener('pointercancel', end, options)
    // A plain wheel scrolls the page. With Ctrl (or a pinch on a touchpad) it zooms.
    canvas.addEventListener('wheel', (e) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      this.zoomBy(Math.exp(-e.deltaY * 0.008))
    }, { ...options, passive: false })
    canvas.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const keys: Record<string, () => void> = {
        ' ': () => this.play(!this.running),
        ArrowLeft: () => this.turn(-0.15),
        ArrowRight: () => this.turn(0.15),
        ArrowUp: () => this.turn(0, 0.1),
        ArrowDown: () => this.turn(0, -0.1),
        '+': () => this.zoomBy(1.2),
        '=': () => this.zoomBy(1.2),
        '-': () => this.zoomBy(1 / 1.2),
        ',': () => this.step(-1),
        '.': () => this.step(1),
        '0': () => this.look('best'),
        '1': () => this.look('front'),
        '2': () => this.look('side'),
        '3': () => this.look('back'),
      }
      const act = keys[e.key]
      if (!act) return
      e.preventDefault()
      act()
    }, options)
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault()
      this.emit('error', new Error('The 3D picture was interrupted'))
    }, options)
    canvas.addEventListener('webglcontextrestored', () => this.touch(), options)

    const size = new ResizeObserver(() => this.resize())
    size.observe(this.host)
    const seen = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting
      if (this.visible) this.touch()
    })
    seen.observe(this.host)
    this.observers.push(size, seen)
  }

  dispose() {
    this.job++
    this.stop.abort()
    cancelAnimationFrame(this.request)
    this.request = 0
    this.visible = false
    this.observers.forEach((o) => o.disconnect())
    this.dropTwin()
    this.stage?.dispose()
    this.body?.dispose()
    this.renderer.dispose()
    // Gives the memory of the graphics card back now, not when the browser thinks of it.
    this.renderer.forceContextLoss()
    this.canvas.remove()
  }
}
