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
  onTap,
}: {
  places: readonly number[]
  xOf: (place: number) => number
  onMove: (item: Item, to: number, joins: boolean) => boolean
  onTap?: ((item: Item) => void) | undefined
}): (item: Item) => (event: PointerEvent<HTMLElement>) => void {
  const moveNow = useLatestCallback(onMove)
  const placeNow = useLatestCallback((x: number) => nearestPlace(places, x, xOf))
  return (item) => (event) => {
    if (event.button !== 0) return
    event.stopPropagation()
    const box = event.currentTarget.getBoundingClientRect()
    const laid = event.currentTarget.offsetWidth
    const zoom = laid > 0 && box.width > 0 ? box.width / laid : 1
    const x = event.clientX
    let at = item.from
    let moved = false
    let joins = false
    followPointer(
      (event) => {
        const dx = (event.clientX - x) / zoom
        if (!moved && Math.abs(dx) < SLIP) return
        moved = true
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
