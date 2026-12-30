import type { Tick } from '@piano/music'
import type { MouseEvent } from 'react'
import type { FieldBox } from '../model/field-place'
import { useDragAlong } from './use-drag-along'
import { ScoreTarget } from './ScoreTarget'

interface AlongItem {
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
  onLift,
  onTap,
  onDoubleTap,
  chosen,
}: {
  slot: string
  items: readonly Item[]
  places: readonly Tick[]
  xOf: (tick: Tick) => number
  onMove: (item: Item, to: Tick, joins: boolean) => boolean
  onLift?: ((item: Item, by: number, joins: boolean) => boolean) | undefined
  onTap: (item: Item) => void
  onDoubleTap?: (event: MouseEvent) => void
  chosen: (item: Item) => boolean
}) {
  const down = useDragAlong({ places, xOf, onMove, onLift, onTap, chosen })
  return items.map((item) => (
    <ScoreTarget
      key={item.key}
      name={item.name}
      box={item.box}
      drags={chosen(item)}
      data-slot={slot}
      onPointerDown={down(item)}
      onClick={(event) => event.stopPropagation()}
      onDoubleClick={onDoubleTap}
    />
  ))
}
