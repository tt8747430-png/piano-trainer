import { useEffect, type RefObject } from 'react'
import { elementsIn } from '@piano/ui/lib'

const EDGE = { mouse: 70, touch: 60 } as const
const MOST = { mouse: 13, touch: 10 } as const
const SPACE = 8
const PER_FRAME = 0.16

const scrolls = (element: HTMLElement): boolean => {
  const style = getComputedStyle(element)
  const down = /(auto|scroll)/.test(style.overflowY) && element.scrollHeight > element.clientHeight
  const across = /(auto|scroll)/.test(style.overflowX) && element.scrollWidth > element.clientWidth
  return down || across
}

function scrollerUnder(target: EventTarget | null, host: HTMLElement): HTMLElement | null {
  for (
    let at = target instanceof Element ? target : null;
    at && at !== host.parentElement;
    at = at.parentElement
  )
    if (at instanceof HTMLElement && scrolls(at)) return at
  for (const each of elementsIn(host, '*', HTMLElement)) if (scrolls(each)) return each
  return null
}

function edgeSpeed(distance: number, kind: 'mouse' | 'touch'): number {
  const edge = EDGE[kind]
  if (distance >= edge) return 0
  const into = (edge - Math.max(0, distance)) / edge
  return MOST[kind] * SPACE * PER_FRAME * into * into
}

export function useEdgeScroll(host: RefObject<HTMLElement | null>, layout: string): void {
  useEffect(() => {
    const element = host.current
    if (!element) return
    let frame = 0
    let held: {
      x: number
      y: number
      kind: 'mouse' | 'touch'
      scroller: HTMLElement | null
      target: EventTarget
    } | null = null
    const tick = () => {
      frame = 0
      if (!held) return
      const { x, y, kind, scroller, target } = held
      const box = (scroller ?? element).getBoundingClientRect()
      const across = edgeSpeed(box.right - x, kind) - edgeSpeed(x - box.left, kind)
      const down = edgeSpeed(box.bottom - y, kind) - edgeSpeed(y - box.top, kind)
      if (across === 0 && down === 0) return
      if (scroller) scroller.scrollBy(across, down)
      else
        target.dispatchEvent(
          new WheelEvent('wheel', {
            deltaX: across,
            deltaY: down,
            clientX: x,
            clientY: y,
            bubbles: true,
            cancelable: true,
          }),
        )
      frame = requestAnimationFrame(tick)
    }
    const move = (event: PointerEvent) => {
      if (event.buttons === 0) {
        held = null
        return
      }
      const scroller = held ? held.scroller : scrollerUnder(event.target, element)
      const target = held?.target ?? event.target
      if (!target) return
      held = {
        x: event.clientX,
        y: event.clientY,
        kind: event.pointerType === 'mouse' ? 'mouse' : 'touch',
        scroller,
        target,
      }
      if (frame === 0) frame = requestAnimationFrame(tick)
    }
    const stop = () => {
      held = null
    }
    element.addEventListener('pointermove', move)
    element.addEventListener('pointerup', stop)
    element.addEventListener('pointercancel', stop)
    return () => {
      element.removeEventListener('pointermove', move)
      element.removeEventListener('pointerup', stop)
      element.removeEventListener('pointercancel', stop)
      cancelAnimationFrame(frame)
    }
  }, [host, layout])
}
