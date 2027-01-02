import { elementIn } from './lib/elements'

const LONGEST_CLOSE_MS = 1000

export const OPENED = '[role="menu"], [role="dialog"], [role="alertdialog"]'

export const screenTitle = (): HTMLElement | null =>
  elementIn(document, 'main h1[tabindex]', HTMLElement)

const isLost = (element: Element | null): boolean =>
  element === null || element === document.body || !element.checkVisibility()

export function handOnFocus(heir: () => HTMLElement | null | undefined): void {
  const until = performance.now() + LONGEST_CLOSE_MS
  let windowHadIt = false
  const step = () => {
    const { activeElement } = document
    const next = heir()
    if (isLost(activeElement)) return next?.focus()
    const opened = activeElement?.closest(OPENED)
    if (!opened || performance.now() >= until) return
    if (next && opened.contains(next)) {
      if (activeElement !== opened) return
      if (windowHadIt) return next.focus()
      windowHadIt = true
    }
    requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
