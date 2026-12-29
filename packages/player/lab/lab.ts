/** Contact sheets for checking movements by eye: ?ids=a,b&t=0,.5&body=male&form=good|all&cols=6&size=260&view=front; id@.4 shows that movement at .4 only, id@.4!arch its mistake; id@.4^60:12 that moment from another side: 60 degrees from the front towards the left of the picture, 12 up */
import * as THREE from 'three'
import { Motion } from '../src/files'
import { Stage, Store } from '../src/stage'
const q = new URLSearchParams(location.search), get = async (p: string) => { const r = await fetch('/data/' + p); if (!r.ok) throw new Error(p + ' ' + r.status); return r.arrayBuffer() }
const store = new Store(get), size = +(q.get('size') ?? 260), cols = +(q.get('cols') ?? 6), ids = q.get('ids')!.split(','), times = (q.get('t') ?? '0,.45').split(',').map(Number), name = q.get('body') ?? 'male', dir = q.get('dir') ?? 'motions', hot = (q.get('hot') ?? 'quads').split(',')
const g = document.getElementById('g')!; g.style.gridTemplateColumns = `repeat(${cols},1fr)`
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(size, size)
const w = window as unknown as Record<string, unknown>; w.done = 0; w.errors = []
void (async () => {
  const body = await store.body(name)
  body.paint((s) => ({ color: hot.includes(s.group!) ? 0xe0402f : body.header.kind === 'smooth' ? 0xb9bec7 : s.layer === 'bones' ? 0xe8e2cd : s.layer === 'connective' ? 0xd6dbe4 : 0x9aa1ab }))
  for (const [, id, own, round, up, wrong] of ids.map((s) => /^([^@!^]+)(?:@([^!^]+))?(?:\^(-?\d+):(-?\d+))?(?:!(.+))?$/.exec(s)!)) try {
    const motion = await Motion.read(await get(`${dir}/${name[0] === 'f' ? 'f' : 'm'}/${id}.mvm`)), stage = await Stage.build(motion, body, store)
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0xffffff); scene.add(new THREE.HemisphereLight(0xffffff, 0xb9c3cf, 1.7)); stage.mount(scene); for (const [s, x, y, z] of [[2.1, -2.5, 5, 3.5], [0.9, 2, 2, -3]]) { const l = new THREE.DirectionalLight(0xffffff, s); l.position.set(x, y, z); scene.add(l) }
    for (const form of wrong ? [wrong] : q.get('form') === 'all' ? Object.keys(motion.header.forms) : [q.get('form') ?? 'good']) {
    const guide = form !== 'good' && motion.header.guides?.[form], f = { ...(guide || motion.header.camera) }, camera = new THREE.PerspectiveCamera(6, 1, .1, 200), c = new THREE.Vector3(...f.center)
    const from = round ? new THREE.Vector3().setFromSphericalCoords(1, ((90 - +up) * Math.PI) / 180, (+round * Math.PI) / 180) : q.get('view') === 'front' ? new THREE.Vector3(0, .1, 1) : q.get('view') === 'side' ? new THREE.Vector3(1, .1, 0) : q.get('view') === 'back' ? new THREE.Vector3(-.6, .3, -1) : new THREE.Vector3(...f.from), zoom = +(q.get('zoom') ?? 1), at = q.get('at')
    for (const t of own ? [+own] : times) {
      stage.pose(t * motion.frames, { [form]: 1 }); const target = at ? body.figure.bones[body.header.bones.findIndex((b) => b.name === at)].place.clone() : c
      camera.position.copy(target).addScaledVector(from.clone().normalize(), Math.max(f.height, f.width) / zoom / 2 / Math.tan(Math.PI / 60)); camera.lookAt(target); camera.updateMatrixWorld()
      renderer.render(scene, camera); const fig = document.createElement('figure'), img = new Image(); img.src = renderer.domElement.toDataURL('image/jpeg', .85); fig.innerHTML = `<figcaption>${form === 'good' ? id : `✗ ${wrong ? id + ' ' : ''}${form}`} ${t}${round ? ` ${round}:${up}` : ''}</figcaption>`; fig.prepend(img); g.append(fig)
    } }
    stage.dispose(); (w.done as number)++; w.done = (w.done as number) + 0
  } catch (e) { (w.errors as string[]).push(id + ': ' + e) }
  w.ready = true; document.title = 'ready'
})()
