import fs from 'node:fs'
import path from 'node:path'
import { constants, deflateRawSync, gunzipSync, gzipSync } from 'node:zlib'
import { afterEach, expect, it, vi } from 'vitest'
import { gunzip } from '../src/files'
import { inflate, ungzip } from '../src/inflate'

const root = path.resolve(import.meta.dirname, '../../..')
/** The same on every run. */
const noise = (n: number, most: number, seed = 7) => Uint8Array.from({ length: n }, () => ((seed = (seed * 48271) % 2147483647) >> 8) % most)
afterEach(() => vi.unstubAllGlobals())

it('unpacks what zlib has packed, in every way that zlib packs', () => {
  const text = new TextEncoder().encode('Movepedia, le mouvement pour tous. '.repeat(900))
  for (const data of [new Uint8Array(), Uint8Array.of(1), noise(70_000, 256), noise(40_000, 5), new Uint8Array(100_000), text])
    for (const level of [0, 1, 6, 9])
      for (const strategy of [constants.Z_DEFAULT_STRATEGY, constants.Z_FIXED, constants.Z_HUFFMAN_ONLY]) expect(Buffer.compare(inflate(deflateRawSync(data, { level, strategy })), data)).toBe(0)
})

it('unpacks the real films and pieces of equipment', () => {
  for (const folder of ['data/motions/m', 'data/equipment', 'data/bodies']) {
    const names = fs.readdirSync(path.join(root, folder)).filter((n) => /\.mv[mb]$/.test(n))
    for (const name of names.filter((_, i) => i % Math.ceil(names.length / 25) === 0)) {
      const file = fs.readFileSync(path.join(root, folder, name))
      expect(Buffer.compare(ungzip(file), gunzipSync(file)), name).toBe(0)
    }
  }
})

it('reads a head with a name', () => {
  const file = gzipSync('hello')
  const named = Buffer.concat([file.subarray(0, 3), Buffer.of(8), file.subarray(4, 10), Buffer.from('a.mvm\0'), file.subarray(10)])
  expect(new TextDecoder().decode(ungzip(named))).toBe('hello')
})

it('stops on damaged files and on files made to fill the memory', () => {
  const good = deflateRawSync(noise(5000, 9))
  expect(() => inflate(good.subarray(0, good.length - 20))).toThrow('Damaged')
  expect(() => inflate(Uint8Array.of(7))).toThrow('Damaged')
  expect(() => inflate(deflateRawSync(new Uint8Array(1_000_000)), 1000)).toThrow('Too large')
  for (let i = 0; i < 400; i++) {
    const bad = Uint8Array.from(good)
    bad[(i * 37) % bad.length] ^= 1 << (i % 8)
    try {
      inflate(bad, 100_000)
    } catch (e) {
      expect(String(e)).toMatch(/Damaged|Too large/)
    }
  }
})

it('takes over in a browser that cannot unpack', async () => {
  const file = gzipSync(noise(3000, 40))
  const data = new Uint8Array(file).buffer
  const usual = new Uint8Array(await gunzip(data))
  vi.stubGlobal('DecompressionStream', undefined)
  expect(new Uint8Array(await gunzip(data))).toEqual(usual)
})
