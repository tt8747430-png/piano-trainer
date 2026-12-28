import { useEffect, useRef, type PointerEvent, type RefObject } from 'react'

const SWIPE_START = 10
const GLIDE = { kept: 0.94, least: 0.05 } as const

interface Swipe {
  readonly startX: number
  readonly x: number
  readonly at: number
  readonly speed: number
  readonly scrolls: boolean
}

export function useSwipeScroll(scroller: RefObject<HTMLElement | null>) {
  const swipes = useRef(new Map<number, Swipe>())
  const glide = useRef(0)
  const stopGlide = () => cancelAnimationFrame(glide.current)
  useEffect(() => stopGlide, [])

  const scrollBy = (moved: number) => {
    const element = scroller.current
    element?.scrollTo({ left: element.scrollLeft - moved, behavior: 'instant' })
  }

  const start = (event: PointerEvent) => {
    stopGlide()
    const x = event.clientX
    swipes.current.set(event.pointerId, {
      startX: x,
      x,
      at: event.timeStamp,
      speed: 0,
      scrolls: false,
    })
  }

  const move = (event: PointerEvent): boolean => {
    const swipe = swipes.current.get(event.pointerId)
    if (!swipe || event.pointerType === 'mouse') return false
    const x = event.clientX
    if (!swipe.scrolls && Math.abs(x - swipe.startX) < SWIPE_START) return false
    const moved = x - swipe.x
    swipes.current.set(event.pointerId, {
      startX: swipe.startX,
      x,
      at: event.timeStamp,
      speed: moved / Math.max(1, event.timeStamp - swipe.at),
      scrolls: true,
    })
    scrollBy(moved)
    return true
  }

  const end = (event: PointerEvent) => {
    const swipe = swipes.current.get(event.pointerId)
    swipes.current.delete(event.pointerId)
    let speed = swipe?.scrolls ? swipe.speed : 0
    if (Math.abs(speed) < GLIDE.least) return
    let last = performance.now()
    const step = (now: number) => {
      scrollBy(speed * (now - last))
      last = now
      speed *= GLIDE.kept
      if (Math.abs(speed) >= GLIDE.least) glide.current = requestAnimationFrame(step)
    }
    glide.current = requestAnimationFrame(step)
  }

  return { start, move, end }
}
