import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { entryTitles, PieceLink, type Entry } from '@/entities/piece'
import { ActionMenu, ItemTable, menuOf, type RowAction } from '@piano/ui'
import { PieceCover, type LibrarySort, type SortDirection } from '@/entities/library'
import { unbroken, useLocale } from '@piano/ui/lib'
import { useEntryFace } from './use-entry-face'
import { useSongStanding } from './use-song-status'

const FACTS = { key: true, chords: false, progress: false } as const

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

function SongName({ entry }: { entry: Entry }) {
  const { face, composer, keyIs } = useEntryFace(entry, FACTS)
  const credit = [keyIs, composer].filter(Boolean).join(' · ')
  return (
    <>
      <PieceCover entry={entry} size="table" />
      <span className="flex min-w-0 flex-col">
        <span className="line-clamp-2 text-sm/[1.3] font-semibold break-words">{face.title}</span>
        {credit ? (
          <span className="truncate text-sm text-muted-foreground @4xl/table:hidden">{credit}</span>
        ) : null}
      </span>
    </>
  )
}

function SongCredit({ entry }: { entry: Entry }) {
  const { composer, keyIs } = useEntryFace(entry, FACTS)
  return (
    <span className="flex min-w-0">
      {composer ? <span className="truncate">{composer}</span> : null}
      {keyIs ? (
        <span className="shrink-0 whitespace-pre">{composer ? ` · ${keyIs}` : keyIs}</span>
      ) : null}
    </span>
  )
}

function SongProgress({ entry }: { entry: Entry }) {
  return <span className="block truncate tabular-nums">{useSongStanding(entry).status}</span>
}

function SongPlayed({ entry }: { entry: Entry }) {
  const { t } = useTranslation('songs')
  const { when } = useSongStanding(entry)
  return (
    <span className="block truncate">{when ?? <span aria-label={t('row.notPlayed')}>—</span>}</span>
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
  const { t } = useTranslation(['songs', 'common'])
  const locale = useLocale()
  const nameOf = (entry: Entry) => unbroken(entryTitles(entry, locale).primary)
  return (
    <div className="relative">
      {sorting?.menu ? <div className="absolute end-0 top-0">{sorting.menu}</div> : null}
      <ItemTable<Entry, LibrarySort>
        label={label}
        columns={[
          {
            id: 'title',
            label: t('songs:table.title'),
            sort: 'title',
            cell: (entry) => <SongName entry={entry} />,
          },
          {
            id: 'composer',
            label: t('songs:table.composerKey'),
            sort: 'composer',
            wideOnly: true,
            cell: (entry) => <SongCredit entry={entry} />,
          },
          {
            id: 'progress',
            label: t('songs:table.progress'),
            width: 'w-36',
            cell: (entry) => <SongProgress entry={entry} />,
          },
          {
            id: 'played',
            label: t('songs:sort.playedColumn'),
            width: 'w-40',
            sort: 'played',
            cell: (entry) => <SongPlayed entry={entry} />,
          },
        ]}
        groups={[{ id: 'songs', rows: entries }]}
        nameOf={nameOf}
        rowLink={(entry) => <PieceLink entry={entry} />}
        {...(sorting
          ? {
              sorting: {
                by: sorting.sort,
                direction: sorting.direction,
                onSort: (by, direction) =>
                  by === sorting.sort ? sorting.onDirection(direction) : sorting.onSort(by),
              },
            }
          : {})}
        {...(select ? { selection: { has: select.chosen, toggle: select.toggle } } : {})}
        rowActions={(entry) => (
          <ActionMenu
            label={t('common:library.moreOf', { name: nameOf(entry) })}
            actions={menuOf(actionsOf(entry))}
          />
        )}
      />
    </div>
  )
}
