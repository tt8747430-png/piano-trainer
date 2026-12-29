import { useEffect, useState, type RefObject } from 'react'
import { SLOT_HOOK } from './dom-hooks'

const NEAR = '200px'

export function useNear(
  place: RefObject<HTMLElement | null>,
  known = false,
  ahead = NEAR,
): boolean {
  const [seen, setSeen] = useState(known)
  if (known && !seen) setSeen(true)
  useEffect(() => {
    const element = place.current
    if (seen || !element) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setSeen(true)
      },
      {
        root: element.closest(`${SLOT_HOOK.is('page-canvas')}, ${SLOT_HOOK.is('score-scroller')}`),
        rootMargin: ahead,
        scrollMargin: ahead,
      },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [seen, place, ahead])
  return seen
}
