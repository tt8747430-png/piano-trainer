import { scrollerOf } from './lib/keep-in-sight'
import type { Anchor } from './pressed-anchor'

export function heldAcross(anchor: Anchor): Anchor {
  const control = anchor instanceof Element ? anchor : anchor.contextElement
  const scroller = scrollerOf(control)
  const ground = () => {
    const box = scroller?.getBoundingClientRect()
    return box && scroller
      ? { left: box.left - scroller.scrollLeft, width: box.width }
      : { left: 0, width: window.innerWidth }
  }
  const opened = anchor.getBoundingClientRect()
  const from = ground()
  return {
    contextElement: control,
    getBoundingClientRect: () => {
      const live = anchor.getBoundingClientRect()
      const now = ground()
      return now.width === from.width
        ? new DOMRect(opened.x + now.left - from.left, live.y, opened.width, live.height)
        : live
    },
  }
}
