import { useLayoutEffect, useRef, type RefObject } from 'react'

export function useFocusAfterMenu(alone: boolean): RefObject<HTMLButtonElement | null> {
  const button = useRef<HTMLButtonElement>(null)
  const wasMenu = useRef(false)
  useLayoutEffect(() => {
    if (alone && wasMenu.current && document.activeElement === document.body)
      button.current?.focus()
    wasMenu.current = !alone
  }, [alone])
  return button
}
