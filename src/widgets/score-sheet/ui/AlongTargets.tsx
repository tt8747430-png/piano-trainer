import type { PointerEvent } from 'react'
import { followPointer, useLatestCallback } from '@/shared/lib'
import type { Tick } from '@/shared/lib/music'
import type { FieldBox } from '../model/field-place'
import { nearestPlace } from '../model/nearest'

const SLIP = 8

export interface AlongItem {
  readonly key: string
  readonly from: Tick
  readonly x: number
  readonly box: FieldBox
  readonly name: string
}

export function AlongTargets<Item extends AlongItem>({
  slot,
  items,
  places,
  xOf,
  onMove,
  onTap,
}: {
  slot: string
  items: readonly Item[]
  places: readonly Tick[]
  xOf: (tick: Tick) => number
  onMove: (item: Item, to: Tick, joins: boolean) => boolean
  onTap: (item: Item) => void
}) {
  const moveNow = useLatestCallback(onMove)
  const placeNow = useLatestCallback((x: number) => nearestPlace(places, x, xOf))
  const down = (item: Item) => (event: PointerEvent<HTMLButtonElement>) => {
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
        if (event.type === 'pointerup' && !moved) onTap(item)
      },
    )
  }
  return items.map((item) => (
    <button
      key={item.key}
      type="button"
      tabIndex={-1}
      aria-label={item.name}
      title={item.name}
      data-slot={slot}
      onPointerDown={down(item)}
      onClick={(event) => event.stopPropagation()}
      className="absolute z-30 cursor-pointer touch-none rounded-control transition-colors duration-200 ease-out hover:bg-foreground/5"
      style={{ ...item.box }}
    />
  ))
}
