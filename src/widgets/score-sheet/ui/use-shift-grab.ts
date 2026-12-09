import { use, type PointerEvent } from 'react'
import { followPointer } from '@/shared/lib'
import { LabelShiftsShown, spaceOf, type ScoreLayout } from '@/shared/ui/score'

export type OnLabelShift = (key: string, x: number, y: number, joins: boolean) => boolean

export function useShiftGrab(
  layout: ScoreLayout,
  onLabelShift: OnLabelShift | undefined,
): ((key: string, event: PointerEvent<HTMLElement>) => void) | undefined {
  const shifts = use(LabelShiftsShown)
  if (!onLabelShift) return undefined
  return (key, event) => {
    if (event.button !== 0 || event.shiftKey) return
    event.stopPropagation()
    event.preventDefault()
    const element = event.currentTarget
    const box = element.getBoundingClientRect()
    const zoom = element.offsetWidth > 0 ? box.width / element.offsetWidth : 1
    const half = spaceOf(layout) / 2
    const start = shifts[key] ?? { x: 0, y: 0 }
    const x = event.clientX
    const y = event.clientY
    let held = false
    let joins = false
    followPointer(
      (moved) => {
        const dx = (moved.clientX - x) / zoom
        const dy = (moved.clientY - y) / zoom
        if (!held && Math.hypot(dx, dy) < 8) return
        held = true
        joins =
          onLabelShift(
            key,
            Math.round(start.x + dx / half),
            Math.round(start.y + dy / half),
            joins,
          ) || joins
      },
      () => {
        if (held)
          window.addEventListener('click', (click) => click.stopPropagation(), {
            capture: true,
            once: true,
          })
      },
    )
  }
}
