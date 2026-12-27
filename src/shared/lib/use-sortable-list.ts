import {
  closestCenter,
  type DndContextProps,
  type DragEndEvent,
  type DragStartEvent,
  type DropAnimation,
  type UniqueIdentifier,
} from '@dnd-kit/core'
import { useState } from 'react'
import { moveBlock } from './move-block'
import { useHeldOrder } from './use-held-order'
import { REDUCED_MOTION, useMediaQuery } from './use-media-query'
import { useDragSensors } from './use-drag-sensors'

export const DROP_ANIMATION: DropAnimation = {
  duration: 200,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
}

export interface SortableList<T extends UniqueIdentifier> {
  readonly items: readonly T[]
  readonly activeId: T | null
  readonly dnd: Pick<
    DndContextProps,
    'sensors' | 'collisionDetection' | 'onDragStart' | 'onDragEnd' | 'onDragCancel'
  >
  readonly overlay: { readonly dropAnimation: DropAnimation | null }
}

export function useSortableList<T extends UniqueIdentifier>({
  ids,
  onDrop,
}: {
  ids: readonly T[]
  onDrop: (next: T[]) => boolean | void
}): SortableList<T> {
  const sensors = useDragSensors()
  const reduced = useMediaQuery(REDUCED_MOTION)
  const [activeId, setActiveId] = useState<T | null>(null)
  const { order: items, hold } = useHeldOrder(ids)
  const own = (id: UniqueIdentifier) => items.find((item) => item === id)

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveId(null)
    const moved = own(active.id)
    const onto = over ? own(over.id) : undefined
    if (moved === undefined || onto === undefined || moved === onto) return
    const next = moveBlock(items, new Set([moved]), onto)
    if (onDrop(next) === false) return
    hold(next)
  }

  return {
    items,
    activeId,
    dnd: {
      sensors,
      collisionDetection: closestCenter,
      onDragStart: ({ active }: DragStartEvent) => setActiveId(own(active.id) ?? null),
      onDragEnd,
      onDragCancel: () => setActiveId(null),
    },
    overlay: { dropAnimation: reduced ? null : DROP_ANIMATION },
  }
}
