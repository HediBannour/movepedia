/** Theme and comfort mode, on every page. */
import { look, setLook, type Look } from './settings'

const root = document.documentElement
const show = ({ theme, comfort }: Look) => {
  if (theme) root.dataset.theme = theme
  root.toggleAttribute('data-comfort', !!comfort)
  document.querySelector('[data-look="comfort"]')?.setAttribute('aria-pressed', String(!!comfort))
}
show(look())
document.querySelectorAll<HTMLButtonElement>('[data-look]').forEach((button) =>
  button.addEventListener('click', () => {
    const next = look()
    if (button.dataset.look === 'comfort') next.comfort = !next.comfort
    else {
      const dark = next.theme ? next.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
      next.theme = dark ? 'light' : 'dark'
    }
    setLook(next)
    show(next)
  }),
)

/** Chrome and Edge offer to install the site once, often before the page has finished: keep the offer for the button of the log. */
export interface InstallOffer extends Event { prompt: () => Promise<unknown> }
declare global { interface Window { movepediaInstall?: InstallOffer } }
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  window.movepediaInstall = e as InstallOffer
  dispatchEvent(new Event('movepedia:install'))
})
