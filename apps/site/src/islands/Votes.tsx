import type { Language } from '@movepedia/data'
import { useEffect, useState } from 'preact/hooks'
import { errors, type ErrorCode } from '@/i18n/errors'
import { roadmap } from '@/i18n/roadmap'
import { fill } from '@/i18n/ui'
import { api, codeOf } from '@/lib/api'
import { link } from '@/lib/base'
import { signed } from '@/lib/sync'

export interface Idea { id: string; title: string; text?: string; status?: 'idea' | 'planned' | 'doing' | 'done' }
interface Props { language: Language; ideas: Idea[]; wanted: { family: string; items: Idea[] }[]; propose: string }

export default function Votes({ language, ideas, wanted, propose }: Props) {
  const t = roadmap[language]
  const [count, setCount] = useState<Record<string, number> | null>(null)
  const [mine, setMine] = useState<Set<string>>(new Set())
  const [open, setOpen] = useState(false)
  /** The buttons wait for both answers: one that arrives after a vote would undo it on the screen. */
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    const all = api<{ votes: Record<string, number> }>('GET', '/votes').then((x) => setCount(x.votes), () => setError(t.noVotes))
    if (signed()) {
      setOpen(true)
      api<{ ideas: string[] }>('GET', '/votes/mine').then(async (x) => { setMine(new Set(x.ideas)); await all; setReady(true) }, () => setOpen(false))
    }
  }, [])
  const toggle = async (id: string) => {
    const on = !mine.has(id)
    const change = (yes: boolean) => {
      setMine((m) => { const next = new Set(m); if (yes) next.add(id); else next.delete(id); return next })
      setCount((c) => c && { ...c, [id]: Math.max(0, (c[id] ?? 0) + (yes ? 1 : -1)) })
    }
    change(on)
    setError('')
    try {
      await api(on ? 'PUT' : 'DELETE', `/votes/${id}`)
    } catch (e) {
      change(!on)
      setError(errors[language][codeOf(e) as ErrorCode] ?? errors[language].server)
    }
  }
  const votes = ({ id, title }: Idea) => {
    const n = count?.[id] ?? 0
    return (
      <div class="votes">
        {count && <span class="soft">{fill(n === 1 ? t.votes.one : t.votes.other, { n })}</span>}
        {open && <button type="button" class="button quiet" disabled={!ready} aria-pressed={mine.has(id)} aria-label={fill(mine.has(id) ? t.unvote : t.vote, { x: title })} onClick={() => void toggle(id)}>{mine.has(id) ? t.voted : t.voteShort}</button>}
      </div>
    )
  }
  return (
    <div class="service">
      {!open && <p class="plain read">{t.account} <a href={link(language, '/account/')}>{t.open}</a></p>}
      {error && <p class="error" role="alert">{error}</p>}
      <section><h2>{t.ideas}</h2><ul class="ideas">{ideas.map((i) => <li><div><h3>{i.title}</h3><p class="read">{i.text}</p><p class="soft">{t.status[i.status!]}</p></div>{votes(i)}</li>)}</ul></section>
      <section>
        <h2>{t.wanted}</h2>
        <p class="read">{t.wantedText}</p>
        <p class="actions"><a class="button quiet" href={link(language, '/propose/')}>{t.write}</a><a href={link(language, '/feedback/?missing=')}>{propose}</a></p>
        {wanted.map((g) => <details><summary><strong>{g.family}</strong> <span class="soft">{g.items.length}</span></summary><ul class="ideas small">{g.items.map((i) => <li><span>{i.title}</span>{votes(i)}</li>)}</ul></details>)}
      </section>
    </div>
  )
}
