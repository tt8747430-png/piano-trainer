import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react'
import { createGlide, type PathPoint } from '../glide'

const SWIPE_START = 10

interface Swipe {
  readonly startX: number
  readonly x: number
  readonly path: PathPoint[]
}

export function useSwipeScroll(scroller: RefObject<HTMLElement | null>) {
  const swipes = useRef(new Map<number, Swipe>())
  const [glide] = useState(createGlide)
  useEffect(() => () => void glide.stop(), [glide])

  const scrollTo = (left: number) => scroller.current?.scrollTo({ left, behavior: 'instant' })
  const scrolled = () => scroller.current?.scrollLeft ?? 0

  const start = (event: PointerEvent) => {
    glide.stop()
    const x = event.clientX
    swipes.current.set(event.pointerId, { startX: x, x, path: [] })
  }

  const move = (event: PointerEvent): boolean => {
    const swipe = swipes.current.get(event.pointerId)
    if (!swipe || event.pointerType === 'mouse') return false
    const x = event.clientX
    if (swipe.path.length === 0 && Math.abs(x - swipe.startX) < SWIPE_START) return false
    swipe.path.push({ x, y: 0, at: performance.now() })
    swipes.current.set(event.pointerId, { ...swipe, x })
    scrollTo(scrolled() - (x - swipe.x))
    return true
  }

  const end = (event: PointerEvent) => {
    const swipe = swipes.current.get(event.pointerId)
    swipes.current.delete(event.pointerId)
    if (!swipe || event.type === 'pointercancel') return
    const from = scrolled()
    glide.start(swipe.path, (x) => scrollTo(from - x))
  }

  return { start, move, end }
}
