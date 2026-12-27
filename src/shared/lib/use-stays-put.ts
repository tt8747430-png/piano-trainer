import { useCallback, useLayoutEffect, useRef } from 'react'

interface Kept {
  readonly element: Element
  readonly top: number
}

export function useStaysPut(): (element: Element) => void {
  const kept = useRef<Kept | null>(null)
  useLayoutEffect(() => {
    if (!kept.current) return
    const { element, top } = kept.current
    const moved = element.getBoundingClientRect().top - top
    if (moved !== 0) window.scrollBy({ top: moved, behavior: 'instant' })
  })
  return useCallback((element) => {
    kept.current = { element, top: element.getBoundingClientRect().top }
    requestAnimationFrame(() => {
      kept.current = null
    })
  }, [])
}
