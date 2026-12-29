import fs from 'node:fs'
import path from 'node:path'
import { expect, it } from 'vitest'
import { licences, origin, pages, promised, reach, repository } from '../src/contribution'
import { load, type Library } from '../src/files'

const library = load(path.resolve(import.meta.dirname, '../../..'))
const before = new Set(library.sources.map((s) => s.id))
const borrowed = (licence: 'MIT' | 'CC-BY-4.0', url = 'https://github.com/someone/moves'): Library => {
  const [first] = library.exercises
  return {
    ...library,
    sources: [...library.sources, { id: 'someone', title: 'Someone', url, licence, version: '1', credit: 'Someone', used_for: { en: 'A movement', fr: 'Un mouvement' } }],
    exercises: [{ ...first, sources: [...first.sources, { id: 'someone', for: ['motion'] }] }, ...library.exercises.slice(1)],
  }
}
const slug = library.exercises[0].slug
const say = (licence: string | null) => async () => licence

it('finds the pages of a change', () => {
  expect(pages([{ file: 'data/exercises/push-up.yaml', added: false }, { file: 'data/exercises/a b.yaml', added: true }, { file: 'README.md', added: false }])).toEqual(['push-up'])
})

it('refuses files whose origin cannot be read', () => {
  const files = ['data/motions/m/push-up.mvm', 'data/pictures/small/a.webp', 'walk.FBX', 'tools/art/dance.bvh', 'data/exercises/push-up.yaml', 'tools/motion/engine/sets/c_dance.py']
  const stops = origin(files.map((file) => ({ file, added: true })))
  expect(stops.map((s) => s.level)).toEqual(['stop', 'stop', 'stop', 'stop'])
  expect(stops[0].text).toContain('made by a program')
})

it('stops when a source declares a licence that its repository does not have', async () => {
  const [last] = (await licences(borrowed('MIT'), [slug], before, say('GPL-3.0'))).slice(-1)
  expect(last.level).toBe('stop')
  expect(last.text).toContain('not a licence that Movepedia can accept')
  expect((await licences(borrowed('MIT'), [slug], before, say('CC-BY-4.0'))).at(-1)!.level).toBe('stop')
})

it('asks a person to look at every new source, even when the licence agrees', async () => {
  expect((await licences(borrowed('MIT'), [slug], before, say('MIT'))).at(-1)!.level).toBe('look')
  expect((await licences(borrowed('MIT', 'https://example.org/moves'), [slug], before, say(null))).at(-1)!.text).toContain('No program could read')
})

it('sees a new source even when no page names it', async () => {
  const lonely = { ...borrowed('MIT'), exercises: library.exercises }
  expect((await licences(lonely, [], before, say(null))).map((f) => f.level)).toEqual(['look'])
})

it('reads the address of a repository', () => {
  expect(repository('https://github.com/robin38n/human-muscle-rig')).toBe('robin38n/human-muscle-rig')
  expect(repository('https://github.com/a/b.git')).toBe('a/b')
  expect(repository('https://github.com.evil.org/a/b')).toBeNull()
  expect(repository('https://example.org/a/b')).toBeNull()
})

it('wants the box to be ticked', () => {
  expect(promised('- [x] I wrote the text myself')).toBe(true)
  expect(promised('- [X] I wrote the text myself')).toBe(true)
  expect(promised('- [ ] I wrote the text myself')).toBe(false)
  expect(promised('')).toBe(false)
})

it('finds the lines of a set that do more than describe a movement', () => {
  const folder = path.resolve(import.meta.dirname, '../../../tools/motion/engine')
  const engine = fs.readdirSync(folder).filter((f) => f.endsWith('.py')).map((f) => f.replace('.py', ''))
  const level = (text: string) => reach('c_x', text, engine)[0]!.level
  // Our own sets only describe movements. One of them, s_machines, also looks at the names inside its own functions.
  for (const f of fs.readdirSync(path.join(folder, 'sets')).filter((x) => x.endsWith('.py') && x !== 's_machines.py')) expect(reach(f.replace('.py', ''), fs.readFileSync(path.join(folder, 'sets', f), 'utf8'), engine).filter((x) => x.level === 'stop'), f).toEqual([])
  for (const text of ['import os', 'import numpy as np, subprocess', 'from os import system', 'x = 1; import socket', '  from urllib.request import urlopen', "open('/etc/passwd')", 'exec (code)', '__import__("os")', '().__class__', 'np.load("x")', 'np . fromfile("x")', 'pose.tofile("x")'])
    expect(level(`from lib import *\n${text}`), text).toBe('stop')
  for (const text of ["M('open', 'Hips roll open', 'hips')", '# import os: not needed', 'import lib, shapes', 'import numpy as np', 'from sets.a_squat import smith']) expect(level(text), text).toBe('look')
})
