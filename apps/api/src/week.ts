/** The weekly summary of the feedback. Counting is done here, by rules; choosing what to publish stays the work of a person. */
export interface Report { id: string; kind: string; about: string; text: string; language: string; status: string; created: number; changed: number }
export interface Week { reports: Report[]; faults: { message: string; page: string; count: number }[]; votes: { idea: string; n: number }[]; visits: number }

const DAY = 86_400_000
const KINDS = ['danger', 'error', 'page', 'missing', 'idea', 'other']
const TITLE: Record<string, string> = { danger: 'Danger', error: 'Mistake', page: 'Proposed page', missing: 'Missing exercise', idea: 'Idea', other: 'Other' }

/** Removes what could say who wrote: addresses, telephone numbers, links, account names and long numbers. */
export const anonymous = (text: string) =>
  text
    .replace(/\S+@\S+\.\S+/g, '[address]')
    .replace(/(https?:\/\/|www\.)\S+/gi, '[link]')
    .replace(/(^|\s)@[\w.]{2,}/g, '$1[name]')
    .replace(/\+?\d(?:[\s().-]*\d){5,}/g, '[number]')

const words = (text: string) => new Set(text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3))
/** Two messages of the same kind on the same page, or with half of their words in common, are one subject. */
const alike = (a: Report, b: Report) => {
  if (a.kind !== b.kind) return false
  if (a.about && a.about === b.about) return true
  const [x, y] = [words(a.text), words(b.text)]
  const both = [...x].filter((w) => y.has(w)).length
  return both >= 2 && both / Math.min(x.size, y.size) >= 0.5
}

/** A proposed exercise is kept as JSON: its name says what it is. */
export function readable<T extends { kind: string; text: string }>(r: T): T {
  if (r.kind !== 'page') return r
  try {
    const { name } = JSON.parse(r.text) as { name?: unknown }
    return { ...r, text: typeof name === 'string' ? name : 'unreadable' }
  } catch {
    return { ...r, text: 'unreadable' }
  }
}

/** Reports put together by subject: dangers first, then what most people say. */
export function subjects(reports: Report[]): Report[][] {
  const groups: Report[][] = []
  for (const r of [...reports].sort((a, b) => a.created - b.created)) {
    const group = groups.find((g) => g.some((o) => alike(o, r)))
    if (group) group.push(r)
    else groups.push([r])
  }
  return groups.sort((a, b) => KINDS.indexOf(a[0].kind) - KINDS.indexOf(b[0].kind) || b.length - a.length)
}

/** `work` is for the people who decide and holds the messages; `draft` holds totals only and can be published once somebody has read it. */
export function summarise({ reports: all, faults, votes, visits }: Week, now: number) {
  const reports = all.map(readable)
  const recent = reports.filter((r) => r.created >= now - 7 * DAY)
  const waiting = reports.filter((r) => r.status === 'new' || r.status === 'open')
  const late = waiting.filter((r) => r.kind === 'danger' && r.created < now - 7 * DAY)
  const day = new Date(now).toISOString().slice(0, 10)
  const totals = KINDS.map((k) => [k, recent.filter((r) => r.kind === k).length] as const).filter(([, n]) => n)
  const answered = reports.filter((r) => (r.status === 'done' || r.status === 'refused') && r.changed >= now - 7 * DAY)
  const work = [
    `# Week to ${day}`,
    late.length ? `**${late.length} danger report(s) older than 7 days. Examine them first: ${late.map((r) => `${r.about || 'no page'} (${r.id})`).join(', ')}.**` : 'No danger report is older than 7 days.',
    `${recent.length} new, ${waiting.length} waiting, ${answered.length} answered, about ${visits} pages seen.`,
    ...subjects(waiting).map((g) => `## ${TITLE[g[0].kind]}: ${g[0].about || 'the whole site'} (${g.length})\n\n${g.map((r) => `- ${r.id}, ${new Date(r.created).toISOString().slice(0, 10)}, ${r.language}: ${anonymous(r.text).replace(/\s+/g, ' ')}`).join('\n')}`),
    faults.length ? `## Errors met by the pages\n\n${faults.slice(0, 20).map((f) => `- ${f.count} × ${f.page}: ${f.message}`).join('\n')}` : 'No error met by the pages.',
    votes.length ? `## Votes\n\n${votes.map((v) => `- ${v.n} × ${v.idea}`).join('\n')}` : 'No vote yet.',
  ].join('\n\n') + '\n'
  const draft = [
    `Week to ${day}.`,
    totals.length ? `Received: ${totals.map(([k, n]) => `${n} × ${TITLE[k].toLowerCase()}`).join(', ')}.` : 'Nothing received.',
    `Answered: ${answered.length} (${answered.filter((r) => r.status === 'done').length} led to a change).`,
    `Still waiting: ${waiting.length}.`,
  ].join('\n') + '\n'
  return { work, draft, late: late.length }
}
