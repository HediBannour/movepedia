/** What can be said about a contribution without opening a browser: origin, licences, missing pieces. Used by tools/contribution.ts. */
import type { Library } from './files'
import { LICENCES } from './schema'

export interface Change { file: string; added: boolean }
export interface Finding { level: 'stop' | 'look' | 'fine'; text: string }

const MEDIA = /\.(mvm|mvb|bin|glb|gltf|fbx|obj|stl|blend|bvh|usdz?|webp|png|jpe?g|gif|avif|svg|mp4|webm|mov|mp3|wav|npz|zip|gz)$/i
/** Folders that only the programs of this repository fill. */
const MADE_HERE = /^data\/(motions|pictures|equipment|bodies)\//

/** Pages that the change adds or edits. */
export const pages = (changes: Change[]) => changes.flatMap((c) => /^data\/exercises\/([a-z0-9-]+)\.yaml$/.exec(c.file)?.[1] ?? [])

/** Files whose origin nobody can check by reading them. */
export function origin(changes: Change[]): Finding[] {
  return changes.filter((c) => MEDIA.test(c.file)).map((c) => ({
    level: 'stop',
    text: MADE_HERE.test(c.file)
      ? `\`${c.file}\` is made by a program from the text of the movement. Leave it out: a maintainer makes it again.`
      : `\`${c.file}\` is not text. We cannot see where a picture, a film or a 3D file comes from: describe the movement in words or as key poses.`,
  }))
}

/** `owner/name` of a GitHub address, or null. */
export const repository = (url: string) => /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+?)(\.git)?\/?(#.*)?$/.exec(url)?.[1] ?? null

/**
 * The licence of every source that the changed pages name.
 * `known` lists the sources that were there before the change; `ask` gives the licence that GitHub reads in a repository.
 */
export async function licences(library: Library, slugs: string[], known: Set<string>, ask: (repo: string) => Promise<string | null>): Promise<Finding[]> {
  const found: Finding[] = []
  const used = new Set(library.exercises.filter((e) => slugs.includes(e.slug)).flatMap((e) => e.sources.map((s) => s.id)))
  for (const s of library.sources) {
    const fresh = !known.has(s.id)
    if (!used.has(s.id) && !fresh) continue
    if (!fresh) { found.push({ level: 'fine', text: `${s.title}: ${s.licence}, already checked` }); continue }
    const repo = repository(s.url)
    const read = repo ? await ask(repo) : null
    if (read && read !== s.licence) {
      const open = (LICENCES as readonly string[]).includes(read)
      found.push({ level: 'stop', text: `${s.title} says ${s.licence}, but GitHub reads ${read} in ${s.url}${open ? '' : ', which is not a licence that Movepedia can accept'}` })
    } else found.push({ level: 'look', text: `${s.title} is new. ${read ? `GitHub reads ${read} there too.` : 'No program could read its licence.'} A person must open ${s.url} and check that the authors own what they share.` })
  }
  return found
}

/** The box that the author ticks in the pull request. */
export const promised = (body: string) => /^\s*[-*]\s*\[x\].*\bI wrote\b/im.test(body)

/** Pages whose movement can be watched, and pages that wait for one. */
export function movements(library: Library, slugs: string[]): Finding[] {
  return library.exercises.filter((e) => slugs.includes(e.slug)).map((e) => e.animation
    ? { level: 'fine', text: `${e.slug} has a movement: look at its picture` }
    : { level: 'look', text: `${e.slug} has no movement yet: the page will say so` })
}

/**
 * A set of movements is a small program, and it runs on the computer of whoever draws it. This finds the lines that do more than describe
 * a movement. It reads words and proves nothing: a person still reads the whole set before it runs outside the robot, which is thrown away.
 */
export function reach(name: string, text: string, engine: readonly string[]): Finding[] {
  const known = (module: string) => ['numpy', 'math', 'sets'].includes(module.split('.')[0]!) || engine.includes(module)
  const strange = text.split('\n').flatMap((line, i) => {
    const code = line.replace(/#.*$/, '').replace(/\bdef __(init|getitem|len|call)__|\.__name__\b/g, '')
    const modules = [...code.matchAll(/(?:^|;)\s*(?:from\s+([\w.]+)\s+import\b|import\s+(.+?)\s*(?:;|$))/g)].flatMap(([, from, list]) => (from ? [from] : list!.split(',').map((m) => m.trim().split(/\s+/)[0]!)))
    const far = /\b(?:open|exec|eval|compile|getattr|globals|locals|vars|input|breakpoint)\s*\(|\b__\w+__\b|\bnp\s*\.\s*(?:load\w*|save\w*|\w*fromfile|genfromtxt|memmap|ctypeslib|lib|f2py|testing)\b|\.\s*(?:tofile|dump|system|popen)\b/.test(code)
    return far || modules.some((m) => !known(m)) ? [{ level: 'stop' as const, text: `${name}.py, line ${i + 1}, does more than describe a movement: ${line.trim().slice(0, 120)}` }] : []
  })
  return strange.length ? strange.slice(0, 20) : [{ level: 'look', text: `${name}.py: nothing strange was found by a program. Read every line before you run it on your own computer` }]
}
