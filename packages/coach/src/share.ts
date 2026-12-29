/** Programmes that travel: inside a link, as a file, or in a calendar. Nothing is stored on a server. */
import { Program } from './program'

const LIMIT = 200_000

/** Deflate data that is not made smaller, in blocks of 65535 bytes: every browser can write it, every browser can read it. */
function plain(data: Uint8Array): Uint8Array {
  const parts: number[] = []
  for (let at = 0; at === 0 || at < data.length; at += 65535) {
    const part = data.subarray(at, at + 65535)
    const n = part.length
    parts.push(at + 65535 >= data.length ? 1 : 0, n & 255, n >> 8, ~n & 255, (~n >> 8) & 255, ...part)
  }
  return Uint8Array.from(parts)
}

async function through(data: BlobPart, stream: GenericTransformStream, limit: number) {
  const reader = (new Blob([data]).stream().pipeThrough(stream) as ReadableStream<Uint8Array>).getReader()
  const parts: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.length
    if (size > limit) {
      await reader.cancel()
      throw new Error('Too large')
    }
    parts.push(value)
  }
  const all = new Uint8Array(size)
  let at = 0
  for (const p of parts) (all.set(p, at), (at += p.length))
  return all
}

/** A programme as a short text for the end of a link. */
export async function pack(program: Program): Promise<string> {
  const json = JSON.stringify(program)
  const bytes = typeof CompressionStream === 'undefined' ? plain(new TextEncoder().encode(json)) : await through(json, new CompressionStream('deflate-raw'), LIMIT)
  let text = ''
  for (const b of bytes) text += String.fromCharCode(b)
  return btoa(text).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

/** Reads it back. Anything that is not a programme gives null: the text comes from a stranger. inflate: for a browser that cannot unpack by itself, Safari before 16.4. */
export async function unpack(text: string, inflate: (data: Uint8Array, limit: number) => Uint8Array): Promise<Program | null> {
  if (text.length > 60_000 || !/^[\w-]+$/.test(text)) return null
  try {
    const bytes = Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0))
    const json = new TextDecoder('utf-8', { fatal: true }).decode(typeof DecompressionStream === 'undefined' ? inflate(bytes, LIMIT) : await through(bytes, new DecompressionStream('deflate-raw'), LIMIT))
    const result = Program.safeParse(JSON.parse(json))
    return result.success ? result.data : null
  } catch {
    return null
  }
}

const safe = (s: string) => s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n')
/** Lines of a calendar file hold 75 bytes at most. */
function fold(line: string) {
  const bytes = new TextEncoder()
  const out: string[] = []
  let part = ''
  let size = 0
  for (const c of line) {
    const n = bytes.encode(c).length
    if (size + n > 74) {
      out.push(part)
      ;[part, size] = [' ', 1]
    }
    part += c
    size += n
  }
  return [...out, part].join('\r\n')
}

export interface Event { title: string; text: string; /** "2026-01-26T18:00", local time. */ at: string; minutes: number; id: string }
/** A calendar file with one weekly event for each session. */
export function calendar(events: Event[], weeks: number, stamp: Date): string {
  const time = (t: number) => new Date(t).toISOString().slice(0, 19).replace(/[-:]/g, '')
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Movepedia//Programme//EN', 'CALSCALE:GREGORIAN']
  for (const e of events) {
    const start = Date.parse(`${e.at}:00Z`)
    lines.push(
      'BEGIN:VEVENT',
      `UID:${e.id}@movepedia`,
      `DTSTAMP:${time(stamp.getTime())}Z`,
      `DTSTART:${time(start)}`,
      `DTEND:${time(start + e.minutes * 60000)}`,
      `RRULE:FREQ=WEEKLY;COUNT=${weeks}`,
      `SUMMARY:${safe(e.title)}`,
      `DESCRIPTION:${safe(e.text)}`,
      'END:VEVENT',
    )
  }
  return [...lines, 'END:VCALENDAR', ''].map(fold).join('\r\n')
}
