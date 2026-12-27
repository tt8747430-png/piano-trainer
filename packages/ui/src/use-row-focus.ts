import { useCallback } from 'react'
import { elementsIn } from './lib/elements'
import { handOnFocus, OPENED, screenTitle } from './hand-on-focus'

const ROW_MENU = '[data-row-menu]'

export function useRowFocus() {
  const ref = useCallback((button: HTMLButtonElement | null) => {
    if (!button) return
    return () => {
      const focused = document.activeElement
      if (focused !== button && !focused?.closest(OPENED)) return
      const all = elementsIn(document, ROW_MENU, HTMLElement)
      const at = all.indexOf(button)
      const near = [...all.slice(at + 1), ...all.slice(0, at).reverse()]
      handOnFocus(() => near.find((each) => each.isConnected) ?? screenTitle())
    }
  }, [])
  return { ref, 'data-row-menu': '' }
}
