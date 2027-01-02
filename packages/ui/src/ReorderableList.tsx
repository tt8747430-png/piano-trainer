import {
  closestCorners,
  DndContext,
  useDroppable,
  type DragEndEvent,
  type DragOverEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { X } from 'lucide-react'
import { useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { useRender } from '@base-ui/react/use-render'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { IconTile } from './IconTile'
import type { Paint } from './paint'
import { useDragSensors } from './lib/use-drag-sensors'
import { unbroken } from './lib/unbroken'
import { useSortableItem } from './lib/use-sortable-item'
import { placeIn, useDragWords } from './use-drag-words'
import { useRowFocus } from './use-row-focus'
import { sayUndo, type WatchChanges } from './say'
import { Button } from './Button'
import { rowPlace, withGroupAt, withRowAt, withRowRemoved, type RowOrder } from './row-order'

export interface ReorderableRow {
  readonly key: string
  readonly title: string
  readonly detail?: string | undefined
  readonly link?: ReactElement | undefined
  readonly paint?: Paint | undefined
  readonly lead?: ReactNode
}

interface ReorderableGroup {
  readonly key: string
  readonly label: string
  readonly rows: readonly ReorderableRow[]
  readonly title?: string
  readonly head?: ReactNode
  readonly foot?: ReactNode
  readonly empty?: string
  readonly region?: string
}

function RowName({ title, detail, link }: Pick<ReorderableRow, 'title' | 'detail' | 'link'>) {
  const face = (
    <>
      <span className="line-clamp-2 font-medium text-pretty">{unbroken(title)}</span>
      {detail ? <span className="text-sm text-muted-foreground">{detail}</span> : null}
    </>
  )
  return useRender({
    defaultTagName: 'span',
    render: link,
    props: {
      ...(link ? { 'data-slot': 'row-main' } : {}),
      className: cn(
        'flex min-h-11 min-w-0 flex-1 flex-col justify-center py-2',
        link &&
          'rounded-control after:absolute after:inset-0 after:rounded-control focus-visible:-outline-offset-3',
      ),
      children: face,
    },
  })
}

function SortableRow({
  row,
  number,
  onRemove,
}: {
  row: ReorderableRow
  number: number
  onRemove: (() => void) | undefined
}) {
  const { t } = useTranslation('common')
  const { grip, setNodeRef, style, isDragging } = useSortableItem({ id: row.key })
  const rowFocus = useRowFocus()
  return (
    <li
      ref={setNodeRef}
      style={style}
      data-dragging={isDragging ? '' : undefined}
      className="group/row reacts-with-main relative isolate flex min-h-13 items-center gap-2 rounded-control data-dragging:z-raised data-dragging:layer"
    >
      <span className="relative z-raised flex">
        <Button label={t('drag.handle', { title: row.title })} {...grip} />
      </span>
      {row.lead ?? <IconTile size="small" numeral={number} paint={row.paint ?? 'plain'} />}
      <RowName title={row.title} detail={row.detail} link={row.link} />
      {onRemove ? (
        <span className="relative z-raised flex">
          <Button
            {...rowFocus}
            tone="ghost"
            icon={X}
            label={t('removeNamed', { title: row.title })}
            className="text-muted-foreground"
            onClick={onRemove}
          />
        </span>
      ) : null}
    </li>
  )
}

function GroupList({
  group,
  rows,
  children,
}: {
  group: ReorderableGroup
  rows: readonly string[]
  children: ReactNode
}) {
  const { setNodeRef, isOver } = useDroppable({ id: group.key })
  return (
    <SortableContext id={group.key} items={[...rows]} strategy={verticalListSortingStrategy}>
      <ol
        ref={setNodeRef}
        aria-label={group.label}
        data-over={isOver ? '' : undefined}
        className="flex min-h-11 flex-col rounded-control data-over:ring-2 data-over:ring-chosen-edge"
      >
        {children}
      </ol>
    </SortableContext>
  )
}

function SortableGroup({
  group,
  sortable: sorts,
  children,
}: {
  group: ReorderableGroup
  sortable: boolean
  children: ReactNode
}) {
  const { t } = useTranslation('common')
  const sortable = useSortableItem({ id: groupId(group.key), disabled: !sorts })
  const { setNodeRef, style, isDragging } = sortable
  const Part = group.region ? 'section' : 'div'
  return (
    <Part
      ref={setNodeRef}
      aria-label={group.region}
      style={style}
      data-dragging={isDragging ? '' : undefined}
      className="card flex flex-col p-1 data-dragging:z-raised data-dragging:layer"
    >
      {sorts || group.head || group.title ? (
        <div className="flex items-center gap-2">
          {sorts ? (
            <Button
              label={t('drag.handle', { title: group.region ?? group.label })}
              {...sortable.grip}
            />
          ) : null}
          <div className={cn('min-w-0 flex-1', !sorts && 'ps-3')}>
            {group.title ? (
              <h2 className="part-title flex min-h-11 items-center">{group.title}</h2>
            ) : null}
            {group.head}
          </div>
        </div>
      ) : null}
      <div className={cn('flex flex-col', sorts && 'ps-3 sm:ps-13')}>{children}</div>
    </Part>
  )
}

const groupId = (key: string) => `group:${key}`
const groupKeyOf = (id: UniqueIdentifier) =>
  String(id).startsWith('group:') ? String(id).slice('group:'.length) : null

const lands = (active: UniqueIdentifier, over: UniqueIdentifier): boolean =>
  (groupKeyOf(active) === null) === (groupKeyOf(over) === null)

export function ReorderableList({
  groups,
  onChange,
  ordersOnly = false,
  undoUntil,
}: {
  groups: readonly ReorderableGroup[]
  onChange: (order: RowOrder) => void
  ordersOnly?: boolean
  undoUntil?: WatchChanges | undefined
}) {
  const { t } = useTranslation('common')
  const sensors = useDragSensors({ lands })
  const given: RowOrder = groups.map((group) => ({
    key: group.key,
    rows: group.rows.map((row) => row.key),
  }))
  const latest = useRef({ given, onChange })
  useLayoutEffect(() => {
    latest.current = { given, onChange }
  })
  const [dragged, setDragged] = useState<RowOrder | null>(null)
  const order = dragged ?? given
  const sortsGroups = groups.length > 1 && !ordersOnly
  const rows = new Map(groups.flatMap((group) => group.rows.map((row) => [row.key, row])))
  const byKey = new Map(groups.map((group) => [group.key, group]))
  const words = useDragWords((id, carried) => {
    const moving = groupKeyOf(id)
    if (moving !== null) {
      const group = byKey.get(moving)
      const keys = order.map((each) => each.key)
      return group ? { name: group.region ?? group.label, ...placeIn(keys, moving) } : undefined
    }
    const list = byKey.get(id)
    if (list && carried !== undefined) {
      const others = order.find((each) => each.key === id)?.rows.filter((key) => key !== carried)
      return { name: list.label, ...placeIn([...(others ?? []), carried], carried) }
    }
    const row = rows.get(id)
    const within = order.find((each) => each.rows.includes(id))
    return row && within ? { name: row.title, ...placeIn(within.rows, id) } : undefined
  }, lands)
  const groupOf = (id: UniqueIdentifier): number => {
    const key = groupKeyOf(id) ?? String(id)
    const byGroup = order.findIndex((group) => group.key === key)
    return byGroup !== -1 ? byGroup : (rowPlace(order, key)?.group ?? -1)
  }
  const over = ({ active, over: target }: DragOverEvent) => {
    if (!target || groupKeyOf(active.id)) return
    const from = groupOf(active.id)
    const to = groupOf(target.id)
    if (from === -1 || to === -1 || from === to || ordersOnly) return
    const at = rowPlace(order, String(target.id))?.at ?? order[to]?.rows.length ?? 0
    setDragged(withRowAt(order, String(active.id), to, at))
  }
  const end = ({ active, over: target }: DragEndEvent) => {
    const now = order
    setDragged(null)
    if (!target) return
    const to = groupOf(target.id)
    const moving = groupKeyOf(active.id)
    const next = moving
      ? to === -1
        ? now
        : withGroupAt(now, moving, to)
      : to === -1 || (ordersOnly && to !== groupOf(active.id))
        ? now
        : withRowAt(
            now,
            String(active.id),
            to,
            rowPlace(now, String(target.id))?.at ?? now[to]?.rows.length ?? 0,
          )
    if (JSON.stringify(next) !== JSON.stringify(given)) onChange(next)
  }
  const remove = (row: ReorderableRow) => {
    const place = rowPlace(given, row.key)
    const group = place && given[place.group]?.key
    onChange(withRowRemoved(given, row.key))
    sayUndo(
      t('removed', { title: row.title }),
      () => {
        if (!place) return
        const to = latest.current.given.findIndex((each) => each.key === group)
        latest.current.onChange(withRowAt(latest.current.given, row.key, to, place.at))
      },
      undoUntil,
    )
  }
  const numbers = new Map(
    order
      .flatMap((group) => group.rows)
      .filter((key) => rows.get(key)?.lead === undefined)
      .map((key, at) => [key, at + 1]),
  )
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      accessibility={words}
      modifiers={[restrictToVerticalAxis]}
      onDragStart={() => setDragged(given)}
      onDragOver={over}
      onDragEnd={end}
      onDragCancel={() => setDragged(null)}
    >
      <SortableContext
        items={order.map((group) => groupId(group.key))}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex flex-col gap-6">
          {order.map(({ key, rows: keys }) => {
            const group = byKey.get(key)
            if (!group) return null
            return (
              <SortableGroup key={key} group={group} sortable={sortsGroups}>
                <GroupList group={group} rows={keys}>
                  {keys.length === 0 && group.empty ? (
                    <li className="flex min-h-11 items-center px-3 text-sm text-muted-foreground">
                      {group.empty}
                    </li>
                  ) : null}
                  {keys.map((rowKey) => {
                    const row = rows.get(rowKey)
                    if (!row) return null
                    return (
                      <SortableRow
                        key={rowKey}
                        row={row}
                        number={numbers.get(rowKey) ?? 0}
                        onRemove={ordersOnly ? undefined : () => remove(row)}
                      />
                    )
                  })}
                </GroupList>
                {group.foot}
              </SortableGroup>
            )
          })}
        </div>
      </SortableContext>
    </DndContext>
  )
}
