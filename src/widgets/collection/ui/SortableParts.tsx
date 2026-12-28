import { useContext, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useFold } from '@/features/preferences'
import { cn, useSortableItem } from '@piano/ui/lib'
import { Group, Button } from '@piano/ui'
import { type LibraryItem } from '@/features/manage-items'
import { PLACE_HOOK } from '../model/arrange-dnd'
import { TableOf } from './arrange-table'
import { LibraryRow } from './LibraryRow'
import { ArrangedRow, FoldHeadRow } from './ArrangeTable'
import { spanOf } from './span-of'

export function SortablePlace({
  id,
  place,
  label,
  name,
  count,
  mark,
  menu,
  foldId,
  children,
}: {
  id: string
  place: string
  foldId: string
  label: string
  name: string
  count: number
  mark: string | undefined
  menu: ReactNode
  children: ReactNode
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, style, isDragging } =
    useSortableItem({ id })
  const fold = useFold(foldId)
  const shut = !fold.open
  const table = useContext(TableOf)
  if (table)
    return (
      <tbody
        {...PLACE_HOOK.on(place)}
        ref={setNodeRef}
        style={style}
        className={cn(isDragging && 'opacity-0')}
      >
        <FoldHeadRow
          span={spanOf(table.levels, table.columns)}
          name={name}
          count={count}
          mark={mark}
          shut={shut}
          onToggle={fold.toggle}
          action={
            <>
              {menu}
              <Button
                drags
                label={label}
                ref={setActivatorNodeRef}
                {...attributes}
                {...listeners}
              />
              <span aria-hidden className="w-11" />
            </>
          }
        />
        {shut ? null : children}
      </tbody>
    )
  return (
    <li
      {...PLACE_HOOK.on(place)}
      ref={setNodeRef}
      style={style}
      className={cn('min-w-0', isDragging && 'opacity-0')}
    >
      <Group
        level="section"
        surface="bare"
        title={name}
        count={mark ? `${count} · ${mark}` : count}
        fold={fold}
        action={
          <span className="-my-2.5 me-1 flex items-center">
            {menu}
            <Button drags label={label} ref={setActivatorNodeRef} {...attributes} {...listeners} />
          </span>
        }
      >
        {children}
      </Group>
    </li>
  )
}

export function SortableRow({ id, item }: { id: string; item: LibraryItem }) {
  const { t } = useTranslation('practice')
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, style, isDragging } =
    useSortableItem({ id })
  const table = useContext(TableOf)
  const handle = (
    <Button
      drags
      label={t('library.edit.moveRow', { name: item.name })}
      ref={setActivatorNodeRef}
      {...attributes}
      {...listeners}
    />
  )
  const arrange = {
    node: setNodeRef,
    style: style,
    lifted: isDragging,
  }
  if (table)
    return (
      <ArrangedRow
        item={item}
        levels={table.levels}
        columns={table.columns}
        {...arrange}
        trailing={
          <>
            {handle}
            <span aria-hidden className="w-11" />
          </>
        }
      />
    )
  return <LibraryRow item={item} arrange={{ ...arrange, handle }} />
}
