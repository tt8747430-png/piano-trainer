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
import { useDragSensors } from './lib/use-drag-sensors'
import { useSortableItem } from './lib/use-sortable-item'
import { ActionMenu } from './ActionMenu'
import { DragHandle } from './DragHandle'
import { placeIn, useDragWords } from './use-drag-words'
import { sayUndo } from './say'
import { Button } from './primitives/button'
import { rowPlace, withGroupAt, withRowAt, withRowRemoved, type RowOrder } from './row-order'

export interface ReorderableRow {
  readonly key: string
  readonly title: string
  readonly detail?: string | undefined
  readonly link?: ReactElement | undefined
  readonly paint?: string | undefined
  readonly icon?: LucideIcon | undefined
}

export interface ReorderableGroup {
  readonly key: string
  readonly label: string
  readonly rows: readonly ReorderableRow[]
  readonly head?: ReactNode
  readonly foot?: ReactNode
  readonly empty?: string
  readonly region?: string
  readonly onRemove?: () => void
}

function RowName({ title, detail, link }: Pick<ReorderableRow, 'title' | 'detail' | 'link'>) {
  const face = (
    <>
      <span className="line-clamp-2 font-semibold text-pretty">{title}</span>
      {detail ? <span className="text-sm text-muted-foreground">{detail}</span> : null}
    </>
  )
  return useRender({
    defaultTagName: 'span',
    render: link,
    props: {
      className: `flex min-h-11 min-w-0 flex-1 flex-col justify-center py-2${link ? ' hover:underline' : ''}`,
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
      button={
        <Button variant="ghost" size="icon" className="shrink-0" aria-label={label} title={label}>
          <Ellipsis aria-hidden />
        </Button>
      }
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
  const Icon = row.icon
  return (
    <li
      ref={setNodeRef}
      style={style}
      data-dragging={isDragging ? '' : undefined}
      className="group/row relative flex min-h-16 items-center gap-2 bg-card py-1 pr-1 first:rounded-t-card last:rounded-b-card data-dragging:z-10 data-dragging:rounded-control data-dragging:shadow-lg"
    >
      <Handle label={t('edit.doc.drag', { title: row.title })} handle={sortable} />
      <span
        aria-hidden
        className={cn(
          'grid size-10 shrink-0 place-items-center rounded-full font-semibold tabular-nums',
          row.paint ?? 'bg-muted text-muted-foreground',
          Icon && 'rounded-control',
        )}
      >
        {Icon ? <Icon className="size-5" strokeWidth={1.75} /> : number}
      </span>
      <RowName title={row.title} detail={row.detail} link={row.link} />
      {onRemove ? <RowMenu title={row.title} onRemove={onRemove} /> : null}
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
        className="flex min-h-16 flex-col rows-hairline card transition-colors duration-quick hover:duration-0 ease-out data-over:ring-2 data-over:ring-primary/60"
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
  children: (handle: ReactNode) => ReactNode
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
      className="flex flex-col gap-2 rounded-control data-dragging:z-10 data-dragging:bg-background data-dragging:shadow-lg"
    >
      {children(
        sorts ? (
          <Handle
            label={t('edit.doc.drag', { title: group.region ?? group.label })}
            handle={sortable}
          />
        ) : null,
      )}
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
  const firsts = order.map((_, g) =>
    order.slice(0, g).reduce((sum, each) => sum + each.rows.length, 0),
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
        {order.map(({ key, rows: keys }, g) => {
          const group = byKey.get(key)
          if (!group) return null
          return (
            <SortableGroup key={key} group={group} sortable={sortsGroups}>
              {(handle) => (
                <>
                  {handle || group.head ? (
                    <div className="flex items-end gap-1">
                      {handle}
                      <div className="min-w-0 flex-1">{group.head}</div>
                    </div>
                  ) : null}
                  <GroupList group={group} rows={keys}>
                    {keys.length === 0 && group.empty ? (
                      <li className="flex min-h-16 items-center px-4 text-sm text-muted-foreground">
                        {group.empty}
                      </li>
                    ) : null}
                    {keys.map((rowKey, at) => {
                      const row = rows.get(rowKey)
                      if (!row) return null
                      return (
                        <SortableRow
                          key={rowKey}
                          row={row}
                          number={(firsts[g] ?? 0) + at + 1}
                          onRemove={fixed ? undefined : () => remove(row)}
                        />
                      )
                    })}
                  </GroupList>
                  {group.foot}
                </>
              )}
            </SortableGroup>
          )
        })}
      </SortableContext>
    </DndContext>
  )
}
