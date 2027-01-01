import { useEffect, useRef, type PointerEvent } from 'react'
import { followPointer } from './follow-pointer'
import { useLatestCallback } from './use-latest-callback'

const MAIN_BUTTON = 0

export function useStepDrag(
  onDrag: (from: number, stepsUp: number) => void,
): (
  press: PointerEvent,
  drag: { readonly from: number; readonly stepPx: number; readonly onEnd?: () => void },
) => void {
  const dragged = useLatestCallback(onDrag)
  const letGo = useRef<(() => void) | null>(null)
  useEffect(() => () => letGo.current?.(), [])
  return (press, { from, stepPx, onEnd }) => {
    if (press.button !== MAIN_BUTTON || letGo.current) return
    const start = press.clientY
    let steps = 0
    letGo.current = followPointer(
      press,
      ({ clientY }) => {
        const now = Math.trunc((start - clientY) / stepPx)
        if (now === steps) return
        steps = now
        dragged(from, steps)
      },
      () => {
        letGo.current = null
        onEnd?.()
      },
    )
  }
}
