import { deflateSync } from 'node:zlib'
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { crc32, movingPng, zip } from '../src/files-out'

const bytes = (s: string) => new TextEncoder().encode(s)
const big = (n: number) => Uint8Array.of(n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255)
/** A PNG of one colour, written here and not by the code under test. */
function png(size: number, [r, g, b, a]: number[]) {
  const part = (name: string, data: Uint8Array) => Buffer.concat([big(data.length), bytes(name), data, big(crc32(bytes(name), data))])
  const row = [0, ...Array.from({ length: size }, () => [r, g, b, a]).flat()]
  return new Uint8Array(Buffer.concat([Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10), part('IHDR', Uint8Array.of(...big(size), ...big(size), 8, 6, 0, 0, 0)), part('IDAT', new Uint8Array(deflateSync(Uint8Array.from(Array.from({ length: size }, () => row).flat())))), part('IEND', new Uint8Array())]))
}
/** Other programs read what we write. Without them, their part is left out: the robot of the repository has them. */
const has = (program: string, ask: string) => spawnSync(program, [ask]).status === 0
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'movepedia-'))
afterAll(() => fs.rmSync(out, { recursive: true, force: true }))
const work = (name: string, data: Uint8Array) => {
  const file = path.join(out, name)
  fs.writeFileSync(file, data)
  return file
}

it('counts like everybody else', () => expect(crc32(bytes('123456789'))).toBe(0xcbf43926))

describe('moving PNG', () => {
  const file = work('a.png', movingPng([png(4, [255, 0, 0, 255]), png(4, [0, 255, 0, 128]), png(4, [0, 0, 255, 0])], 67, 'Movepedia © test'))
  it.skipIf(!has('ffmpeg', '-version'))('is read by another program, with its pictures and its transparency', () => {
    const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'])
    const at = (i: number) => [...raw.subarray(i * 64, i * 64 + 4)]
    expect(raw.length).toBe(3 * 64)
    expect([at(0), at(1), at(2)]).toEqual([[255, 0, 0, 255], [0, 255, 0, 128], [0, 0, 255, 0]])
  })
})

describe('archive', () => {
  it.skipIf(!has('python3', '--version'))('is opened by another program, with accents and empty files', () => {
    const file = work('a.zip', zip([{ name: 'squat/étape.txt', data: bytes('bonjour') }, { name: 'vide.bin', data: new Uint8Array() }], new Date(2026, 11, 25, 10, 30)))
    const code = 'import sys,zipfile,json; z=zipfile.ZipFile(sys.argv[1]); print(json.dumps([z.testzip(), {i.filename: [z.read(i).decode(), list(i.date_time)] for i in z.infolist()}]))'
    expect(JSON.parse(execFileSync('python3', ['-I', '-c', code, file], { encoding: 'utf8' }))).toEqual([null, { 'squat/étape.txt': ['bonjour', [2026, 12, 25, 10, 30, 0]], 'vide.bin': ['', [2026, 12, 25, 10, 30, 0]] }])
  })
})
