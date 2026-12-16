import type { Announcements, DndContextProps, UniqueIdentifier } from '@dnd-kit/core'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'

/** What a screen reader hears about one draggable or drop place: its name and, in a list, its place. */
export interface DragSpot {
  readonly name: string
  readonly place?: number | undefined
  readonly count?: number | undefined
}

/**
 * The words a reorderable list speaks while a row is carried by keyboard, in the app's language: picked up, at
 * place n of m, put down, put back. dnd-kit's own defaults are English and read out internal ids. `lands` says
 * whether the carried row may be put down over another; a place it may not land on is not read out. `spot` is asked
 * about a drop place with the carried id, for a place whose number depends on what lands there.
 */
export function useDragWords(
  spot: (id: string, carried?: string) => DragSpot | undefined,
  lands: (active: string, over: string) => boolean = () => true,
): NonNullable<DndContextProps['accessibility']> {
  const { t } = useTranslation('common')
  // dnd-kit reports the row over its own place right after pick-up; that and any repeat stay quiet.
  const lastOver = useRef<UniqueIdentifier | null>(null)
  const of = (id: UniqueIdentifier, carried?: UniqueIdentifier) =>
    spot(String(id), carried === undefined ? undefined : String(carried))
  const at = (active: UniqueIdentifier, over: UniqueIdentifier | undefined) => {
    const carried = of(active)
    const target =
      over === undefined || !lands(String(active), String(over)) ? undefined : of(over, active)
    if (!carried || target?.place === undefined || target.count === undefined) return undefined
    return { name: carried.name, place: target.place, count: target.count }
  }
  const announcements: Announcements = {
    onDragStart: ({ active }) => {
      lastOver.current = active.id
      const carried = of(active.id)
      return carried ? t('drag.picked', { name: carried.name }) : undefined
    },
    onDragOver: ({ active, over }) => {
      if ((over?.id ?? null) === lastOver.current) return undefined
      lastOver.current = over?.id ?? null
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

/** A row's place in its list, counted from one, for `DragSpot`. */
export function placeIn<T>(list: readonly T[], item: T): Pick<DragSpot, 'place' | 'count'> {
  const index = list.indexOf(item)
  return index === -1 ? {} : { place: index + 1, count: list.length }
}
