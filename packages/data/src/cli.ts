/** pnpm check:data */
import path from 'node:path'
import { check, load } from './files'

const library = load(path.resolve(import.meta.dirname, '../../..'))
const problems = check(library)
for (const p of problems) console.error(p)
console.log(`${library.exercises.length} exercises, ${problems.length} problems`)
process.exit(problems.length ? 1 : 0)
