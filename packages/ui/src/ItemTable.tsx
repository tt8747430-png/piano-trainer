import { useRender } from '@base-ui/react/use-render'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { useRef, type MouseEvent, type ReactElement, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ButtonPlaceContext } from './button-place'
import { Checkbox } from './Checkbox'
import { cn } from './lib/cn'
import { FoldChevron } from './Chevron'
import type { Fold } from './Group'

export interface ItemColumn<Item, By extends string = string> {
  readonly id: string
  readonly label: string
  readonly width?: string
  readonly sort?: By
  readonly wideOnly?: boolean
  readonly cell: (item: Item) => ReactNode
}

interface ItemTableGroup<Item> {
  readonly id: string
  readonly name?: string
  readonly count?: number
  readonly fold?: Fold
  readonly action?: ReactNode
  readonly rows: readonly Item[]
  readonly empty?: string
}

export interface TableSorting<By extends string = string> {
  readonly by: By | null
  readonly direction: 'ascending' | 'descending'
  readonly onSort: (by: By, direction: 'ascending' | 'descending') => void
}

const HEAD =
  'sticky top-screen-bar z-under-dock h-11 bg-background px-3 text-start text-sm font-semibold text-muted-foreground line-b'
const CELL = 'h-15 px-3 py-2 text-start align-middle text-sm font-normal text-muted-foreground'
const WHOLE_ROW =
  'flex min-h-11 w-full min-w-0 items-center gap-3 rounded-control text-start text-foreground no-underline after:absolute after:inset-0 focus-visible:-outline-offset-3'

function ColumnHead<By extends string>({
  label,
  by,
  sorting,
  className,
}: {
  label: string
  by: By | undefined
  sorting: TableSorting<By> | undefined
  className: string | undefined
}) {
  if (!sorting || by === undefined)
    return (
      <th scope="col" className={cn(HEAD, className)}>
        {label}
      </th>
    )
  const way = sorting.by === by ? sorting.direction : undefined
  const Arrow = way === 'descending' ? ArrowDown : ArrowUp
  return (
    <th scope="col" aria-sort={way} className={cn(HEAD, className)}>
      <button
        type="button"
        onClick={() => sorting.onSort(by, way === 'ascending' ? 'descending' : 'ascending')}
        className={cn(
          '-mx-2 flex min-h-11 max-w-[calc(100%+--spacing(4))] items-center gap-1 rounded-control px-2 text-start reacts hover:text-foreground',
          way && 'text-foreground',
        )}
      >
        <span className="truncate">{label}</span>
        {way ? <Arrow aria-hidden className="size-4 shrink-0" /> : null}
      </button>
    </th>
  )
}

function WholeRowLink({ render, children }: { render: ReactElement; children: ReactNode }) {
  return useRender({ render, props: { className: WHOLE_ROW, children } })
}

export function ItemTable<Item extends { readonly id: string }, By extends string = string>({
  label,
  columns,
  groups,
  nameOf,
  rowLink,
  sorting,
  selection,
  rowActions,
  pointedAction,
  headAction,
}: {
  label: string
  columns: readonly ItemColumn<Item, By>[]
  groups: readonly ItemTableGroup<Item>[]
  nameOf: (item: Item) => string
  rowLink: (item: Item) => ReactElement
  sorting?: TableSorting<By>
  selection?: {
    readonly has: (id: Item['id']) => boolean
    readonly choose: (ids: readonly Item['id'][], on: boolean) => void
  }
  rowActions?: (item: Item) => ReactNode
  pointedAction?: (item: Item) => ReactNode
  headAction?: ReactNode
}) {
  const { t } = useTranslation('common')
  const lastPicked = useRef<Item['id'] | null>(null)
  const rowsOf = ({ fold, rows }: ItemTableGroup<Item>) => (fold && !fold.open ? [] : rows)
  const pick = (event: MouseEvent, { id }: Item) => {
    const ids = groups.flatMap(rowsOf).map((row) => row.id)
    const from = event.shiftKey ? ids.findIndex((each) => each === lastPicked.current) : -1
    const to = ids.indexOf(id)
    lastPicked.current = id
    selection?.choose(
      from === -1 ? [id] : ids.slice(Math.min(from, to), Math.max(from, to) + 1),
      !selection.has(id),
    )
  }
  const shown = (column: ItemColumn<Item, By>) => {
    if (column.wideOnly) return 'hidden @4xl/table:table-cell'
    return column === columns[0] ? undefined : 'hidden @xl/table:table-cell'
  }
  return (
    <div className="@container/table">
      <table aria-label={label} className="w-full table-fixed border-collapse">
        <thead>
          <tr>
            {columns.map((column) => (
              <ColumnHead
                key={column.id}
                label={column.label}
                by={column.sort}
                sorting={sorting}
                className={cn(column.width, shown(column))}
              />
            ))}
            {rowActions ? (
              <th scope="col" className={cn(HEAD, pointedAction ? 'w-40' : 'w-28', 'px-0')}>
                <span className="sr-only">{t('more')}</span>
                {headAction ? (
                  <ButtonPlaceContext value="row">
                    <span className="flex justify-end">{headAction}</span>
                  </ButtonPlaceContext>
                ) : null}
              </th>
            ) : null}
          </tr>
        </thead>
        {groups.map((group) => (
          <tbody key={group.id}>
            {group.name === undefined ? null : (
              <tr>
                <th scope="rowgroup" className="px-3 pt-3 text-start">
                  <GroupName name={group.name} count={group.count} fold={group.fold} />
                </th>
                {columns.slice(1).map((column) => (
                  <td key={column.id} className={shown(column)} />
                ))}
                {rowActions ? (
                  <td className="pt-3">
                    <span className="flex justify-end">{group.action}</span>
                  </td>
                ) : null}
              </tr>
            )}
            {group.empty && group.rows.length === 0 && group.fold?.open !== false ? (
              <tr>
                <td
                  colSpan={columns.length + (rowActions ? 1 : 0)}
                  className="px-3 py-2 text-sm text-muted-foreground"
                >
                  {group.empty}
                </td>
              </tr>
            ) : null}
            {rowsOf(group).map((item) => (
              <tr key={item.id} className="group/row relative not-last:line-b reacts">
                {columns.map((column, at) =>
                  at === 0 ? (
                    <th key={column.id} scope="row" className={cn(CELL, shown(column))}>
                      {selection ? (
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={selection.has(item.id)}
                          aria-label={nameOf(item)}
                          onClick={(event) => pick(event, item)}
                          className={WHOLE_ROW}
                        >
                          <Checkbox picture checked={selection.has(item.id)} />
                          {column.cell(item)}
                        </button>
                      ) : (
                        <WholeRowLink render={rowLink(item)}>{column.cell(item)}</WholeRowLink>
                      )}
                    </th>
                  ) : (
                    <td key={column.id} className={cn(CELL, shown(column))}>
                      {column.cell(item)}
                    </td>
                  ),
                )}
                {rowActions ? (
                  <td className={cn(CELL, 'relative px-0')}>
                    <ButtonPlaceContext value="row">
                      <span className="flex items-center justify-end gap-1">
                        {selection || !pointedAction ? null : (
                          <span className="opacity-0 transition-opacity duration-quick ease-out group-hover/row:opacity-100 has-data-playing:opacity-100 focus-within:opacity-100 not-any-pointer-fine:hidden">
                            {pointedAction(item)}
                          </span>
                        )}
                        {selection ? null : rowActions(item)}
                      </span>
                    </ButtonPlaceContext>
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  )
}

function GroupName({
  name,
  count,
  fold,
}: {
  name: string
  count: number | undefined
  fold: Fold | undefined
}) {
  const words = (
    <>
      <span className="text-base font-semibold text-foreground">{name}</span>
      {count === undefined ? null : (
        <span className="text-sm font-normal text-muted-foreground tabular-nums">{count}</span>
      )}
    </>
  )
  if (!fold) return <span className="flex items-center gap-2">{words}</span>
  return (
    <button
      type="button"
      aria-expanded={fold.open}
      onClick={() => fold.toggle()}
      className="group/fold flex min-h-11 cursor-pointer items-center gap-1 rounded-control"
    >
      {words}
      <FoldChevron />
    </button>
  )
}
