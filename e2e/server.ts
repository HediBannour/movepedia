/** Serves the built files, and can be switched off: the only honest way to be without a network in every browser. */
import fs from 'node:fs'
import http from 'node:http'
import type { AddressInfo } from 'node:net'
import path from 'node:path'

const TYPES: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' }
export async function serve() {
  const dist = path.resolve('apps/site/dist')
  const server = http.createServer((request, response) => {
    const { pathname } = new URL(request.url!, 'http://x')
    const file = path.join(dist, path.normalize(decodeURIComponent(pathname)), pathname.endsWith('/') ? 'index.html' : '')
    if (!file.startsWith(dist) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return void response.writeHead(404).end()
    response.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'content-length': fs.statSync(file).size })
    fs.createReadStream(file).pipe(response)
  })
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
  const { port } = server.address() as AddressInfo
  const off = () => new Promise<void>((done) => { server.close(() => done()); server.closeAllConnections() })
  return { url: `http://localhost:${port}`, off, on: () => new Promise<void>((done) => server.listen(port, '127.0.0.1', done)) }
}
