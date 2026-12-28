import { useEffect, useState, type RefObject } from 'react'

const NEAR = '200px'

export function useNear(place: RefObject<HTMLElement | null>, known = false): boolean {
  const [near, setNear] = useState(known)
  useEffect(() => {
    const element = place.current
    if (near || !element) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setNear(true)
      },
      { rootMargin: NEAR },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [near, place])
  return near
}
