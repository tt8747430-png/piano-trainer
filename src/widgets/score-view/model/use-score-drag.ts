import { escapeCallsOff, followPointer, zoomOf } from '@piano/ui/lib'
import { use, type PointerEvent as Press } from 'react'
import { LongPressOver } from './long-press-over'
import { EditsTakenBack } from './taken-back'

const STARTED = 4

export interface Dragged {
  readonly dx: number
  readonly dy: number
  readonly zoom: number
  readonly moved: boolean
  readonly event: PointerEvent
}

interface Drag {
  readonly slip?: number
  readonly move?: (by: Dragged) => void
  readonly drop?: (by: Dragged) => void
  readonly finish?: () => void
}

export function useScoreDrag(): (press: Press<HTMLElement>, drag: Drag) => void {
  const endLongPress = use(LongPressOver)
  const fromHere = use(EditsTakenBack)
  return (press, { slip = 0, move, drop, finish }) => {
    const { clientX, clientY } = press
    const zoom = zoomOf(press.currentTarget)
    let started = false
    let moved = false
    const dragged = (event: PointerEvent): Dragged => {
      const dx = (event.clientX - clientX) / zoom
      const dy = (event.clientY - clientY) / zoom
      moved ||= Math.hypot(dx, dy) >= slip
      return { dx, dy, zoom, moved, event }
    }
    const takeBack = fromHere()
    const ignoreEscape = escapeCallsOff(window, press.pointerId)
    followPointer(
      press,
      (event) => {
        if (!started && Math.hypot(event.clientX - clientX, event.clientY - clientY) >= STARTED) {
          started = true
          endLongPress()
        }
        const by = dragged(event)
        if (by.moved) move?.(by)
      },
      (event) => {
        ignoreEscape()
        finish?.()
        if (event.type === 'pointercancel') takeBack()
        else drop?.(dragged(event))
      },
    )
  }
}
