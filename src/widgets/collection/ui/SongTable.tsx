import { ArrowDown, ArrowUp } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { PieceLink, type Entry } from '@/entities/piece'
import { CheckMark, menuOf, MoreMenu, type RowAction } from '@/shared/ui'
import { PieceMark, type LibrarySort, type SortDirection } from '@/entities/library'
import { cn } from '@/shared/lib'
import { useEntryFace } from './use-entry-face'
import { useSongStanding } from './use-song-status'

const COLUMNS =
  'grid grid-cols-[minmax(0,1fr)_8rem_9.5rem_2.75rem] items-center gap-3 pr-2 pl-3 xl:gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_8rem_9.5rem_2.75rem]'
const COMPOSER = 'hidden'

export interface TableSelect {
  readonly chosen: (id: Entry['id']) => boolean
  readonly toggle: (id: Entry['id']) => void
}

export interface TableSorting {
  readonly sort: LibrarySort
  readonly direction: SortDirection
  readonly onSort: (sort: LibrarySort) => void
  readonly onDirection: (direction: SortDirection) => void
  readonly menu: ReactNode
}

const HEADING = 'text-footnote font-semibold text-muted-foreground'

function Heading({
  label,
  by,
  sorting,
  className,
}: {
  label: string
  by: LibrarySort
  sorting: TableSorting | null
  className?: string
}) {
  if (!sorting)
    return (
      <span role="columnheader" className={cn(HEADING, className)}>
        {label}
      </span>
    )
  const current = sorting.sort === by
  const Arrow = sorting.direction === 'ascending' ? ArrowUp : ArrowDown
  return (
    <span
      role="columnheader"
      aria-sort={current ? sorting.direction : undefined}
      className={cn('min-w-0', className)}
    >
      <button
        type="button"
        onClick={() =>
          current
            ? sorting.onDirection(sorting.direction === 'ascending' ? 'descending' : 'ascending')
            : sorting.onSort(by)
        }
        className={cn(
          HEADING,
          'flex min-h-10 max-w-full items-center gap-1 rounded-control text-left hover:text-foreground pointer-coarse:min-h-11',
          current && 'text-foreground',
        )}
      >
        <span className="truncate">{label}</span>
        {current ? <Arrow aria-hidden className="size-3.5 shrink-0" /> : null}
      </button>
    </span>
  )
}

function SongName({ title, credit }: { title: string; credit: string }) {
  return (
    <span className="flex min-w-0 flex-col">
      <span className="line-clamp-2 text-subhead/[1.3] font-semibold break-words">{title}</span>
      {credit ? (
        <span className="truncate text-footnote text-muted-foreground xl:hidden">{credit}</span>
      ) : null}
    </span>
  )
}

function SongTableRow({
  entry,
  actions,
  select,
}: {
  entry: Entry
  actions: readonly RowAction[]
  select: TableSelect | undefined
}) {
  const { t } = useTranslation(['common', 'songs'])
  const { face, composer, keyIs } = useEntryFace(entry, {
    key: true,
    chords: false,
    progress: false,
  })
  const { status, when } = useSongStanding(entry)
  const credit = [keyIs, composer].filter(Boolean).join(' · ')
  return (
    <div
      role="row"
      className={`${COLUMNS} min-h-15 border-b border-border has-[a:hover]:bg-muted/60`}
    >
      <span role="cell" className="min-w-0">
        {select ? (
          <button
            type="button"
            role="checkbox"
            aria-checked={select.chosen(entry.id)}
            aria-label={face.title}
            onClick={() => select.toggle(entry.id)}
            className="flex min-h-10 pointer-coarse:min-h-11 w-full min-w-0 items-center gap-3 rounded-control xl:gap-4 text-left text-foreground [&_[data-slot=row-tile]]:size-10 [&_[data-slot=row-tile]]:rounded-thumb"
          >
            <CheckMark checked={select.chosen(entry.id)} />
            <PieceMark entry={entry} />
            <SongName title={face.title} credit={credit} />
          </button>
        ) : (
          <PieceLink
            entry={entry}
            className="flex min-h-10 pointer-coarse:min-h-11 min-w-0 items-center gap-3 rounded-control xl:gap-4 text-foreground [&_[data-slot=row-tile]]:size-10 [&_[data-slot=row-tile]]:rounded-thumb"
          >
            <PieceMark entry={entry} />
            <SongName title={face.title} credit={credit} />
          </PieceLink>
        )}
      </span>
      <span
        role="cell"
        className={`${COMPOSER} min-w-0 text-subhead text-muted-foreground xl:flex`}
      >
        {composer ? <span className="truncate">{composer}</span> : null}
        {keyIs ? (
          <span className="shrink-0 whitespace-pre">{composer ? ` · ${keyIs}` : keyIs}</span>
        ) : null}
      </span>
      <span role="cell" className="truncate text-subhead text-muted-foreground tabular-nums">
        {status}
      </span>
      <span role="cell" className="truncate text-subhead text-muted-foreground">
        {when ?? <span aria-label={t('songs:row.notPlayed')}>—</span>}
      </span>
      <span role="cell" className="flex justify-end">
        {select ? null : (
          <MoreMenu
            on="row"
            label={t('library.moreOf', { name: face.title })}
            actions={menuOf(actions)}
          />
        )}
      </span>
    </div>
  )
}

export function SongTable({
  label,
  entries,
  actionsOf,
  sorting,
  select,
}: {
  label: string
  entries: readonly Entry[]
  actionsOf: (entry: Entry) => readonly RowAction[]
  sorting: TableSorting | null
  select?: TableSelect | undefined
}) {
  const { t } = useTranslation('songs')
  return (
    <div role="table" aria-label={label} className="border-t border-border">
      <div role="row" className={`${COLUMNS} h-10 border-b border-border`}>
        <Heading label={t('table.title')} by="title" sorting={sorting} />
        <Heading
          label={t('table.composerKey')}
          by="composer"
          sorting={sorting}
          className={`${COMPOSER} xl:block`}
        />
        <span role="columnheader" className={HEADING}>
          {t('table.progress')}
        </span>
        <Heading label={t('sort.played')} by="played" sorting={sorting} />
        <span
          role="columnheader"
          aria-hidden={sorting ? undefined : true}
          className="flex justify-end"
        >
          {sorting?.menu}
        </span>
      </div>
      {entries.map((entry) => (
        <SongTableRow key={entry.id} entry={entry} actions={actionsOf(entry)} select={select} />
      ))}
    </div>
  )
}
