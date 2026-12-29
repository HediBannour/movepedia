import { readdirSync, readFileSync } from 'node:fs'
import { MeshoptDecoder } from 'meshoptimizer'
import { expect, test } from 'vitest'
import { readMesh } from '../src/files'

/** How many triangles of a mesh turn their back to the side their normals point to. */
async function backwards(path: string) {
  const file = readFileSync(path)
  const { index, streams } = await readMesh(file.buffer.slice(file.byteOffset, file.byteOffset + file.length) as ArrayBuffer, MeshoptDecoder)
  const { pos, nor } = streams
  let wrong = 0
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [4 * index[i], 4 * index[i + 1], 4 * index[i + 2]]
    const u = [0, 1, 2].map((k) => pos[b + k] - pos[a + k])
    const v = [0, 1, 2].map((k) => pos[c + k] - pos[a + k])
    const face = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    if (face.reduce((sum, x, k) => sum + x * (nor[a + k] + nor[b + k] + nor[c + k]), 0) < 0) wrong++
  }
  return wrong
}

const root = new URL('../../../data/', import.meta.url).pathname

test('every piece of equipment faces outwards', { timeout: 60_000 }, async () => {
  const wrong: string[] = []
  for (const file of readdirSync(root + 'equipment')) if (await backwards(root + 'equipment/' + file)) wrong.push(file)
  expect(wrong).toEqual([])
})
