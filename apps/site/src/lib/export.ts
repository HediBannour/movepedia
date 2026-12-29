import type { Player } from '@movepedia/player'
import { save, zip, type ExportKind, type ExportOptions } from '@movepedia/player/export'
import { base } from './client'
import { CREDIT } from './credit'
import { download } from './download'

export type SaveKind = ExportKind | 'zip'
type Choices = Pick<ExportOptions, 'signed' | 'background' | 'ink' | 'size' | 'shape'>

/** Makes the file, hands it over, and says its name and its size in bytes. */
export async function exportMovement(player: Player, kind: SaveKind, slug: string, choices: Choices, progress: (part: number) => void) {
  const name = `movepedia-${slug}${player.comparing && player.form !== 'good' ? `-${player.form}` : ''}`
  const file = kind === 'zip' ? await everything(player, slug, choices, progress) : await save(player, { ...choices, kind, credit: CREDIT, progress })
  const full = `${name}.${kind === 'apng' ? 'png' : kind}`
  download(file, full)
  return { name: full, bytes: file.size }
}

/** What an application needs: films in two sizes, a transparent film and picture, the texts and the credit. */
async function everything(player: Player, slug: string, { background, ink, shape }: Choices, progress: (part: number) => void) {
  const jobs: [string, Omit<ExportOptions, 'credit'>][] = [
    [`${slug}-1080.mp4`, { kind: 'mp4', size: 1080, background: background ?? '#ffffff' }],
    [`${slug}-480.mp4`, { kind: 'mp4', size: 480, background: background ?? '#ffffff' }],
    [`${slug}-transparent-1080.webm`, { kind: 'webm', size: 1080, background: null }],
    [`${slug}-transparent.apng`, { kind: 'apng', size: 480, background: null }],
    [`${slug}.png`, { kind: 'png', size: 1080, background: null }],
  ]
  const files: { name: string; data: Uint8Array }[] = []
  for (const [i, [name, options]] of jobs.entries()) {
    const blob = await save(player, { ...options, ink, shape, signed: false, credit: CREDIT, progress: (p) => progress((i + p) / (jobs.length + 1)) })
    files.push({ name: `${slug}/${name}`, data: new Uint8Array(await blob.arrayBuffer()) })
  }
  const texts = await fetch(`${base}/data/v1/exercises/${slug}.json`)
  if (!texts.ok) throw new Error(`${slug}.json: ${texts.status}`)
  files.push({ name: `${slug}/${slug}.json`, data: new Uint8Array(await texts.arrayBuffer()) })
  files.push({ name: `${slug}/CREDIT.txt`, data: new TextEncoder().encode(`${CREDIT}\nhttps://creativecommons.org/licenses/by/4.0/\nhttps://movepedia.sillageresearch.com/en/licences/\n`) })
  return new Blob([zip(files, new Date()) as BlobPart], { type: 'application/zip' })
}
