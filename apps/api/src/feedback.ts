/** Reports, ideas and votes. Nobody has to say who they are. */
import { Hono } from 'hono'
import { clear, Proposal, unknownWords } from '@movepedia/data/proposal'
import { z } from 'zod'
import { file } from './catalogue'
import { Refusal, type App, type Ctx } from './env'
import { signedIn } from './account'
import { readJson, spend } from './limits'
import { changed, minute } from './minute'
import { code } from './random'
import ideas from '../../../build/public/data/v1/roadmap.json'

const KINDS = ['danger', 'error', 'idea', 'missing', 'other'] as const
const Sent = z.strictObject({
  kind: z.enum(KINDS),
  /** The exercise or the page it is about. */
  about: z.string().regex(/^[a-z0-9/-]{0,120}$/).default(''),
  text: z.string().transform((x) => clear(x).trim()).pipe(z.string().min(3).max(2000)),
  language: z.string().regex(/^[a-z]{2,3}$/),
  /** People never see this field. Programs that fill in everything do. */
  website: z.string().max(200).default(''),
})
/** Ideas and missing movements are written in the public data: only those can get a vote. */
const VOTED = new Set<string>([...ideas.ideas.map((i) => i.id), ...ideas.wanted.map((w) => w.id)])

/** An invented page would fill the list of dangers and hide the true ones. An exercise is named by its slug, any other page by its path. */
const exists = async (c: Ctx, about: string) => !!about && (await c.env.ASSETS.fetch(new URL(`/en/${about.includes('/') ? about : `exercises/${about}`}/`, c.env.ORIGIN), { method: 'HEAD' })).ok
/** Dangers that the list looks at, the newest first: a flood of reports must not cost more than this each minute. */
const SHOWN = 500

export const feedback = new Hono<App>()
  .post('/feedback', async (c) => {
    const sent = Sent.safeParse(await readJson(c, 12_000))
    if (!sent.success) throw new Refusal(400, 'incomplete')
    const id = code(12)
    // A trap that closed answers like a success, so that nothing is learnt from it.
    if (sent.data.website) return c.json({ id })
    const { kind, about, text, language } = sent.data
    await spend(c, kind === 'danger' ? 'danger' : 'feedback')
    const known = await exists(c, about)
    const now = Date.now()
    await c.env.DB.prepare('INSERT INTO feedback (id, kind, about, text, language, created, changed) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(id, kind, known ? about : '', about && !known ? `${about}: ${text}` : text, language, now, now).run()
    if (kind === 'danger') changed('alerts')
    return c.json({ id }, 201)
  })
  /** An exercise written in the form of the site. It waits for a person, and its code gives the decision like any other message. */
  .post('/proposals', async (c) => {
    const sent = z.object({ website: z.string().max(200).default('') }).loose().safeParse(await readJson(c, 24_000))
    if (!sent.success) throw new Refusal(400, 'incomplete')
    const { website, ...rest } = sent.data
    const page = Proposal.safeParse(rest)
    if (!page.success) throw new Refusal(400, 'incomplete')
    const id = code(12)
    if (website) return c.json({ id })
    const known = await file<Parameters<typeof unknownWords>[1]>(c, 'names.en.json', true)
    if (!known) throw new Error('The vocabulary is missing')
    if (unknownWords(page.data, known).length) throw new Refusal(400, 'incomplete')
    await spend(c, 'feedback')
    const now = Date.now()
    await c.env.DB.prepare("INSERT INTO feedback (id, kind, text, language, created, changed) VALUES (?, 'page', ?, ?, ?, ?)").bind(id, JSON.stringify(page.data), page.data.language, now, now).run()
    return c.json({ id }, 201)
  })
  .get('/feedback/:id', async (c) => {
    const row = await c.env.DB.prepare('SELECT kind, about, status, reply, created, changed FROM feedback WHERE id = ?').bind(c.req.param('id').slice(0, 40)).first()
    if (!row) throw new Refusal(404, 'unknown')
    return c.json(row)
  })
  /** Pages with a danger that somebody still has to examine. */
  .get('/alerts', async (c) => {
    const alerts = await minute('alerts', async () => (await c.env.DB.prepare("SELECT about, count(*) AS reports, min(created) AS since FROM (SELECT about, created FROM feedback WHERE kind = 'danger' AND status IN ('new', 'open') AND about <> '' ORDER BY created DESC LIMIT ?) GROUP BY about").bind(SHOWN).all<{ about: string; reports: number; since: number }>()).results)
    c.header('cache-control', 'public, max-age=60')
    return c.json({ alerts })
  })
  .get('/votes', async (c) => {
    const votes = await minute('votes', async () => (await c.env.DB.prepare('SELECT idea, n FROM tally WHERE n > 0').all<{ idea: string; n: number }>()).results)
    c.header('cache-control', 'public, max-age=60')
    return c.json({ votes: Object.fromEntries(votes.map((r) => [r.idea, r.n])) })
  })
  .get('/votes/mine', signedIn, async (c) => {
    const { results } = await c.env.DB.prepare('SELECT idea FROM vote WHERE account = ?').bind(c.get('account')).all<{ idea: string }>()
    return c.json({ ideas: results.map((r) => r.idea) })
  })
  .put('/votes/:idea', signedIn, async (c) => {
    const [idea, account] = [c.req.param('idea'), c.get('account')]
    if (!VOTED.has(idea)) throw new Refusal(404, 'unknown')
    await spend(c, 'vote')
    // One step: the total moves only when the vote is new.
    await c.env.DB.batch([
      c.env.DB.prepare('INSERT INTO tally (idea, n) SELECT ?1, 1 WHERE NOT EXISTS (SELECT 1 FROM vote WHERE idea = ?1 AND account = ?2) ON CONFLICT (idea) DO UPDATE SET n = n + 1').bind(idea, account),
      c.env.DB.prepare('INSERT INTO vote (idea, account) VALUES (?, ?) ON CONFLICT DO NOTHING').bind(idea, account),
    ])
    changed('votes')
    return c.body(null, 204)
  })
  .delete('/votes/:idea', signedIn, async (c) => {
    const [idea, account] = [c.req.param('idea').slice(0, 120), c.get('account')]
    await spend(c, 'vote')
    await c.env.DB.batch([
      c.env.DB.prepare('UPDATE tally SET n = n - 1 WHERE idea = ?1 AND EXISTS (SELECT 1 FROM vote WHERE idea = ?1 AND account = ?2)').bind(idea, account),
      c.env.DB.prepare('DELETE FROM vote WHERE idea = ? AND account = ?').bind(idea, account),
    ])
    changed('votes')
    return c.body(null, 204)
  })
