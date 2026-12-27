import { useEffect, useRef } from 'react'
import { handOnFocus, screenTitle } from './hand-on-focus'

export function useFocusKept(mode: boolean): void {
  const was = useRef(mode)
  useEffect(() => {
    if (was.current === mode) return
    was.current = mode
    handOnFocus(screenTitle)
  }, [mode])
}
