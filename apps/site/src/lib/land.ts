/**
 * One view has just taken the place of another. The button that was pressed is gone: without this, a screen reader says nothing and the keyboard is nowhere.
 * The page goes back to its top, and the keyboard lands on the title of the new view (what carries data-title, or the title of the page).
 * With a place of its own (`where`), only this place is brought into sight.
 * Who was quicker and already writes in the new view keeps the keyboard.
 */
export function land(where?: string, waits = 30, from = document.activeElement) {
  requestAnimationFrame(() => {
    const content = document.getElementById('content')
    const now = document.activeElement
    if (now !== from && now !== document.body && content?.contains(now)) return
    const to = (where ? content?.querySelector<HTMLElement>(where) : content?.querySelector<HTMLElement>('[data-title]')) ?? content?.querySelector<HTMLElement>('h1')
    if (waits && to?.matches(':disabled')) return land(where, waits - 1, from) // a new form lets itself be filled a few frames after it shows
    if (where) to?.scrollIntoView({ block: 'center' })
    else content?.scrollIntoView({ block: 'start' })
    if (!to) return
    // A button or a field can already be reached. A title cannot.
    if (to.tabIndex < 0) to.tabIndex = -1
    to.focus({ preventScroll: true })
  })
}
