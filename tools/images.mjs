/** Draws the icons, the picture of the first page for social networks and the name of the site. Run by hand when the brand changes: node tools/images.mjs */
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'

const root = path.resolve(import.meta.dirname, '..')
const out = path.join(root, 'apps/site/public')
const font = fs.readFileSync(path.join(root, 'apps/site/node_modules/@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2')).toString('base64')
const icon = fs.readFileSync(path.join(out, 'icon.svg'), 'utf8')
const strip = fs.readFileSync(path.join(root, 'data/pictures/strip/burpee.webp')).toString('base64')
const css = `@font-face{font-family:A;src:url(data:font/woff2;base64,${font});font-weight:200 800}*{margin:0;box-sizing:border-box}body{font:780 40px/1 A;color:#12352f;letter-spacing:-.02em}`
const mark = '<svg viewBox="0 0 44 32" width="110" height="80" fill="none" stroke="#12352f" stroke-width="3" stroke-linecap="round"><path stroke-width="2" stroke-dasharray=".1 4.5" d="M9 26A17 17 0 0 1 34 12"/><path opacity=".35" d="M22 28L9 26"/><path d="M22 28L34 11"/><circle cx="34" cy="11" r="4" fill="#12352f" stroke="none"/><path stroke="#ffcb2e" stroke-width="4" stroke-linecap="butt" d="M1 29.500h42"/></svg>'

const browser = await chromium.launch()
const shoot = async (file, width, height, html, clear = false) => {
  const page = await browser.newPage({ viewport: { width, height } })
  await page.setContent(`<style>${css}</style>${html}`)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: file, omitBackground: clear })
  await page.close()
}
const square = (size, scale) => `<div style="width:${size}px;height:${size}px;background:#d6e7e1;display:grid;place-items:center"><div style="width:${size * scale}px;height:${size * scale}px">${icon.replace('<svg ', '<svg width="100%" height="100%" ')}</div></div>`
await shoot(path.join(out, 'icon-180.png'), 180, 180, square(180, 1))
await shoot(path.join(out, 'icon-192.png'), 192, 192, square(192, 1))
await shoot(path.join(out, 'icon-512.png'), 512, 512, square(512, 1))
await shoot(path.join(out, 'icon-mask-512.png'), 512, 512, square(512, 0.78))
await shoot(path.join(root, 'tools/art/mark.png'), 330, 80, `<div style="display:flex;gap:14px;align-items:center;height:80px">${mark}<span>Movepedia</span></div>`, true)
await shoot(path.join(out, 'share.png'), 1200, 630, `<div style="width:1200px;height:630px;background:#d6e7e1;position:relative;overflow:hidden">
  <img src="data:image/webp;base64,${strip}" style="position:absolute;left:0;bottom:26px;width:1200px">
  <div style="position:absolute;inset:auto 0 0;height:62px;background:#ffcb2e"></div>
  <div style="position:absolute;left:56px;top:48px;font-size:92px;letter-spacing:-.03em">Movepedia</div></div>`)
await browser.close()
