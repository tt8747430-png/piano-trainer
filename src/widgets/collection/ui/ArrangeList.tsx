import { ItemPicture } from '@piano/ui/music'
import {
  closestCenter,
  DndContext,
  DragOverlay,
  MeasuringStrategy,
  pointerWithin,
  type CollisionDetection,
  type Modifier,
} from '@dnd-kit/core'
import { snapCenterToCursor } from '@dnd-kit/modifiers'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  orderItems,
  orderPlaces,
  shelve,
  usePracticeLibraryStoreApi,
  type ArrangedPlace,
  type PracticeShelf,
} from '@/entities/practice-library'
import {
  type LibraryItem,
  libraryFoldId,
  type LibraryKind,
  type PlacedItem,
} from '@/features/manage-items'
import { elementIn, REDUCED_MOTION, useDragSensors, useMediaQuery, unbroken } from '@piano/ui/lib'
import { DROP_ANIMATION, mergeVisibleOrder, useStaysPut } from '@/shared/lib'
import { ButtonPlaceContext, Group, placeIn, useDragWords } from '@piano/ui'
import {
  arrangeDrop,
  arrangeLandsOn,
  PLACE_HOOK,
  placeDragId,
  readArrangeId,
  rowDragId,
} from '../model/arrange-dnd'
import { TableOf } from './arrange-table'
import { ArrangeTable } from './ArrangeTable'
import type { TableColumns } from './table-columns'
import { PlaceMenu } from './PlaceMenu'
import { SortablePlace, SortableRow } from './SortableParts'
import { spanOf } from './span-of'

const MEASURING = { droppable: { strategy: MeasuringStrategy.Always } }

const underPointer: Modifier = (args) => ({
  ...args.transform,
  y: snapCenterToCursor(args).y,
})

const lands = (active: unknown, over: unknown): boolean => {
  const from = readArrangeId(active)
  const to = readArrangeId(over)
  return from !== null && to !== null && arrangeLandsOn(from, to)
}

const scoped: CollisionDetection = (args) => {
  const within = {
    ...args,
    droppableContainers: args.droppableContainers.filter((container) =>
      lands(args.active.id, container.id),
    ),
  }
  const under = pointerWithin(within)
  return under.length > 0 ? under : closestCenter(within)
}

export function ArrangeList({
  kind,
  places,
  items,
  table,
}: {
  kind: LibraryKind
  places: readonly ArrangedPlace[]
  items: readonly PlacedItem[]
  table?: { levels: boolean; columns: TableColumns } | undefined
}) {
  const { t } = useTranslation('practice')
  const store = usePracticeLibraryStoreApi()
  const reduced = useMediaQuery(REDUCED_MOTION)
  const [inHand, setInHand] = useState<string | null>(null)
  const sensors = useDragSensors({ lands })
  const list = useRef<HTMLDivElement>(null)
  const staysPut = useStaysPut()
  const itemsOf = (place: string) =>
    items.filter(({ group, hiddenPlace }) => group === place || hiddenPlace?.id === place)
  const rowsOf = (place: string) => itemsOf(place).map((item) => item.id)
  const wholeOrder = (place: string, order: readonly string[]) =>
    mergeVisibleOrder(
      items.filter((item) => item.place === place).map((item) => item.id),
      order,
    )
  const letGo = (id: unknown) => {
    const dropped = readArrangeId(id)
    const place =
      dropped?.kind === 'place'
        ? elementIn(list.current, PLACE_HOOK.is(dropped.place), HTMLElement)
        : null
    if (place) staysPut(place)
    setInHand(null)
  }
  const change = (apply: (shelf: PracticeShelf) => PracticeShelf) => shelve(store, kind, apply)
  const held = readArrangeId(inHand)
  const heldPlace = held?.kind === 'place' ? places.find((place) => place.id === held.place) : null
  const heldRow = held?.kind === 'row' ? items.find((item) => item.id === held.id) : null
  const words = useDragWords((id) => {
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
  }, lands)
  const placeList = places.map((place) => {
    const rows = itemsOf(place.id)
    return (
      <SortablePlace
        key={place.id}
        id={placeDragId(place.id)}
        place={place.id}
        foldId={libraryFoldId(kind, place.id)}
        label={t('library.edit.movePlace', { name: place.name })}
        name={place.name}
        mark={place.hidden ? t('library.edit.hiddenPlace') : undefined}
        count={rows.length}
        menu={
          <ButtonPlaceContext value="row">
            <PlaceMenu kind={kind} place={place} change={change} />
          </ButtonPlaceContext>
        }
      >
        {heldPlace ? null : rows.length > 0 ? (
          <SortableContext
            items={rows.map((row) => rowDragId(place.id, row.id))}
            strategy={verticalListSortingStrategy}
          >
            {table ? (
              rows.map((row) => (
                <SortableRow key={row.id} id={rowDragId(place.id, row.id)} item={row} />
              ))
            ) : (
              <Group list>
                {rows.map((row) => (
                  <SortableRow key={row.id} id={rowDragId(place.id, row.id)} item={row} />
                ))}
              </Group>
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
    <div ref={list} className="flex flex-col gap-4">
      <DndContext
        sensors={sensors}
        collisionDetection={scoped}
        measuring={MEASURING}
        accessibility={words}
        onDragStart={({ active }) => setInHand(String(active.id))}
        onDragCancel={({ active }) => letGo(active.id)}
        onDragEnd={({ active, over }) => {
          letGo(active.id)
          const drop = arrangeDrop(
            active.id,
            over?.id,
            places.map((place) => place.id),
            rowsOf,
          )
          if (drop?.kind === 'places') change((each) => orderPlaces(each, drop.order))
          else if (drop?.kind === 'rows')
            change((each) => orderItems(each, drop.place, wholeOrder(drop.place, drop.order)))
        }}
      >
        <SortableContext
          items={places.map((place) => placeDragId(place.id))}
          strategy={verticalListSortingStrategy}
        >
          {table ? (
            <TableOf value={table}>
              <ArrangeTable levels={table.levels} columns={table.columns}>
                {placeList}
              </ArrangeTable>
            </TableOf>
          ) : (
            <ul aria-label={t('library.edit.places')} className="flex flex-col gap-4">
              {placeList}
            </ul>
          )}
        </SortableContext>
        <DragOverlay
          dropAnimation={reduced ? null : DROP_ANIMATION}
          {...(heldPlace ? { modifiers: [underPointer] } : {})}
        >
          {heldRow && held?.kind === 'row' ? (
            <div className="layer">
              <EditRowFace item={heldRow} />
            </div>
          ) : heldPlace ? (
            <div className="flex min-h-12 items-center layer px-4 font-semibold">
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
      <ItemPicture picture={picture} size="row" />
      <span className="min-w-0 flex-1 font-semibold">{unbroken(item.name)}</span>
    </div>
  )
}
