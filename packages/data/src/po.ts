/** Reads and writes .po files, the format of gettext that translators already have programs for: Poedit, Weblate, Lokalize, OmegaT. */

export interface Message {
  /** The place of the words: "exercises/push-up/steps/1". It stays the same when the words change. */
  at: string
  en: string
  /** Empty as long as nobody has translated it. */
  text: string
  /** False for the draft of a machine, and for a text whose English has changed: the word "fuzzy" of these files. */
  read: boolean
  /** Shown to the translator, for example the French text. */
  note?: string
  /** What translators write to each other. */
  remark?: string
  /** The English words that were translated, when they are no longer the same. */
  before?: string
}

const quote = (s: string) => `"${s.replaceAll('\\', '\\\\').replaceAll('"', '\\"').replaceAll('\t', '\\t').replaceAll('\n', '\\n')}"`
/** One line, or an empty one followed by one line for each line of the text. */
const field = (name: string, s: string, prefix = '') => {
  const lines = s.split(/(?<=\n)/)
  return `${prefix}${name} ${lines.length > 1 ? ['""', ...lines.map(quote)].join(`\n${prefix}`) : quote(s)}`
}

/** The first lines of a new file. Those of a file that exists are kept as they are: translators sign there. */
export const headPo = (language: string, about: string) =>
  [`# ${about}`, 'msgid ""', 'msgstr ""', ...[`Language: ${language}`, 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: 8bit', 'X-Source-Language: en'].map((l) => quote(`${l}\n`))].join('\n')

export function printPo(messages: Message[], head: string) {
  const one = (m: Message) => [
    ...(m.remark ? m.remark.split('\n').map((l) => `# ${l}`) : []),
    ...(m.note ? m.note.split('\n').map((l) => `#. ${l}`) : []),
    ...(m.text && !m.read ? ['#, fuzzy'] : []),
    ...(m.text && m.before !== undefined ? [field('msgid', m.before, '#| ')] : []),
    field('msgctxt', m.at),
    field('msgid', m.en),
    field('msgstr', m.text),
  ].join('\n')
  return `${[head, ...messages.map(one)].join('\n\n')}\n`
}

const ESCAPES: Record<string, string> = { n: '\n', t: '\t', r: '\r', '"': '"', '\\': '\\' }
export function parsePo(file: string): { head: string; messages: Message[] } {
  const messages: Message[] = []
  let head = ''
  for (const block of file.replace(/^\ufeff/, '').replaceAll('\r\n', '\n').split(/\n[ \t]*\n/)) {
    const found: Record<string, string> = {}
    const [notes, remarks]: [string[], string[]] = [[], []]
    let flags = ''
    let field = ''
    for (const line of block.split('\n')) {
      if (line.startsWith('#~') || !line.trim()) continue
      if (line.startsWith('#.')) { notes.push(line.slice(2).trim()); continue }
      if (line.startsWith('#,')) { flags += line; continue }
      const before = line.startsWith('#|')
      if (line.startsWith('#') && !before) { if (!line.startsWith('#:')) remarks.push(line.slice(1).trim()); continue }
      const [, name, words] = /^(?:(msgctxt|msgid|msgstr|msgid_plural|msgstr\[\d+\])\s+)?"((?:[^"\\]|\\.)*)"\s*$/.exec(before ? line.slice(2).trim() : line.trim()) ?? []
      if (words === undefined || name?.includes('plural') || name?.includes('[')) throw new Error(`This line of the file cannot be read: ${line}`)
      if (name) { field = before ? `before ${name}` : name; if (field in found) throw new Error(`Two messages without an empty line between them: ${line}`); found[field] = '' }
      if (!field) throw new Error(`This line of the file cannot be read: ${line}`)
      found[field] += words.replace(/\\(.)/g, (_, c: string) => ESCAPES[c] ?? c)
    }
    // The first message of a file has no words: it says the language, the way letters are written and who translates.
    if (!found.msgid) { if (found.msgid === '' && !found.msgctxt) head = block.trim(); continue }
    if (found.msgctxt === undefined || found.msgstr === undefined) throw new Error(`A message without its place or without its translation: "${found.msgid}"`)
    messages.push({
      at: found.msgctxt, en: found.msgid, text: found.msgstr,
      read: !!found.msgstr && !/\bfuzzy\b/.test(flags),
      ...(notes.length && { note: notes.join('\n') }),
      ...(remarks.length && { remark: remarks.join('\n') }),
      ...(found['before msgid'] !== undefined && { before: found['before msgid'] }),
    })
  }
  return { head, messages }
}
