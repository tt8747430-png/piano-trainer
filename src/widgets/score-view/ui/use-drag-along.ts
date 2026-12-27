import type { PointerEvent } from 'react'
import { swallowClick, useLatestCallback, zoomOf } from '@/shared/lib'
import { nearestPlace } from '../model/nearest'
import { useScoreDrag } from '../model/use-score-drag'

const SLIP = 8

export function useDragAlong<Item extends { readonly from: number; readonly x: number }>({
  places,
  xOf,
  onMove,
  onLift,
  onTap,
}: {
  places: readonly number[]
  xOf: (place: number) => number
  onMove: (item: Item, to: number, joins: boolean) => boolean
  onLift?: ((item: Item, by: number, joins: boolean) => boolean) | undefined
  onTap?: ((item: Item) => void) | undefined
}): (item: Item) => (event: PointerEvent<HTMLElement>) => void {
  const drag = useScoreDrag()
  const moveNow = useLatestCallback(onMove)
  const liftNow = useLatestCallback((item: Item, by: number, joins: boolean) =>
    onLift ? onLift(item, by, joins) : false,
  )
  const placeNow = useLatestCallback((x: number) => nearestPlace(places, x, xOf))
  return (item) => (event) => {
    if (event.button !== 0) return
    event.stopPropagation()
    const zoom = zoomOf(event.currentTarget)
    const x = event.clientX
    const y = event.clientY
    let at = item.from
    let moved = false
    let lifts = false
    let joins = false
    drag(
      event,
      (event) => {
        const dx = (event.clientX - x) / zoom
        const dy = (event.clientY - y) / zoom
        if (!moved && Math.hypot(dx, dy) < SLIP) return
        if (!moved) lifts = onLift !== undefined && Math.abs(dy) > Math.abs(dx)
        moved = true
        if (lifts) {
          joins = liftNow(item, dy, joins) || joins
          return
        }
        const to = placeNow(item.x + dx)
        if (to === undefined || to === at) return
        joins = moveNow(item, to, joins) || joins
        at = to
      },
      () => {
        if (moved) swallowClick()
        else onTap?.(item)
      },
    )
  }
}
