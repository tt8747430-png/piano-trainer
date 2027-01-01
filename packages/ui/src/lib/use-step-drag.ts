import { useRef, type PointerEvent } from 'react'
import { useFollowPointer } from './use-follow-pointer'
import { useLatestCallback } from './use-latest-callback'

const MAIN_BUTTON = 0

export function useStepDrag(
  onDrag: (from: number, stepsUp: number) => void,
): (
  press: PointerEvent,
  drag: { readonly from: number; readonly stepPx: number; readonly onEnd?: () => void },
) => void {
  const dragged = useLatestCallback(onDrag)
  const follow = useFollowPointer()
  const dragging = useRef(false)
  return (press, { from, stepPx, onEnd }) => {
    if (press.button !== MAIN_BUTTON || dragging.current) return
    const start = press.clientY
    let steps = 0
    dragging.current = true
    follow(
      press,
      ({ clientY }) => {
        const now = Math.trunc((start - clientY) / stepPx)
        if (now === steps) return
        steps = now
        dragged(from, steps)
      },
      () => onEnd?.(),
      () => {
        dragging.current = false
      },
    )
  }
}
