/** Looks at the site from outside, after it was published: pnpm online [https://address]. Sends nothing but a question to the MCP server. */
const site = (process.argv[2] ?? 'https://movepedia.sillageresearch.com').replace(/\/$/, '')
const wrong: string[] = []
const need = (ok: boolean, what: string) => { console.log(`${ok ? 'ok   ' : 'WRONG'} ${what}`); if (!ok) wrong.push(what) }
const get = (path: string, init?: RequestInit) => fetch(site + path, { redirect: 'manual', signal: AbortSignal.timeout(20_000), ...init })

const home = await get('/fr/')
const html = await home.text()
need(home.status === 200 && html.includes('Movepedia'), 'the home page opens')
need(home.headers.get('x-content-type-options') === 'nosniff' && !!home.headers.get('strict-transport-security') && home.headers.get('content-security-policy')?.includes("frame-ancestors 'none'") === true, 'the pages carry their security headers')
need(!home.headers.get('set-cookie'), 'the pages set no cookie')
const embed = await get('/embed/?name=push-up')
need(embed.status === 200 && !embed.headers.get('x-frame-options'), 'another site may frame /embed/')
const lost = await get('/fr/nope/')
need(lost.status === 404 && (await lost.text()).includes('lang="fr"') && !!lost.headers.get('content-security-policy'), 'an unknown page answers 404 in the right language')
const gone = await get('/_astro/nope.js')
need(gone.status === 404 && gone.headers.get('cache-control') === 'no-store', 'no browser keeps the answer that a file is missing')

const push = await get('/data/v1/exercises/push-up.json')
need(push.status === 200 && push.headers.get('access-control-allow-origin') === '*', 'any site may read the data')
const { base } = (await (await get('/data/v1/media.json')).json()) as { base: string }
const motion = await get(`${base}/motions/m/push-up.mvm`)
need(motion.status === 200 && motion.headers.get('cache-control')?.includes('immutable') === true, 'the movements are there and stay in the cache')

const health = (await (await get('/api/health')).json()) as { ok: boolean; ai: boolean }
need(health.ok, `the database answers${health.ai ? '' : ' (no AI: the assistant answers with rules)'}`)
need((await get('/api/alerts')).status === 200, 'the danger reports can be read')
need((await get('/api/count', { method: 'POST', headers: { origin: 'https://example.org', 'content-type': 'application/json' }, body: '{}' })).status === 403, 'another site cannot send anything')
const ask = (body: object) => get('/mcp', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, ...body }) })
const tools = await (await ask({ method: 'tools/list', params: {} })).text()
need(tools.includes('inputSchema'), 'agents can list the MCP tools')

console.log(wrong.length ? `${wrong.length} thing(s) wrong at ${site}` : `Everything answers at ${site}`)
process.exit(wrong.length ? 1 : 0)
export {}
