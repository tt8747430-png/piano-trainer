import { elementIn } from './lib/elements'

const LONGEST_CLOSE_MS = 1000

export const OPENED = '[role="menu"], [role="dialog"], [role="alertdialog"]'

export const screenTitle = (): HTMLElement | null =>
  elementIn(document, 'main h1[tabindex]', HTMLElement)

export function handOnFocus(heir: () => HTMLElement | null): void {
  const until = performance.now() + LONGEST_CLOSE_MS
  const step = () => {
    const { activeElement } = document
    if (activeElement === document.body) heir()?.focus()
    else if (activeElement?.closest(OPENED) && performance.now() < until)
      requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
