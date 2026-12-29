/** Fetches the offline copy and puts each file where sw.js will look for it. tools/finish.mjs makes the packs. */
import type { Language } from '@movepedia/data'
import { offline } from '@/i18n/offline'
import { base } from './base'

export interface Pack { file: string; bytes: number; files: number }
export type Packs = Record<'common' | Language, Pack[]>
const KEY = 'movepedia:offline'
const cacheOf = (address: string) => (address.startsWith(`${base}/_astro/`) || address.startsWith(`${base}/m/`) ? 'movepedia-files' : 'movepedia-pages')

/** Names of the packs that have been put away here. */
export function here(): string[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') as string[] } catch { return [] }
}
/** Which part of the copy a file is: its name without the mark of its content. */
const part = (file: string) => file.replace(/-[^-]+$/, '')
/** The copy here is one of an older version of the site. */
export const outdated = (missing: Pack[], kept: string[]) => missing.some((p) => kept.some((k) => part(k) === part(p.file)))
const remember = (files: string[]) => localStorage.setItem(KEY, JSON.stringify(files))
export const possible = () => 'caches' in window && 'serviceWorker' in navigator && 'DecompressionStream' in window
export const packs = () => fetch(`${base}/offline/index.json`, { cache: 'no-cache' }).then((r) => (r.ok ? (r.json() as Promise<Packs>) : Promise.reject(new Error(String(r.status)))))

async function unpack(bytes: ArrayBuffer) {
  const list = new DataView(bytes).getUint32(0, true)
  const files = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 4, list))) as [string, string, number][]
  let at = 4 + list
  const jobs = files.map(([address, type, size]) => {
    const from = at
    at += size
    return async () => (await caches.open(cacheOf(address))).put(address, new Response(new Uint8Array(bytes, from, size), { headers: { 'content-type': type, 'content-length': String(size) } }))
  })
  // A few at a time: some browsers slow down when thousands of files are written together.
  for (let i = 0; i < jobs.length; i += 40) await Promise.all(jobs.slice(i, i + 40).map((job) => job()))
}

export async function download(wanted: Pack[], progress: (share: number) => void, signal: AbortSignal) {
  const all = wanted.reduce((n, p) => n + p.bytes, 0)
  let done = 0
  for (const pack of wanted) {
    if (!here().includes(pack.file)) {
      const response = await fetch(`${base}/offline/${pack.file}`, { signal })
      if (!response.ok || !response.body) throw new Error(String(response.status))
      let got = 0
      const counted = response.body.pipeThrough(new TransformStream<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>({ transform(chunk, out) { got += chunk.length; progress(Math.min(1, (done + got) / all)); out.enqueue(chunk) } }))
      await unpack(await new Response(counted.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
      signal.throwIfAborted()
      remember([...here().filter((f) => part(f) !== part(pack.file)), pack.file])
    }
    done += pack.bytes
    progress(done / all)
  }
}
export async function erase() {
  localStorage.removeItem(KEY)
  await Promise.all([caches.delete('movepedia-files'), caches.delete('movepedia-pages')])
  // The help page must stay: the worker puts it back.
  await caches.open('movepedia-pages').then((c) => c.addAll(Object.keys(offline).map((l) => `${base}/${l}/offline/`))).catch(() => {})
}
