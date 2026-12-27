import { followDrag } from '@piano/ui/lib'
import { use } from 'react'
import { LongPressOver } from './long-press-over'

const STARTED = 4

interface Point {
  readonly clientX: number
  readonly clientY: number
}

type Follow = Parameters<typeof followDrag>

export function useScoreDrag(): (down: Point, ...follow: Follow) => void {
  const endLongPress = use(LongPressOver)
  return ({ clientX, clientY }, onMove, onDrop, onFinish) => {
    let started = false
    followDrag(
      (event) => {
        if (!started && Math.hypot(event.clientX - clientX, event.clientY - clientY) >= STARTED) {
          started = true
          endLongPress()
        }
        onMove(event)
      },
      onDrop,
      onFinish,
    )
  }
}
