import { defineConfig } from 'vite'
import path from 'node:path'
import fs from 'node:fs'
const root = path.resolve(import.meta.dirname, '../../..')
export default defineConfig({ root: import.meta.dirname, server: { host: '127.0.0.1', port: 5391, strictPort: true, hmr: false, fs: { allow: [root] } }, plugins: [{ name: 'data', configureServer(s) { s.middlewares.use('/data', (req, res) => { const f = path.join(root, 'data', decodeURIComponent((req.url ?? '').split('?')[0])); if (!f.startsWith(path.join(root, 'data')) || !fs.existsSync(f)) { res.statusCode = 404; return res.end() } res.end(fs.readFileSync(f)) }) } }] })
