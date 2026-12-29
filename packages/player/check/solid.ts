/** The closed parts of a piece of equipment, and how deep a point is inside one: for through.ts and across.ts. */
import * as THREE from 'three'

/** One closed part of a mesh. A convex one is known by its planes; for the others the crossings of a ray are counted. */
export interface Solid { box: THREE.Box3; planes?: Float32Array; triangles?: Float32Array }
const solids = new WeakMap<THREE.BufferGeometry, Solid[]>()
export function closed(geometry: THREE.BufferGeometry) {
  const known = solids.get(geometry)
  if (known) return known
  const { index, attributes: { position } } = geometry
  if (!geometry.boundingBox) geometry.computeBoundingBox()
  const size = Math.max(...geometry.boundingBox!.getSize(new THREE.Vector3()).toArray())
  const names = new Map<string, number>()
  const points: number[] = []
  const same = Array.from({ length: position.count }, (_, i) => {
    const p = [position.getX(i), position.getY(i), position.getZ(i)]
    const key = p.map((x) => Math.round((x / size) * 20000)).join()
    let n = names.get(key)
    if (n === undefined) names.set(key, (n = names.size)), points.push(...p)
    return n
  })
  const parent = Int32Array.from({ length: names.size }, (_, i) => i)
  const find = (i: number): number => { while (parent[i] !== i) i = parent[i] = parent[parent[i]]; return i }
  const count = index ? index.count : position.count
  const triangles: [number, number, number][] = []
  for (let t = 0; t < count; t += 3) {
    const [p, q, r] = [0, 1, 2].map((k) => same[index ? index.getX(t + k) : t + k])
    if (p === q || q === r || r === p) continue
    triangles.push([p, q, r])
    parent[find(p)] = find(q)
    parent[find(q)] = find(r)
  }
  const groups = new Map<number, [number, number, number][]>()
  for (const t of triangles) { const g = find(t[0]); (groups.get(g) ?? groups.set(g, []).get(g)!).push(t) }
  const out: Solid[] = []
  const at = (i: number) => new THREE.Vector3(points[3 * i], points[3 * i + 1], points[3 * i + 2])
  for (const list of groups.values()) {
    const edges = new Map<string, number>()
    for (const t of list) for (let k = 0; k < 3; k++) { const e = [t[k], t[(k + 1) % 3]].sort((x, y) => x - y).join(); edges.set(e, (edges.get(e) ?? 0) + 1) }
    if ([...edges.values()].some((n) => n !== 2)) continue // open: a sheet, not a thing with an inside
    const corners = [...new Set(list.flat())]
    const own = Float32Array.from(corners.flatMap((i) => at(i).toArray()))
    const box = new THREE.Box3().setFromArray(own)
    const small = Math.max(...box.getSize(new THREE.Vector3()).toArray())
    const planes: number[] = []
    let convex = list.length < 3000
    if (convex) {
      const middle = box.getCenter(new THREE.Vector3())
      for (const [p, q, r] of list) {
        const n = at(q).sub(at(p)).cross(at(r).sub(at(p)))
        if (n.length() < 1e-12) continue
        n.normalize()
        let d = n.dot(at(p))
        if (n.dot(middle) > d) n.negate(), (d = -d)
        for (let i = 0; i < own.length && convex; i += 3) if (n.x * own[i] + n.y * own[i + 1] + n.z * own[i + 2] > d + 0.012 * small) convex = false
        if (!convex) break
        planes.push(n.x, n.y, n.z, d)
      }
    }
    out.push({ box, ...(convex ? { planes: Float32Array.from(planes) } : { triangles: Float32Array.from(list.flatMap((t) => t.flatMap((i) => at(i).toArray()))) }) })
  }
  solids.set(geometry, out)
  return out
}

const RAY = new THREE.Vector3(0.5377, 0.7071, 0.4593).normalize()
const face = new THREE.Triangle()
const spot = new THREE.Vector3()
/** How deep a point is inside a solid, in the measure of the room; 0 outside. */
export function inside(s: Solid, p: THREE.Vector3, grow: Float32Array | null, scale: number) {
  if (s.planes) {
    let depth = Infinity
    for (let i = 0, k = 0; i < s.planes.length; i += 4, k++) {
      const d = (s.planes[i + 3] - s.planes[i] * p.x - s.planes[i + 1] * p.y - s.planes[i + 2] * p.z) / grow![k]
      if (d <= 0) return 0
      if (d < depth) depth = d
    }
    return depth
  }
  const t = s.triangles!
  let odd = false
  for (let i = 0; i < t.length; i += 9) {
    const [ex, ey, ez, fx, fy, fz] = [t[i + 3] - t[i], t[i + 4] - t[i + 1], t[i + 5] - t[i + 2], t[i + 6] - t[i], t[i + 7] - t[i + 1], t[i + 8] - t[i + 2]]
    const [hx, hy, hz] = [RAY.y * fz - RAY.z * fy, RAY.z * fx - RAY.x * fz, RAY.x * fy - RAY.y * fx]
    const det = ex * hx + ey * hy + ez * hz
    if (Math.abs(det) < 1e-14) continue
    const [sx, sy, sz] = [p.x - t[i], p.y - t[i + 1], p.z - t[i + 2]]
    const u = (sx * hx + sy * hy + sz * hz) / det
    if (u < 0 || u > 1) continue
    const [qx, qy, qz] = [sy * ez - sz * ey, sz * ex - sx * ez, sx * ey - sy * ex]
    const v = (RAY.x * qx + RAY.y * qy + RAY.z * qz) / det
    if (v < 0 || u + v > 1) continue
    if ((fx * qx + fy * qy + fz * qz) / det > 0) odd = !odd
  }
  if (!odd) return 0
  let near = Infinity
  for (let i = 0; i < t.length; i += 9) {
    face.a.fromArray(t, i), face.b.fromArray(t, i + 3), face.c.fromArray(t, i + 6)
    near = Math.min(near, face.closestPointToPoint(p, spot).distanceToSquared(p))
  }
  return Math.sqrt(near) * scale
}
