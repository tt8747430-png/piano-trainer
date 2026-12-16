import {
  closestCenter,
  DndContext,
  DragOverlay,
  pointerWithin,
  type CollisionDetection,
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  orderItems,
  orderPlaces,
  usePracticeLibraryStoreApi,
  type ArrangedPlace,
} from '@/entities/practice-library'
import { arrangeLibrary } from '@/features/manage-items'
import { REDUCED_MOTION, useDragSensors, useMediaQuery } from '@/shared/lib'
import { GROUPED_LIST, placeIn, useDragWords } from '@/shared/ui'
import {
  arrangeDrop,
  arrangeLandsOn,
  placeDragId,
  readArrangeId,
  rowDragId,
} from '../model/arrange-dnd'
import type { LibraryItem } from '../model/library-view'
import { libraryFoldId, type LibraryKind } from '../model/library-words'
import type { ArrangeSheet } from '../model/use-arranged-library'
import { TableOf } from './arrange-table'
import { LibraryTile } from './LibraryTile'
import { TableFrame, type TableColumns } from './LibraryTable'
import { PlaceMenu } from './PlaceMenu'
import { SortablePlace, SortableRow } from './SortableParts'
import { spanOf } from './span-of'

const DROP_ANIMATION = { duration: 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }

const scoped: CollisionDetection = (args) => {
  const active = readArrangeId(args.active.id)
  const within = {
    ...args,
    droppableContainers: args.droppableContainers.filter((container) => {
      const over = readArrangeId(container.id)
      return active !== null && over !== null && arrangeLandsOn(active, over)
    }),
  }
  const under = pointerWithin(within)
  return under.length > 0 ? under : closestCenter(within)
}

export function ArrangeList({
  kind,
  places,
  items,
  onSheet,
  table,
}: {
  kind: LibraryKind
  places: readonly ArrangedPlace[]
  items: readonly LibraryItem[]
  onSheet: (sheet: ArrangeSheet) => void
  table?: { levels: boolean; columns: TableColumns } | undefined
}) {
  const { t } = useTranslation('practice')
  const store = usePracticeLibraryStoreApi()
  const reduced = useMediaQuery(REDUCED_MOTION)
  const [inHand, setInHand] = useState<string | null>(null)
  const sensors = useDragSensors()
  const rowsOf = (place: string) =>
    items.filter((item) => item.group === place).map((item) => item.id)
  const change = (apply: Parameters<typeof arrangeLibrary>[2]) => arrangeLibrary(store, kind, apply)
  const held = readArrangeId(inHand)
  const heldPlace = held?.kind === 'place' ? places.find((place) => place.id === held.place) : null
  const heldRow = held?.kind === 'row' ? items.find((item) => item.id === held.id) : null
  const words = useDragWords(
    (id) => {
      const dragged = readArrangeId(id)
      if (dragged?.kind === 'place') {
        const place = places.find((each) => each.id === dragged.place)
        const order = places.map((each) => each.id)
        return place ? { name: place.name, ...placeIn(order, place.id) } : undefined
      }
      const item = dragged ? items.find((each) => each.id === dragged.id) : undefined
      return dragged && item
        ? { name: item.name, ...placeIn(rowsOf(dragged.place), item.id) }
        : undefined
    },
    (active, over) => {
      const from = readArrangeId(active)
      const to = readArrangeId(over)
      return Boolean(from && to && arrangeLandsOn(from, to))
    },
  )
  const placeList = places.map((place) => {
    const rows = items.filter((item) => item.group === place.id)
    return (
      <SortablePlace
        key={place.id}
        id={placeDragId(place.id)}
        foldId={libraryFoldId(kind, place.id)}
        label={t('library.edit.movePlace', { name: place.name })}
        name={place.name}
        mark={place.hidden ? t('library.edit.hiddenPlace') : undefined}
        count={rows.length}
        menu={<PlaceMenu place={place} change={change} onSheet={onSheet} />}
      >
        {rows.length > 0 ? (
          <SortableContext
            items={rows.map((row) => rowDragId(place.id, row.id))}
            strategy={verticalListSortingStrategy}
          >
            {table ? (
              rows.map((row) => (
                <SortableRow key={row.id} id={rowDragId(place.id, row.id)} item={row} />
              ))
            ) : (
              <ul className={GROUPED_LIST}>
                {rows.map((row) => (
                  <SortableRow key={row.id} id={rowDragId(place.id, row.id)} item={row} />
                ))}
              </ul>
            )}
          </SortableContext>
        ) : table ? (
          <tr>
            <td
              colSpan={spanOf(table.levels, table.columns)}
              className="px-3 py-2 text-sm text-muted-foreground"
            >
              {t('library.edit.emptyPlace')}
            </td>
          </tr>
        ) : (
          <p className="px-3 text-sm text-muted-foreground">{t('library.edit.emptyPlace')}</p>
        )}
      </SortablePlace>
    )
  })
  return (
    <div className="flex flex-col gap-4">
      <DndContext
        sensors={sensors}
        collisionDetection={scoped}
        accessibility={words}
        onDragStart={({ active }) => setInHand(String(active.id))}
        onDragCancel={() => setInHand(null)}
        onDragEnd={({ active, over }) => {
          setInHand(null)
          const drop = arrangeDrop(
            active.id,
            over?.id,
            places.map((place) => place.id),
            rowsOf,
          )
          if (drop?.kind === 'places') change((each) => orderPlaces(each, drop.order))
          else if (drop?.kind === 'rows') change((each) => orderItems(each, drop.place, drop.order))
        }}
      >
        <SortableContext
          items={places.map((place) => placeDragId(place.id))}
          strategy={verticalListSortingStrategy}
        >
          {table ? (
            <TableOf value={table}>
              <TableFrame levels={table.levels} columns={table.columns}>
                {placeList}
              </TableFrame>
            </TableOf>
          ) : (
            <ul aria-label={t('library.edit.places')} className="flex flex-col gap-4">
              {placeList}
            </ul>
          )}
        </SortableContext>
        <DragOverlay dropAnimation={reduced ? null : DROP_ANIMATION}>
          {heldRow && held?.kind === 'row' ? (
            <div className="elevation-3 rounded-card">
              <EditRowFace item={heldRow} />
            </div>
          ) : heldPlace ? (
            <div className="flex min-h-12 items-center card px-4 font-semibold elevation-3">
              {heldPlace.name}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}

function EditRowFace({ item }: { item: LibraryItem }) {
  const { picture } = item
  return (
    <div className="flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-card bg-card px-3">
      <LibraryTile picture={picture} />
      <span className="min-w-0 flex-1 font-semibold">{item.name}</span>
    </div>
  )
}
