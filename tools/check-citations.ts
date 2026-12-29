/** Reads every cited abstract on PubMed and checks that the quoted words are really there. Needs a connection: npx tsx tools/check-citations.ts */
import path from 'node:path'
import { load } from '../packages/data/src/files'

const library = load(path.resolve(import.meta.dirname, '..'))
const cites = [
  ...library.guides.flatMap((g) => g.parts.flatMap((p) => p.text.flatMap((t) => (t.by ?? []).map((c) => ({ at: g.slug, ...c }))))),
  ...library.tests.flatMap((t) => [...t.protocol, ...(t.change?.by ?? [])].map((c) => ({ at: t.id, ...c }))),
  ...library.exercises.flatMap((e) => e.evidence.map((x) => ({ at: e.slug, ref: x.doi, passage: x.passage, title: x.title, year: x.year, read: x.read }))),
]
const doiOf = (ref: string) => library.references.find((r) => r.id === ref)?.doi ?? (ref.startsWith('10.') ? ref : undefined)
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
const api = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/'
const get = async (url: string): Promise<string> => {
  for (let turn = 0; ; turn++) {
    const r = await fetch(api + url, { signal: AbortSignal.timeout(20_000) }).catch(() => null)
    if (r?.ok) return r.text()
    if (turn === 4) throw new Error(`PubMed does not answer: ${r?.status}`)
    await wait(1500 * (turn + 1))
  }
}
const plain = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&#x([0-9a-f]+);/gi, (_, h: string) => String.fromCodePoint(parseInt(h, 16))).replace(/\s+/g, ' ').toLowerCase()

const dois = [...new Set(cites.map((c) => doiOf(c.ref)).filter((d) => d !== undefined))]
const text = new Map<string, string>()
const titles = new Map<string, string>()
const same = (s: string) => plain(s).replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
const found = JSON.parse(await get(`esearch.fcgi?db=pubmed&retmode=json&retmax=500&term=${encodeURIComponent(dois.map((d) => `"${d}"[doi]`).join(' OR '))}`)) as { esearchresult: { idlist: string[] } }
await wait(500)
const xml = await get(`efetch.fcgi?db=pubmed&retmode=xml&id=${found.esearchresult.idlist.join(',')}`)
for (const article of xml.split('<PubmedArticle>').slice(1)) {
  const doi = /<ELocationID EIdType="doi"[^>]*>([^<]+)</.exec(article)?.[1] ?? /<ArticleId IdType="doi">([^<]+)</.exec(article)?.[1]
  if (doi) titles.set(doi.toLowerCase(), same((/<ArticleTitle[^>]*>([\s\S]*?)<\/ArticleTitle>/.exec(article)?.[1] ?? '').replace(/<[^>]+>/g, '')))
  if (doi) text.set(doi.toLowerCase(), plain([...article.matchAll(/<AbstractText[^>]*>([\s\S]*?)<\/AbstractText>/g)].map((m) => m[1].replace(/<[^>]+>/g, '')).join(' ')))
}
let bad = 0
const byHand: string[] = []
for (const c of cites) {
  const doi = doiOf(c.ref)
  if ('title' in c && typeof c.title === 'string' && same(c.title) !== titles.get(doi?.toLowerCase() ?? '')) { bad++; console.error(`${c.at}, ${c.ref}: PubMed gives another title: ${titles.get(doi?.toLowerCase() ?? '')}`) }
  if (!doi || ('read' in c ? c.read : library.references.find((r) => r.id === c.ref)?.read) === 'full') { byHand.push(`${c.at} (${c.ref})`); continue }
  const abstract = text.get(doi.toLowerCase())
  const missing = abstract === undefined ? ['no abstract on PubMed'] : c.passage.split('[...]').map((s) => plain(s).trim()).filter((s) => !abstract.includes(s))
  if (missing.length) { bad++; console.error(`${c.at}, ${c.ref}: ${missing.join(' | ')}`) }
}
console.log(`${cites.length} quotations, ${bad} not found, ${byHand.length} to check by hand: ${byHand.join(', ')}`)
process.exit(bad ? 1 : 0)
