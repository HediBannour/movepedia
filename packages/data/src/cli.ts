/** pnpm check:data */
import path from 'node:path'
import { check, load, standing } from './files'

const library = load(path.resolve(import.meta.dirname, '../../..'))
const problems = check(library)
for (const p of problems) console.error(p)
const stand = standing(library)
const late = Object.keys(library.checks).filter((slug) => !stand.has(slug))
if (late.length) console.log(`Changed since an AI checked them, so closed to search engines again (docs/REVIEW.md): ${late.join(', ')}`)
console.log(`${library.exercises.length} exercises, ${problems.length} problems`)
process.exit(problems.length ? 1 : 0)
