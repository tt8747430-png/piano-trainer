import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { PieceLink, type Entry } from '@/entities/piece'
import { CheckMark, menuOf, MoreMenu, type RowAction } from '@/shared/ui'
import { PieceMark } from '@/entities/library'
import { unbroken } from '@/shared/lib'
import { useEntryFace } from './use-entry-face'
import { useSongStanding } from './use-song-status'

const COLUMNS =
  'grid grid-cols-[minmax(0,1fr)_8.75rem_10rem_2.75rem] items-center gap-4 pr-2 pl-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_8rem_9.5rem_2.75rem]'
const COMPOSER = 'hidden'

export interface TableSelect {
  readonly chosen: (id: Entry['id']) => boolean
  readonly toggle: (id: Entry['id']) => void
}

function SongName({ title, credit }: { title: string; credit: string }) {
  return (
    <span className="flex min-w-0 flex-col">
      <span className="line-clamp-2 text-subhead/[1.3] font-semibold break-words">
        {unbroken(title)}
      </span>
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
            className="flex min-h-10 pointer-coarse:min-h-11 w-full min-w-0 items-center gap-4 rounded-control text-left text-foreground [&_[data-slot=row-tile]]:size-10 [&_[data-slot=row-tile]]:rounded-thumb"
          >
            <CheckMark checked={select.chosen(entry.id)} />
            <PieceMark entry={entry} />
            <SongName title={face.title} credit={credit} />
          </button>
        ) : (
          <PieceLink
            entry={entry}
            className="flex min-h-10 pointer-coarse:min-h-11 min-w-0 items-center gap-4 rounded-control text-foreground [&_[data-slot=row-tile]]:size-10 [&_[data-slot=row-tile]]:rounded-thumb"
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
  sort,
  select,
}: {
  label: string
  entries: readonly Entry[]
  actionsOf: (entry: Entry) => readonly RowAction[]
  sort: ReactNode
  select?: TableSelect | undefined
}) {
  const { t } = useTranslation('songs')
  const head = 'text-footnote font-semibold text-muted-foreground'
  return (
    <div role="table" aria-label={label} className="border-t border-border">
      <div role="row" className={`${COLUMNS} h-10 border-b border-border`}>
        <span role="columnheader" className={head}>
          {t('table.title')}
        </span>
        <span role="columnheader" className={`${COMPOSER} ${head} xl:block`}>
          {t('table.composerKey')}
        </span>
        <span role="columnheader" className={head}>
          {t('table.progress')}
        </span>
        <span role="columnheader" className="flex">
          {sort}
        </span>
        <span role="columnheader" aria-hidden />
      </div>
      {entries.map((entry) => (
        <SongTableRow key={entry.id} entry={entry} actions={actionsOf(entry)} select={select} />
      ))}
    </div>
  )
}
