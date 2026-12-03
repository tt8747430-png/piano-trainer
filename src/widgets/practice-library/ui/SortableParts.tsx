import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useContext, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useFold } from '@/features/fold-section'
import { cn } from '@/shared/lib'
import { DragHandle, FoldSection } from '@/shared/ui'
import type { LibraryItem } from '../model/library-view'
import { TableOf } from './arrange-table'
import { LibraryRow } from './LibraryRow'
import { FoldHeadRow, ItemRow } from './LibraryTable'
import { spanOf } from './span-of'

/**
 * A place in Edit, as it reads (the board's): its fold head with its count, its More and its
 * handle at the head's end, its rows in their card under it; its box moves aside while another is
 * dragged, and in hand its slot stays empty.
 */
export function SortablePlace({
  id,
  label,
  name,
  count,
  mark,
  menu,
  foldId,
  children,
}: {
  id: string
  /** Its fold's place in Settings, shared with the library as it reads. */
  foldId: string
  label: string
  name: string
  count: number
  /** After its count: Hidden, for a place hidden from the library. */
  mark: string | undefined
  menu: ReactNode
  children: ReactNode
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })
  const fold = useFold(foldId)
  const shut = !fold.open
  const table = useContext(TableOf)
  const style = { transform: CSS.Translate.toString(transform), transition }
  if (table)
    return (
      <tbody ref={setNodeRef} style={style} className={cn(isDragging && 'opacity-0')}>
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
              <DragHandle label={label} ref={setActivatorNodeRef} {...attributes} {...listeners} />
              {/* over the rows' handles, the More's room kept */}
              <span aria-hidden className="w-12" />
            </>
          }
        />
        {shut ? null : children}
      </tbody>
    )
  return (
    <li ref={setNodeRef} style={style} className={cn('min-w-0', isDragging && 'opacity-0')}>
      <FoldSection
        title={name}
        count={count}
        mark={mark}
        fold={fold}
        className="gap-3 pt-1.5"
        action={
          <span className="-my-2.5 me-1 flex items-center">
            {menu}
            <DragHandle label={label} ref={setActivatorNodeRef} {...attributes} {...listeners} />
          </span>
        }
      >
        {children}
      </FoldSection>
    </li>
  )
}

/** A row in Edit: its face as it reads, its handle where its heart stood, so nothing moves. */
export function SortableRow({ id, item }: { id: string; item: LibraryItem }) {
  const { t } = useTranslation('practice')
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })
  const table = useContext(TableOf)
  const handle = (
    <DragHandle
      label={t('library.edit.moveRow', { name: item.name })}
      ref={setActivatorNodeRef}
      {...attributes}
      {...listeners}
    />
  )
  const arrange = {
    node: setNodeRef,
    style: { transform: CSS.Translate.toString(transform), transition },
    lifted: isDragging,
  }
  if (table)
    return (
      <ItemRow
        item={item}
        levels={table.levels}
        columns={table.columns}
        arrange={arrange}
        // where the heart stood, the More's room kept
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
