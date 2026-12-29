/** What every page does once it has drawn. */
import './look'
import { base, served } from './base'

const page = location.pathname.slice(base.length)
const known = served && /^\/[a-z]{2,3}\//.test(page)
const wanted = navigator as Navigator & { globalPrivacyControl?: boolean }
/** Somebody who asks not to be tracked is not counted either, although the count says nothing about them. */
const QUIET = 'movepedia:quiet'
let quiet = false
try { quiet = localStorage.getItem(QUIET) === '1' } catch { /* No storage: the setting of the browser still counts. */ }
const silent = quiet || navigator.doNotTrack === '1' || wanted.globalPrivacyControl === true || navigator.webdriver

const send = (path: string, body: object) =>
  void fetch(`${base}/api${path}`, { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).catch(() => {})

// One visit out of twenty: the address of the page and nothing else.
if (known && !silent && Math.random() < 1 / 20) send('/count', { page })

// The choice on the privacy page.
const choice = document.querySelector<HTMLInputElement>('[data-quiet]')
if (choice) {
  choice.checked = quiet
  choice.disabled = false
  choice.addEventListener('change', () => {
    try {
      if (choice.checked) localStorage.setItem(QUIET, '1')
      else localStorage.removeItem(QUIET)
    } catch { choice.checked = quiet }
  })
}

// A page that breaks says so, three times at most.
if (known && !silent) {
  let left = 3
  const report = (what: unknown, where = '') => {
    if (left-- <= 0) return
    const text = what instanceof Error ? `${what.name}: ${what.message}` : String(what)
    send('/fault', { page, message: `${text.slice(0, 300)} ${where}`.trim() })
  }
  addEventListener('error', (e) => { if (e.message) report(e.error ?? e.message, `${e.filename.split('/').pop()}:${e.lineno}`) })
  addEventListener('unhandledrejection', (e) => report(e.reason))
}

// A reported danger shows at once, without a new version of the site. If the server is away, the page stays as it is.
const note = document.querySelector<HTMLElement>('[data-about]')
if (note && served) {
  const KEY = 'movepedia:alerts'
  const show = (pages: string[]) => { note.hidden = !pages.includes(note.dataset.about!) }
  let kept: { at: number; pages: string[] } | null = null
  try { kept = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') } catch { /* Asked again below. */ }
  if (kept && Date.now() - kept.at < 600_000) show(kept.pages)
  else
    void fetch(`${base}/api/alerts`)
      .then((r) => (r.ok && r.headers.get('content-type')?.includes('json') ? r.json() : null))
      .then((d: { alerts: { about: string }[] } | null) => {
        if (!d) return
        const pages = d.alerts.map((a) => a.about)
        show(pages)
        sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), pages }))
      })
      .catch(() => {})
}

// Only where somebody opened an account.
let signed = false
try { signed = localStorage.getItem('movepedia:account') === '1' } catch { /* No storage, no account. */ }
if (served && signed) void import('./sync').then((m) => m.keepInStep())

// Pages already seen open again without a network. The whole site can be kept from /offline/.
if (import.meta.env.PROD && 'serviceWorker' in navigator)
  addEventListener('load', () => {
    const first = !navigator.serviceWorker.controller
    void navigator.serviceWorker.register(`${base}/sw.js`, { scope: `${base}/` }).then(() => navigator.serviceWorker.ready).then(async () => {
      if (!first) return
      // The worker was not there yet when this page came: it is put away now, with what it used.
      const used = performance.getEntriesByType('resource').map((r) => new URL(r.name)).filter((u) => u.origin === location.origin && /^\/(_astro|m)\//.test(u.pathname.slice(base.length)))
      const [files, pages] = await Promise.all([caches.open('movepedia-files'), caches.open('movepedia-pages')])
      await Promise.all([pages.add(location.pathname), ...used.map((u) => files.add(u.href))])
    }).catch(() => {})
  })
