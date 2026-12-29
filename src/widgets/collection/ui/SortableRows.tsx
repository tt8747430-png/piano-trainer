import { Group } from '@piano/ui'
import type { DragCancelEvent, DragEndEvent, DragStartEvent } from '@dnd-kit/core'
import { rectSortingStrategy, SortableContext } from '@dnd-kit/sortable'
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { useSortableList } from '@/shared/lib'
import { useLibraryDnd, type SortedList } from '../model/library-dnd'

export function SortableRows<Id extends string>({
  label,
  ids,
  nameOf,
  onMove,
  row,
  inHand,
}: {
  label: string
  ids: readonly Id[]
  nameOf: (id: Id) => string
  onMove?: (order: Id[]) => void
  row: (id: Id) => ReactNode
  inHand: (id: Id) => ReactNode
}) {
  const list = useSortableList({ ids, onDrop: (order) => (onMove ? onMove(order) : false) })
  const { join } = useLibraryDnd()
  const own = (id: string) => list.items.find((item) => item === id)
  const latest = useRef<SortedList | null>(null)
  useLayoutEffect(() => {
    latest.current = {
      owns: (id) => own(id) !== undefined,
      onDragStart: (event: DragStartEvent) => list.dnd.onDragStart?.(event),
      onDragEnd: (event: DragEndEvent) => list.dnd.onDragEnd?.(event),
      onDragCancel: (event: DragCancelEvent) => list.dnd.onDragCancel?.(event),
      inHand: (id) => {
        const found = own(id)
        return found === undefined ? null : inHand(found)
      },
      name: (id) => {
        const found = own(id)
        return found === undefined ? '' : nameOf(found)
      },
      at: (id) => ({
        place: list.items.findIndex((item) => item === id) + 1,
        count: list.items.length,
      }),
    }
  })
  useEffect(
    () =>
      join(label, () => {
        if (!latest.current) throw new Error(`The list ${label} was read before it was drawn`)
        return latest.current
      }),
    [join, label],
  )
  return (
    <SortableContext items={[...list.items]} strategy={rectSortingStrategy}>
      <Group label={label} list>
        {list.items.map((id) => row(id))}
      </Group>
    </SortableContext>
  )
}
