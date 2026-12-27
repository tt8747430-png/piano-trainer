import { useCallback } from 'react'
import { elementIn, elementsIn } from '@/shared/lib'

const ROW_MENU = '[data-row-menu]'
const OPENED = '[role="menu"], [role="dialog"], [role="alertdialog"]'
const LONGEST_CLOSE_MS = 1000

function heirOf(button: HTMLElement): () => HTMLElement | null {
  const all = elementsIn(document, ROW_MENU, HTMLElement)
  const at = all.indexOf(button)
  const near = [...all.slice(at + 1), ...all.slice(0, at).reverse()]
  return () =>
    near.find((each) => each.isConnected) ?? elementIn(document, 'main h1[tabindex]', HTMLElement)
}

export function useRowFocus() {
  const ref = useCallback((button: HTMLButtonElement | null) => {
    if (!button) return
    return () => {
      const focused = document.activeElement
      const ours = focused === button || focused?.closest(OPENED)
      if (!ours) return
      const heir = heirOf(button)
      const until = performance.now() + LONGEST_CLOSE_MS
      const handOn = () => {
        const { activeElement } = document
        if (button.isConnected) return
        if (activeElement === document.body) heir()?.focus()
        else if (activeElement?.closest(OPENED) && performance.now() < until)
          requestAnimationFrame(handOn)
      }
      requestAnimationFrame(handOn)
    }
  }, [])
  return { ref, 'data-row-menu': '' }
}
