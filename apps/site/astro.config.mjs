import fs from 'node:fs'
import path from 'node:path'
import preact from '@astrojs/preact'
import { defineConfig } from 'astro/config'

// What translators said, one part for each table of words, so that a page only carries its own: see both() in src/i18n/ui.ts and tools/translate.ts.
const tables = path.resolve(import.meta.dirname, 'src/i18n')
const added = path.resolve(import.meta.dirname, '../../build/translations/site.json')
const said = fs.existsSync(added) ? JSON.parse(fs.readFileSync(added, 'utf8')).words : {}
const names = fs.readdirSync(tables).flatMap((f) => [...fs.readFileSync(path.join(tables, f), 'utf8').matchAll(/process\.env\.WORDS_(\w+)/g)].map(([, name]) => name))
const words = Object.fromEntries(names.map((name) => [`process.env.WORDS_${name}`, name in said ? JSON.stringify(JSON.stringify(said[name])) : 'undefined']))

export default defineConfig({
  site: process.env.SITE_URL ?? 'https://movepedia.sillageresearch.com',
  base: process.env.BASE_PATH ?? '/',
  output: 'static',
  trailingSlash: 'always',
  integrations: [preact()],
  build: { format: 'directory', inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
  markdown: { syntaxHighlight: false },
  vite: {
    define: words,
    resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
    build: { target: ['safari15.4', 'ios15.4'] },      // an iPhone 6s or 7 stays on iOS 15. Astro adds its own year of JavaScript to this list, and refuses a second one
  },
})
