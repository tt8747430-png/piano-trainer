import { followDrag } from '@piano/ui/lib'
import { use } from 'react'
import { LongPressOver } from './long-press-over'

const STARTED = 4

interface Press {
  readonly pointerId: number
  readonly clientX: number
  readonly clientY: number
}

type Follow = Parameters<typeof followDrag> extends [unknown, ...infer Rest] ? Rest : never

export function useScoreDrag(): (down: Press, ...follow: Follow) => void {
  const endLongPress = use(LongPressOver)
  return (down, onMove, onDrop, onFinish) => {
    const { clientX, clientY } = down
    let started = false
    followDrag(
      down,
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
