import type { PointerEvent } from 'react'
import { followPointer, useLatestCallback } from '@/shared/lib'
import { nearestPlace } from '../model/nearest'

const SLIP = 8

function swallowClick() {
  const swallow = (event: MouseEvent) => {
    event.stopPropagation()
    event.preventDefault()
  }
  window.addEventListener('click', swallow, { capture: true, once: true })
  setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 0)
}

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
  const moveNow = useLatestCallback(onMove)
  const liftNow = useLatestCallback((item: Item, by: number, joins: boolean) =>
    onLift ? onLift(item, by, joins) : false,
  )
  const placeNow = useLatestCallback((x: number) => nearestPlace(places, x, xOf))
  return (item) => (event) => {
    if (event.button !== 0) return
    event.stopPropagation()
    const box = event.currentTarget.getBoundingClientRect()
    const laid = event.currentTarget.offsetWidth
    const zoom = laid > 0 && box.width > 0 ? box.width / laid : 1
    const x = event.clientX
    const y = event.clientY
    let at = item.from
    let moved = false
    let lifts = false
    let joins = false
    followPointer(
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
      (event) => {
        if (moved) swallowClick()
        else if (event.type === 'pointerup') onTap?.(item)
      },
    )
  }
}
