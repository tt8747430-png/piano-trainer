import { elementIn } from './lib/elements'

const LONGEST_CLOSE_MS = 1000

export const OPENED = '[role="menu"], [role="dialog"], [role="alertdialog"]'

export const screenTitle = (): HTMLElement | null =>
  elementIn(document, 'main h1[tabindex]', HTMLElement)

const isLost = (element: Element | null): boolean =>
  element === null || element === document.body || !element.checkVisibility()

export function handOnFocus(heir: () => HTMLElement | null | undefined): void {
  const until = performance.now() + LONGEST_CLOSE_MS
  const step = () => {
    const { activeElement } = document
    if (isLost(activeElement)) heir()?.focus()
    else if (activeElement?.closest(OPENED) && performance.now() < until)
      requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
