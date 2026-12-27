import { useRender } from '@base-ui/react/use-render'
import { ChevronDown } from 'lucide-react'
import { useFold } from '@/features/preferences'
import { type CSSProperties, type ReactNode, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@piano/ui/lib'
import { unbroken } from '@/shared/lib'
import { HeartToggle, menuOf, MoreMenu } from '@piano/ui'
import {
  type LibraryItem,
  type ShownSection,
  libraryFoldId,
  type LibraryKind,
  type PracticeLibraryView,
} from '@/features/manage-items'
import { LibraryTile } from './LibraryTile'
import { SortButton } from './SortButton'
import { spanOf } from './span-of'

export interface TableColumns {
  readonly name: string
  readonly second: string
  readonly third?: string
  readonly shares: readonly [number, number, number]
}

type PracticeSort = PracticeLibraryView['sort']

export interface PracticeSorting {
  readonly sort: PracticeSort
  readonly onSort: (sort: PracticeSort) => void
}

const LEAST_THIRD = 112

function widths(shares: TableColumns['shares']) {
  const total = shares[0] + shares[1] + shares[2]
  const part = (share: number) => `(100cqw - 208px) * ${share / total}`
  return {
    name: `calc(72px + ${part(shares[0])})`,
    third: `max(${LEAST_THIRD}px, 28px + ${part(shares[2])})`,
  }
}

const CELL = 'px-3 text-start align-middle'
const HEAD_CELL = 'px-3 pt-6 pb-3 text-start align-bottom leading-4 font-semibold line-b'

function NameCell({ item, still }: { item: LibraryItem; still: boolean }) {
  return useRender({
    render: still ? <div /> : item.link,
    props: {
      className: cn(
        'flex min-h-10 min-w-0 items-center gap-4 rounded-control focus-visible:-outline-offset-3',
        !still && 'after:absolute after:inset-0',
      ),
      children: (
        <>
          <LibraryTile small picture={item.picture} />
          <span className="line-clamp-2 min-w-0 text-subhead/[1.3] font-semibold wrap-break-word text-foreground">
            {unbroken(item.name)}
          </span>
        </>
      ),
    },
  })
}

function HeadCell({
  label,
  by,
  sorting,
  className,
}: {
  label: string
  by: PracticeSort
  sorting: PracticeSorting | undefined
  className?: string
}) {
  const current = sorting?.sort === by
  return (
    <th
      scope="col"
      aria-sort={current ? 'ascending' : undefined}
      className={cn(HEAD_CELL, sorting && 'pt-3 pb-0', className)}
    >
      {sorting ? (
        <SortButton
          label={label}
          way={current ? 'ascending' : null}
          onSort={() => sorting.onSort(current ? 'group' : by)}
        />
      ) : (
        label
      )}
    </th>
  )
}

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
      <th scope="colgroup" colSpan={span} className="pt-2 text-start">
        <span className="flex items-center">
          <button
            type="button"
            aria-expanded={!shut}
            onClick={onToggle}
            className="-mx-1 flex min-h-10 items-center gap-2 rounded-control px-1 text-base font-bold text-foreground transition-colors hover:text-foreground/80"
          >
            <ChevronDown
              aria-hidden
              className={cn(
                'size-4 text-muted-foreground transition-transform duration-quick',
                shut && '-rotate-90',
              )}
            />
            {name}
            <span className="text-sm font-normal text-muted-foreground tabular-nums">{count}</span>
            {mark ? (
              <span className="text-sm font-normal text-muted-foreground">· {mark}</span>
            ) : null}
          </button>
          {action ? <span className="-my-0.5 ms-auto flex items-center">{action}</span> : null}
        </span>
      </th>
    </tr>
  )
}

export function ItemRow({
  item,
  levels,
  columns,
  trailing,
  arrange,
}: {
  item: LibraryItem
  levels: boolean
  columns: TableColumns
  trailing: ReactNode
  arrange?: { node: Ref<HTMLTableRowElement>; style: CSSProperties; lifted: boolean }
}) {
  const { t } = useTranslation('common')
  return (
    <tr
      ref={arrange?.node}
      style={arrange?.style}
      className={cn(
        'relative h-14 shadow-[inset_0_-1px_0_var(--color-hairline)] transition-colors',
        arrange ? 'bg-background' : 'hover:bg-muted/60',
        arrange?.lifted && 'opacity-0',
      )}
    >
      <th scope="row" className={cn(CELL, 'font-normal')}>
        <NameCell item={item} still={arrange !== undefined} />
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
        <span className="flex items-center justify-end gap-1">{trailing}</span>
      </td>
    </tr>
  )
}

function SectionRows({
  section,
  levels,
  columns,
  foldId,
}: {
  section: ShownSection
  levels: boolean
  columns: TableColumns
  foldId: string
}) {
  const { t } = useTranslation(['practice', 'common'])
  const fold = useFold(foldId)
  const shut = !fold.open
  return (
    <tbody>
      <FoldHeadRow
        span={spanOf(levels, columns)}
        name={section.name}
        count={section.items.length}
        shut={shut}
        onToggle={fold.toggle}
      />
      {shut
        ? null
        : section.items.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              levels={levels}
              columns={columns}
              trailing={
                <>
                  {item.trailing}
                  <FavouriteHeart item={item} />
                  <MoreMenu
                    on="row"
                    label={t('common:library.moreOf', { name: item.name })}
                    actions={menuOf(item.actions)}
                  />
                </>
              }
            />
          ))}
    </tbody>
  )
}

export function LibraryTable({
  kind,
  sections,
  levels,
  columns,
  sorting,
}: {
  kind: LibraryKind
  sections: readonly ShownSection[]
  levels: boolean
  columns: TableColumns
  sorting: PracticeSorting
}) {
  return (
    <TableFrame levels={levels} columns={columns} sorting={sorting}>
      {sections.map((section) => (
        <SectionRows
          key={section.id}
          section={section}
          levels={levels}
          columns={columns}
          foldId={libraryFoldId(kind, section.id)}
        />
      ))}
    </TableFrame>
  )
}

export function TableFrame({
  levels,
  columns,
  sorting,
  children,
}: {
  levels: boolean
  columns: TableColumns
  sorting?: PracticeSorting
  children: ReactNode
}) {
  const { t } = useTranslation(['practice', 'common'])
  const width = widths(columns.shares)
  return (
    <div className="@container">
      <table className="w-full table-fixed border-collapse">
        <caption className="sr-only">{t('practice:library.rows')}</caption>
        <colgroup>
          <col style={{ width: width.name }} />
          <col />
          {levels || columns.third ? <col style={{ width: width.third }} /> : null}
          <col className="w-23" />
        </colgroup>
        <thead className="text-footnote text-muted-foreground">
          <tr>
            <HeadCell label={columns.name} by="name" sorting={sorting} className="ps-[4.25rem]" />
            <th scope="col" className={HEAD_CELL}>
              {columns.second}
            </th>
            {levels ? (
              <HeadCell label={t('practice:library.table.level')} by="level" sorting={sorting} />
            ) : columns.third ? (
              <th scope="col" className={HEAD_CELL}>
                {columns.third}
              </th>
            ) : null}
            <th scope="col" className={HEAD_CELL}>
              <span className="sr-only">{t('practice:library.table.actions')}</span>
            </th>
          </tr>
        </thead>
        {children}
      </table>
    </div>
  )
}

function FavouriteHeart({ item }: { item: LibraryItem }) {
  const favourite = item.actions.find((action) => action.key === 'favourite')
  if (!favourite) return null
  return (
    <HeartToggle
      pressed={item.favourite}
      label={favourite.label}
      onToggle={() => favourite.onSelect()}
    />
  )
}
