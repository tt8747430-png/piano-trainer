import { elementsIn } from '@piano/ui/lib'
import { BAR_ENDS_HOOK, FIRST_BAR_HOOK, LOOP_SYSTEM_HOOK } from './dom-hooks'
import { ownSheet } from './own-sheet'

export function barUnderPoint(x: number, y: number, grip: Element): number | null {
  const lines = elementsIn(ownSheet(grip), LOOP_SYSTEM_HOOK.any, HTMLElement)
  let best: HTMLElement | undefined
  let distance = Number.POSITIVE_INFINITY
  for (const line of lines) {
    const box = line.getBoundingClientRect()
    const off = y < box.top ? box.top - y : y > box.bottom ? y - box.bottom : 0
    if (off < distance) {
      distance = off
      best = line
    }
  }
  if (!best) return null
  const first = Number(FIRST_BAR_HOOK.read(best))
  const ends = (BAR_ENDS_HOOK.read(best) ?? '').split(',').map(Number)
  const box = best.getBoundingClientRect()
  const zoom = best.offsetWidth > 0 && box.width > 0 ? box.width / best.offsetWidth : 1
  const at = (x - box.left) / zoom
  const index = ends.findIndex((end) => at < end)
  return first + (index < 0 ? ends.length - 1 : index)
}
