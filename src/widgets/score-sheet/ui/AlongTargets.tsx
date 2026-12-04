import type { Tick } from '@/shared/lib/music'
import type { FieldBox } from '../model/field-place'
import { useDragAlong } from './use-drag-along'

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
  const down = useDragAlong({ places, xOf, onMove, onTap })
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
