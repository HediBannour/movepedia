/**
 * Movepedia on this computer, as it will be online, with a database of its own. Nothing leaves the computer.
 *   pnpm demo                opens the site
 *   pnpm demo --phone        also opens it to the other devices of this network, with a code to scan and a test for phones
 *   pnpm demo --no-open      does not open a browser
 */
import { execFileSync, spawn } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { qr } from './qr.mjs'

const root = path.resolve(import.meta.dirname, '../..')
const phone = process.argv.includes('--phone')
const api = path.join(root, 'apps/api')
const keep = path.join(root, 'build/demo')
fs.mkdirSync(keep, { recursive: true })
const say = (text = '') => console.log(text)

if (!fs.existsSync(path.join(root, 'apps/site/dist/offline/index.json'))) {
  say('The site has not been built yet: this takes a few minutes, once.')
  execFileSync('pnpm', ['build'], { cwd: root, stdio: 'inherit' })
}

const free = (port) => new Promise((done) => { const s = net.createServer().once('error', () => done(false)).once('listening', () => s.close(() => done(true))).listen(port, '0.0.0.0') })
const next = async (port) => { while (!(await free(port))) port++; return port }
/** The address of this computer for the devices of the house: not the ones of virtual machines or private networks. */
const lan = () => Object.entries(os.networkInterfaces()).filter(([name]) => /^(wl|en|eth)/.test(name)).flatMap(([, list]) => list).find((a) => a.family === 'IPv4' && !a.internal)?.address
const name = phone ? lan() : 'localhost'
if (!name) {
  say('This computer is not on a network that a phone could join.')
  process.exit(1)
}
const [sitePort, guidePort] = [await next(4400), await next(4500)]
const [site, guide] = [`http://${name}:${sitePort}`, `http://${name}:${guidePort}`]
const listen = phone ? '0.0.0.0' : '127.0.0.1'

// The real server of the site, on this computer only: --local cuts it from every service on the network.
const env = { ...process.env, WRANGLER_HIDE_BANNER: 'true', WRANGLER_SEND_METRICS: 'false', CI: 'true' }
const wrangler = path.join(api, 'node_modules/.bin/wrangler')
execFileSync(wrangler, ['d1', 'migrations', 'apply', 'movepedia', '--local', '--persist-to', path.join(keep, 'state')], { cwd: api, env, stdio: ['ignore', 'ignore', 'inherit'] })
const log = fs.openSync(path.join(keep, 'site.log'), 'w')
const server = spawn(wrangler, ['dev', '--local', '--ip', listen, '--port', String(sitePort), '--persist-to', path.join(keep, 'state'), '--infer-origin-from-routes=false', '--var', `ORIGIN:${site}`], { cwd: api, env, stdio: ['ignore', log, log] })
server.once('exit', (code) => { if (!closing) { say(`The site stopped (${code}). See build/demo/site.log`); process.exit(1) } })
let closing = false
const close = () => { closing = true; server.kill('SIGTERM'); process.exit(0) }
process.once('SIGINT', close).once('SIGTERM', close)

// A second, very small server: the notes of the maintainer when there are some, and the test for phones.
const results = path.join(keep, 'phones.jsonl')
const notes = path.join(root, 'A-LIRE.html')
const code = phone ? `<a href="${guide}/phone" style="display:block;width:16rem;max-width:100%">${qr(`${guide}/phone`)}</a>` : ''
const pages = {
  '/': () => (fs.existsSync(notes) ? fs.readFileSync(notes, 'utf8').replaceAll('http://localhost:4400', site).replaceAll('<!--phone-->', code) : phone ? `<!doctype html><html lang="en"><meta charset="utf-8"><title>Movepedia</title><body style="font:1.1rem/1.5 system-ui;max-width:40rem;margin:2rem auto;padding:0 1rem"><h1>Movepedia</h1><p><a href="${site}">${site}</a></p><p>Scan this code with a phone of the same Wi-Fi:</p>${code}<p>${guide}/phone</p>` : null),
  '/phone': () => fs.readFileSync(path.join(import.meta.dirname, 'phone.html'), 'utf8').replaceAll('__SITE__', site),
}
const helper = http.createServer((request, response) => {
  const { pathname } = new URL(request.url, guide)
  const send = (status, type, body, more = {}) => response.writeHead(status, { 'content-type': type, 'cache-control': 'no-store', ...more }).end(body)
  if (request.method === 'POST' && pathname === '/phone') {
    let body = ''
    request.on('data', (part) => { body += part; if (body.length > 20_000) request.destroy() })
    request.on('end', () => {
      try { fs.appendFileSync(results, JSON.stringify({ at: new Date().toISOString(), ...JSON.parse(body) }) + '\n') } catch { return send(400, 'text/plain', '') }
      say('A phone has sent its results: build/demo/phones.jsonl')
      send(204, 'text/plain', '')
    })
    return
  }
  const page = request.method === 'GET' ? pages[pathname]?.() : null
  if (page) return send(200, 'text/html; charset=utf-8', page)
  if (pathname === '/') return send(302, 'text/plain', '', { location: site })
  send(404, 'text/plain', '')
}).listen(guidePort, listen)

const ready = async () => { for (let i = 0; i < 240; i++) { if (await fetch(`http://127.0.0.1:${sitePort}/en/`, { method: 'HEAD' }).then((r) => r.ok, () => false)) return true; await new Promise((r) => setTimeout(r, 250)) } return false }
if (!(await ready())) {
  say('The site did not start. See build/demo/site.log')
  helper.close()
  close()
}
say(`\nMovepedia is ready:  ${site}`)
if (phone) {
  say(`On a phone of the same Wi-Fi:  ${guide}/phone   (the code to scan is on the page that opens)`)
  say('Without https, a phone refuses the copy for offline use and the accounts with a passkey. The rest works.')
}
say('Ctrl+C stops it.\n')
if (!process.argv.includes('--no-open')) {
  const [open, ...first] = process.platform === 'darwin' ? ['open'] : process.platform === 'win32' ? ['cmd', '/c', 'start'] : ['xdg-open']
  spawn(open, [...first, phone || fs.existsSync(notes) ? guide : site], { stdio: 'ignore', detached: true }).on('error', () => {}).unref()
}
