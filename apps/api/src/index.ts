import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { account } from './account'
import { assistant } from './assistant'
import { clean } from './clean'
import { count } from './count'
import { Refusal, type App, type Bindings } from './env'
import { feedback } from './feedback'
import { ownPages, perMinute } from './limits'
import { mcp } from './mcp'
import { sync } from './sync'

export const app = new Hono<App>()

app.use('*', async (c, next) => {
  await next()
  c.header('x-content-type-options', 'nosniff')
  c.header('strict-transport-security', 'max-age=31536000')
  c.header('referrer-policy', 'strict-origin-when-cross-origin')
  if (!c.res.headers.has('cache-control')) c.header('cache-control', 'no-store')
})
app.onError((e, c) => {
  if (e instanceof Refusal) return c.json({ error: e.code }, e.status)
  // Never the message: it could repeat what somebody wrote.
  console.error(JSON.stringify({ event: 'error', path: c.req.path.replace(/\/feedback\/.+/, '/feedback/…'), name: e.name, stack: e.stack?.split('\n').slice(1, 4).join(' ') }))
  return c.json({ error: 'server' }, 500)
})
app.notFound((c) => c.json({ error: 'unknown' }, 404))

app.use('/api/*', perMinute, ownPages)
app.get('/api/health', async (c) => {
  await c.env.DB.prepare('SELECT 1').first()
  return c.json({ ok: true, ai: !!c.env.GROQ_API_KEY || !!c.env.AI })
})
app.route('/api', feedback)
app.route('/api', count)
app.route('/api/account', account)
app.route('/api/sync', sync)
app.route('/api/assistant', assistant)

// Agents come from everywhere, carry no cookie and change nothing.
app.use('/mcp', cors({ origin: '*', allowMethods: ['POST', 'OPTIONS'], allowHeaders: ['content-type', 'accept', 'mcp-protocol-version', 'mcp-session-id'], exposeHeaders: ['mcp-session-id'] }), perMinute)
app.post('/mcp', mcp)
app.all('/mcp', (c) => c.json({ jsonrpc: '2.0', error: { code: -32000, message: 'Use POST. This server keeps no session.' }, id: null }, 405, { allow: 'POST' }))

export default {
  fetch: app.fetch,
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(clean(env))
  },
} satisfies ExportedHandler<Bindings>
