import { ItemPicture } from '@piano/ui/music'
import { ChevronDown } from 'lucide-react'
import type { CSSProperties, ReactNode, Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, unbroken } from '@piano/ui/lib'
import { type LibraryItem } from '@/features/manage-items'
import { columnWidths, type TableColumns } from './table-columns'

const CELL = 'px-3 text-start align-middle'
const HEAD_CELL = 'h-11 px-3 text-start text-sm font-semibold line-b'

export function FoldHeadRow({
  span,
  name,
  count,
  mark,
  shut,
  onToggle,
  action,
}: {
  span: number
  name: string
  count: number
  mark?: string | undefined
  shut: boolean
  onToggle: () => void
  action?: ReactNode
}) {
  return (
    <tr>
      <th scope="colgroup" colSpan={span} className="ps-3 pt-3 text-start">
        <span className="flex items-center">
          <button
            type="button"
            aria-expanded={!shut}
            onClick={onToggle}
            className="flex min-h-11 items-center gap-2 rounded-control text-base font-semibold text-foreground"
          >
            {name}
            <span className="text-sm font-normal text-muted-foreground tabular-nums">{count}</span>
            {mark ? (
              <span className="text-sm font-normal text-muted-foreground">· {mark}</span>
            ) : null}
            <ChevronDown
              aria-hidden
              className={cn(
                'size-4 text-muted-foreground transition-transform duration-quick ease-out',
                !shut && 'rotate-180',
              )}
            />
          </button>
          {action ? <span className="ms-auto flex items-center">{action}</span> : null}
        </span>
      </th>
    </tr>
  )
}

export function ArrangedRow({
  item,
  levels,
  columns,
  trailing,
  node,
  style,
  lifted,
}: {
  item: LibraryItem
  levels: boolean
  columns: TableColumns
  trailing: ReactNode
  node: Ref<HTMLTableRowElement>
  style: CSSProperties
  lifted: boolean
}) {
  const { t } = useTranslation('common')
  return (
    <tr
      ref={node}
      style={style}
      className={cn('relative h-15 bg-background line-b', lifted && 'opacity-0')}
    >
      <th scope="row" className={cn(CELL, 'font-normal')}>
        <div className="flex min-h-11 min-w-0 items-center gap-3">
          <ItemPicture picture={item.picture} size="table" />
          <span className="line-clamp-2 min-w-0 text-sm/[1.3] font-semibold wrap-break-word text-foreground">
            {unbroken(item.name)}
          </span>
        </div>
      </th>
      <td className={cn(CELL, 'text-sm/[1.3] text-muted-foreground')}>
        <span className="line-clamp-2 wrap-break-word">
          {unbroken(item.extra ?? item.detail ?? '')}
        </span>
      </td>
      {levels ? (
        <td className={cn(CELL, 'truncate text-sm text-muted-foreground')}>
          {item.stage ? t(`stage.${item.stage}`) : null}
        </td>
      ) : columns.third ? (
        <td className={cn(CELL, 'truncate text-sm text-muted-foreground')}>{item.third}</td>
      ) : null}
      <td className={cn(CELL, 'relative px-0')}>
        <span className="flex items-center justify-end">{trailing}</span>
      </td>
    </tr>
  )
}

export function ArrangeTable({
  levels,
  columns,
  children,
}: {
  levels: boolean
  columns: TableColumns
  children: ReactNode
}) {
  const { t } = useTranslation('practice')
  const third = levels ? t('library.table.level') : columns.third
  return (
    <div className="@container" style={columnWidths(columns.shares)}>
      <table aria-label={t('library.rows')} className="w-full table-fixed border-collapse">
        <thead className="text-sm text-muted-foreground">
          <tr>
            <th scope="col" className={cn(HEAD_CELL, 'w-(--name-width)')}>
              {columns.name}
            </th>
            <th scope="col" className={HEAD_CELL}>
              {columns.second}
            </th>
            {third ? (
              <th scope="col" className={cn(HEAD_CELL, 'w-(--third-width)')}>
                {third}
              </th>
            ) : null}
            <th scope="col" className={cn(HEAD_CELL, 'w-28')}>
              <span className="sr-only">{t('library.table.actions')}</span>
            </th>
          </tr>
        </thead>
        {children}
      </table>
    </div>
  )
}
