import type { Announcements, DndContextProps, UniqueIdentifier } from '@dnd-kit/core'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'

export interface DragSpot {
  readonly name: string
  readonly place?: number | undefined
  readonly count?: number | undefined
}

export function useDragWords(
  spot: (id: string, carried?: string) => DragSpot | undefined,
  mayLandOver: (active: string, over: string) => boolean = () => true,
): NonNullable<DndContextProps['accessibility']> {
  const { t } = useTranslation('common')
  const lastAnnouncedOver = useRef<UniqueIdentifier | null>(null)
  const of = (id: UniqueIdentifier, carried?: UniqueIdentifier) =>
    spot(String(id), carried === undefined ? undefined : String(carried))
  const at = (active: UniqueIdentifier, over: UniqueIdentifier | undefined) => {
    const carried = of(active)
    const target =
      over === undefined || !mayLandOver(String(active), String(over))
        ? undefined
        : of(over, active)
    if (!carried || target?.place === undefined || target.count === undefined) return undefined
    return { name: carried.name, place: target.place, count: target.count }
  }
  const announcements: Announcements = {
    onDragStart: ({ active }) => {
      lastAnnouncedOver.current = active.id
      const carried = of(active.id)
      return carried ? t('drag.picked', { name: carried.name }) : undefined
    },
    onDragOver: ({ active, over }) => {
      if ((over?.id ?? null) === lastAnnouncedOver.current) return undefined
      lastAnnouncedOver.current = over?.id ?? null
      const where = at(active.id, over?.id)
      return where ? t('drag.over', where) : undefined
    },
    onDragEnd: ({ active, over }) => {
      const where = at(active.id, over?.id)
      if (where) return t('drag.dropped', where)
      const carried = of(active.id)
      return carried ? t('drag.cancelled', { name: carried.name }) : undefined
    },
    onDragCancel: ({ active }) => {
      const carried = of(active.id)
      return carried ? t('drag.cancelled', { name: carried.name }) : undefined
    },
  }
  return { announcements, screenReaderInstructions: { draggable: t('drag.instructions') } }
}

export function placeIn<T>(list: readonly T[], item: T): Pick<DragSpot, 'place' | 'count'> {
  const index = list.indexOf(item)
  return index === -1 ? {} : { place: index + 1, count: list.length }
}
