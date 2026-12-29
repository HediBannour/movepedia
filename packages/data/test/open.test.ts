/** The published files follow the published schema, and a program that is not ours agrees. */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, beforeAll, expect, it } from 'vitest'
import { publish } from '../src/build'
import { load } from '../src/files'

const root = path.resolve(import.meta.dirname, '../../..')
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'movepedia-'))
const python = spawnSync('python3', ['-I', '-c', 'import jsonschema, yaml']).status === 0
beforeAll(() => void publish(load(root), out), 60_000)
afterAll(() => fs.rmSync(out, { recursive: true }))

/** Prints how many files the schema accepts, then whether it refuses three broken ones. */
const PROGRAM = `
import copy, glob, json, sys, warnings
warnings.simplefilter('ignore')
import jsonschema, yaml
out, root = sys.argv[1:]
def checker(name):
    schema = json.load(open(f'{out}/{name}'))
    kind = jsonschema.validators.validator_for(schema)
    kind.check_schema(schema)
    return kind(schema)
made, written = checker('schema.json'), checker('schema-source.json')
files = json.load(open(f'{out}/exercises.json'))['exercises']
sources = [yaml.load(open(f), Loader=getattr(yaml, 'CSafeLoader', yaml.SafeLoader)) for f in glob.glob(f'{root}/data/exercises/*.yaml')]
one = json.load(open(f'{out}/exercises/push-up.json'))['exercise']
broken = [dict(copy.deepcopy(one), **change) for change in ({'level': 'expert'}, {'goals': []}, {'unknown': 1})]
print(json.dumps([len(files), sum(made.is_valid(x) for x in files), len(sources), sum(written.is_valid(x) for x in sources), sum(made.is_valid(x) for x in broken)]))
`

it.skipIf(!python)('is checked by Python, without our code', () => {
  const run = spawnSync('python3', ['-I', '-c', PROGRAM, out, root], { encoding: 'utf8' })
  expect(run.stderr).toBe('')
  const [files, good, sources, written, broken] = JSON.parse(run.stdout) as number[]
  expect(files).toBeGreaterThan(1000)
  expect([good, written, broken]).toEqual([files, sources, 0])
}, 120_000)
