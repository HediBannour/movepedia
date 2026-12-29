/** Draws the still pictures of the exercises. Driven by tools/pictures.mjs through window.draw(). */
import * as THREE from 'three'
import { Motion } from '../src/files'
import { COLORS } from '../src/player'
import { Stage, Store } from '../src/stage'

const get = async (p: string) => {
  const r = await fetch('/data/' + p)
  if (!r.ok) throw new Error(`${p} ${r.status}`)
  return r.arrayBuffer()
}
const store = new Store(get)
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
renderer.setPixelRatio(1)
const FOV = 12

/** `peak`: the one moment that tells the most, `moments`: three of them side by side. */
interface Order { id: string; body: 'male' | 'female'; primary: string[]; secondary: string[]; show: 'peak' | 'moments'; size: number; type: string; quality: number }

/** Every picture has the floor at the same height, so that figures side by side stand on one line. */
export async function draw({ id, body: name, primary, secondary, show, size, type, quality }: Order) {
  const [motion, body] = await Promise.all([get(`motions/${name[0]}/${id}.mvm`).then((d) => Motion.read(d)), store.body(name)])
  const { peak = 0.45, moments = [0, 0.25, 0.45] } = motion.header
  const times = show === 'peak' ? [peak] : moments
  const stage = await Stage.build(motion, body, store)
  body.paint((s) => {
    const base = s.base ?? s.id
    if (primary.includes(base)) return { color: COLORS.primary, rank: 2 }
    if (secondary.includes(base)) return { color: COLORS.secondary, hatch: true, rank: 1 }
    return { color: s.layer === 'bones' ? COLORS.bone : s.layer === 'connective' ? COLORS.tendon : s.layer === 'shell' ? COLORS.skin : COLORS.muscle }
  })
  const scene = new THREE.Scene()
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb4bdc9, 1.9))
  for (const [strength, x, y, z] of [[2.2, -2.5, 5, 3.5], [0.8, 3, 2, -3]]) {
    const light = new THREE.DirectionalLight(0xffffff, strength)
    light.position.set(x, y, z)
    scene.add(light)
  }
  stage.mount(scene)
  const { center, from, height, width } = motion.header.camera
  const flat = Math.hypot(from[0], from[2]) || 1
  const direction = new THREE.Vector3(from[0] / flat, Math.min(0.32, Math.max(0.1, from[1] / flat)), from[2] / flat).normalize()
  const top = center[1] + height / 2
  const tall = Math.max((top * 1.03) / 0.88, width, 0.9)
  const target = new THREE.Vector3(center[0], tall * 0.38, center[2])
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100)
  camera.position.copy(target).addScaledVector(direction, tall / 2 / Math.tan((FOV * Math.PI) / 360))
  camera.lookAt(target)
  renderer.setSize(size * times.length, size)
  renderer.setScissorTest(true)
  times.forEach((t, i) => {
    stage.pose(t * motion.frames, { good: 1 })
    renderer.setViewport(i * size, 0, size, size)
    renderer.setScissor(i * size, 0, size, size)
    renderer.render(scene, camera)
  })
  const url = renderer.domElement.toDataURL(type, quality)
  stage.dispose()
  return url
}
/** Front and back of a standing body with some parts coloured. Parts that nobody would see are shown through the others. */
export async function drawBody({ body: name, parts, views, size }: { body: string; parts: string[]; views: number[]; size: number }) {
  const [motion, body] = [Motion.still(), await store.body(name)]
  const stage = await Stage.build(motion, body, store)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1 / views.length, 0.1, 100)
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb4bdc9, 1.9), camera)
  for (const [strength, x, y, z] of [[2.2, -2.5, 5, 3.5], [0.8, 3, 2, -3]]) {
    const light = new THREE.DirectionalLight(0xffffff, strength)
    light.position.set(x, y, z)
    camera.add(light)
  }
  stage.mount(scene)
  stage.pose(0, { good: 1 })
  renderer.setSize(size, size)
  renderer.setScissorTest(true)
  const wide = size / views.length
  const paint = (through: boolean) => {
    body.paint((s) => {
      if (parts.includes(s.base ?? s.id)) return { color: COLORS.primary, rank: 2 }
      return { color: s.layer === 'bones' ? COLORS.bone : s.layer === 'connective' ? COLORS.tendon : s.layer === 'shell' ? COLORS.skin : COLORS.muscle, alpha: through && s.layer !== 'bones' ? 0.16 : 1 }
    })
    views.forEach((angle, i) => {
      const target = new THREE.Vector3(0, 0.88, 0)
      camera.position.set(Math.sin(angle), 0.06, Math.cos(angle)).multiplyScalar(0.98 / Math.tan((FOV * Math.PI) / 360)).add(target)
      camera.lookAt(target)
      camera.updateMatrixWorld()
      renderer.setViewport(i * wide, 0, wide, size)
      renderer.setScissor(i * wide, 0, wide, size)
      renderer.render(scene, camera)
    })
    const flat = document.createElement('canvas')
    flat.width = flat.height = size
    const ctx = flat.getContext('2d')!
    ctx.drawImage(renderer.domElement, 0, 0)
    const { data } = ctx.getImageData(0, 0, size, size)
    let red = 0
    for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 200 && data[i] > 1.7 * data[i + 1] && data[i] > 70) red++
    return red / (size * size)
  }
  const seen = parts.length ? paint(false) : (paint(false), 1)
  if (seen < 0.0025) paint(true)
  const url = renderer.domElement.toDataURL('image/webp', 0.85)
  stage.dispose()
  return { url, seen }
}
Object.assign(window, { draw, drawBody, ready: true })
