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
import { Ellipsis, Trash2, type LucideIcon } from 'lucide-react'
import { useState, type ReactElement, type ReactNode } from 'react'
import { useRender } from '@base-ui/react/use-render'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { IconTile } from './IconTile'
import type { Paint } from './paint'
import { useDragSensors } from './lib/use-drag-sensors'
import { useSortableItem } from './lib/use-sortable-item'
import { ActionMenu } from './ActionMenu'
import { DragHandle } from './DragHandle'
import { placeIn, useDragWords } from './use-drag-words'
import { sayUndo } from './say'
import { Button } from './Button'
import { rowPlace, withGroupAt, withRowAt, withRowRemoved, type RowOrder } from './row-order'

export interface ReorderableRow {
  readonly key: string
  readonly title: string
  readonly detail?: string | undefined
  readonly link?: ReactElement | undefined
  readonly paint?: Paint | undefined
  readonly icon?: LucideIcon | undefined
}

export interface ReorderableGroup {
  readonly key: string
  readonly label: string
  readonly rows: readonly ReorderableRow[]
  readonly title?: string
  readonly head?: ReactNode
  readonly foot?: ReactNode
  readonly empty?: string
  readonly region?: string
  readonly onRemove?: () => void
}

function RowName({ title, detail, link }: Pick<ReorderableRow, 'title' | 'detail' | 'link'>) {
  const face = (
    <>
      <span className="line-clamp-2 font-medium text-pretty">{title}</span>
      {detail ? <span className="text-sm text-muted-foreground">{detail}</span> : null}
    </>
  )
  return useRender({
    defaultTagName: 'span',
    render: link,
    props: {
      className: cn(
        'flex min-h-11 min-w-0 flex-1 flex-col justify-center py-2',
        link &&
          'rounded-control after:absolute after:inset-0 after:rounded-control focus-visible:-outline-offset-3',
      ),
      children: face,
    },
  })
}

function Handle({
  label,
  handle,
}: {
  label: string
  handle: Pick<
    ReturnType<typeof useSortableItem>,
    'attributes' | 'listeners' | 'setActivatorNodeRef'
  >
}) {
  const { attributes, listeners, setActivatorNodeRef } = handle
  return <DragHandle label={label} ref={setActivatorNodeRef} {...attributes} {...listeners} />
}

function RowMenu({ title, onRemove }: { title: string; onRemove: () => void }) {
  const { t } = useTranslation('learn')
  const label = t('edit.doc.rowMenu', { title })
  return (
    <ActionMenu
      label={label}
      button={<Button tone="ghost" icon={Ellipsis} label={label} />}
      align="end"
      actions={[
        {
          key: 'remove',
          label: t('edit.order.remove'),
          icon: Trash2,
          destructive: true,
          onSelect: onRemove,
        },
      ]}
    />
  )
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
  const { t } = useTranslation('learn')
  const sortable = useSortableItem({ id: row.key })
  const { setNodeRef, style, isDragging } = sortable
  return (
    <li
      ref={setNodeRef}
      style={style}
      data-dragging={isDragging ? '' : undefined}
      className="group/row relative flex min-h-13 items-center gap-2 rounded-control transition-colors duration-quick ease-out hover:duration-0 has-[a:hover]:bg-muted/60 data-dragging:z-10 data-dragging:bg-card data-dragging:elevation-menu"
    >
      <span className="relative z-1 flex">
        <Handle label={t('edit.doc.drag', { title: row.title })} handle={sortable} />
      </span>
      {row.icon ? (
        <IconTile size="medium" icon={row.icon} paint={row.paint ?? 'plain'} />
      ) : (
        <IconTile size="medium" numeral={number} paint={row.paint ?? 'plain'} />
      )}
      <RowName title={row.title} detail={row.detail} link={row.link} />
      {onRemove ? (
        <span className="relative z-1 flex">
          <RowMenu title={row.title} onRemove={onRemove} />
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
        className="flex min-h-11 flex-col rounded-control data-over:ring-2 data-over:ring-primary/60"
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
  const { t } = useTranslation('learn')
  const sortable = useSortableItem({ id: groupId(group.key), disabled: !sorts })
  const { setNodeRef, style, isDragging } = sortable
  const Part = group.region ? 'section' : 'div'
  return (
    <Part
      ref={setNodeRef}
      aria-label={group.region}
      style={style}
      data-dragging={isDragging ? '' : undefined}
      className="card flex flex-col p-1 data-dragging:z-10 data-dragging:outline data-dragging:outline-border data-dragging:elevation-menu"
    >
      {sorts || group.head || group.title ? (
        <div className="flex items-center gap-2">
          {sorts ? (
            <Handle
              label={t('edit.doc.drag', { title: group.region ?? group.label })}
              handle={sortable}
            />
          ) : null}
          <div className={cn('min-w-0 flex-1', !sorts && 'ps-3')}>
            {group.title ? (
              <h2 className="flex min-h-11 items-center font-sans text-lg font-semibold">
                {group.title}
              </h2>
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
  groupKeyOf(active) === null || groupKeyOf(over) !== null

export function ReorderableList({
  groups,
  onChange,
  fixed = false,
}: {
  groups: readonly ReorderableGroup[]
  onChange: (order: RowOrder) => void
  fixed?: boolean
}) {
  const { t } = useTranslation('learn')
  const sensors = useDragSensors({ lands })
  const given: RowOrder = groups.map((group) => ({
    key: group.key,
    rows: group.rows.map((row) => row.key),
  }))
  const [dragged, setDragged] = useState<RowOrder | null>(null)
  const order = dragged ?? given
  const sortsGroups = groups.length > 1 && !fixed
  const rows = new Map(groups.flatMap((group) => group.rows.map((row) => [row.key, row])))
  const byKey = new Map(groups.map((group) => [group.key, group]))
  const words = useDragWords(
    (id) => {
      const moving = groupKeyOf(id)
      if (moving !== null) {
        const group = byKey.get(moving)
        const keys = order.map((each) => each.key)
        return group ? { name: group.region ?? group.label, ...placeIn(keys, moving) } : undefined
      }
      const row = rows.get(id)
      const within = order.find((each) => each.rows.includes(id))
      return row && within ? { name: row.title, ...placeIn(within.rows, id) } : undefined
    },
    (active, over) => (groupKeyOf(active) === null) === (groupKeyOf(over) === null),
  )
  const groupOf = (id: UniqueIdentifier): number => {
    const key = groupKeyOf(id) ?? String(id)
    const byGroup = order.findIndex((group) => group.key === key)
    return byGroup !== -1 ? byGroup : (rowPlace(order, key)?.group ?? -1)
  }
  const over = ({ active, over: target }: DragOverEvent) => {
    if (!target || groupKeyOf(active.id)) return
    const from = groupOf(active.id)
    const to = groupOf(target.id)
    if (from === -1 || to === -1 || from === to || fixed) return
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
      : to === -1 || (fixed && to !== groupOf(active.id))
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
    onChange(withRowRemoved(given, row.key))
    sayUndo(t('edit.order.removed', { title: row.title }), () => onChange(given))
  }
  const numbers = new Map(
    order
      .flatMap((group) => group.rows)
      .filter((key) => rows.get(key)?.icon === undefined)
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
                        onRemove={fixed ? undefined : () => remove(row)}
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
