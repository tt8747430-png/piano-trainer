import { useCallback } from 'react'
import { dataHook } from './lib/data-hook'
import { elementsIn } from './lib/elements'
import { handOnFocus, OPENED, screenTitle } from './hand-on-focus'

const ROW_ACT = dataHook('row-act')

export function useRowFocus() {
  const ref = useCallback((button: HTMLButtonElement | null) => {
    if (!button) return
    return () => {
      const focused = document.activeElement
      if (focused !== button && !focused?.closest(OPENED)) return
      const all = elementsIn(document, ROW_ACT.any, HTMLElement)
      const at = all.indexOf(button)
      const near = [...all.slice(at + 1), ...all.slice(0, at).reverse()]
      const list = button.closest('ol, ul')
      const inList = near.filter((each) => list?.contains(each))
      handOnFocus(() => [...inList, ...near].find((each) => each.isConnected) ?? screenTitle())
    }
  }, [])
  return { ref, ...ROW_ACT.on() }
}
