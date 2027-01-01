import { useNavigate } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { entryTitles, useRepertoire, type Entry, type SharedSong } from '@/entities/piece'
import { pieceOfShared, songLinkData, type SharedEntry } from '@/features/share'
import { LAPTOP, queryMatcher, useMediaQuery, useLocale } from '@piano/ui/lib'
import { Button, Group, Row, type RowAction, say, SearchBox, StatusMessage } from '@piano/ui'
import { SongRow, SongTable, useEntryFace } from '@/widgets/collection'
import { PieceCover } from '@/entities/library'

const SEARCHED_FROM = 10

interface SongsShown {
  readonly label: string
  readonly entries: readonly SharedEntry[]
  readonly actionsOf: (entry: Entry) => readonly RowAction[]
}

export function SharedSongs({
  query,
  onQuery,
  ...list
}: SongsShown & { query: string; onQuery: (query: string) => void }) {
  const { t } = useTranslation(['songs', 'common'])
  const locale = useLocale()
  const repertoire = useRepertoire()
  if (list.entries.length <= SEARCHED_FROM) return <SongRows {...list} />
  const namesOf = (entry: SharedEntry): readonly string[] => {
    if (entry.kind === 'own') return [entry.song.title]
    const piece = repertoire.entry(entry.id)
    if (!piece) return []
    const { primary, secondary } = entryTitles(piece, locale)
    return [primary, secondary ?? '']
  }
  const found = list.entries.filter(queryMatcher(list.entries, namesOf, query))
  const rows: ReactNode =
    found.length > 0 ? (
      <SongRows {...list} entries={found} />
    ) : (
      <StatusMessage
        kind="no-match"
        title={t('emptyQuery', { query: query.trim() })}
        action={
          <Button tone="outline" onClick={() => onQuery('')} size="large">
            {t('common:clearSearch')}
          </Button>
        }
      />
    )
  return (
    <div className="flex flex-col gap-4">
      <SearchBox
        value={query}
        onChange={onQuery}
        label={t('playlist.search')}
        screen={list.label}
      />
      {rows}
    </div>
  )
}

function SongRows({ label, entries, actionsOf }: SongsShown) {
  const { t } = useTranslation('songs')
  const repertoire = useRepertoire()
  const laptop = useMediaQuery(LAPTOP)
  const pieces = entries.flatMap((entry) => {
    const found = entry.kind === 'built-in' ? repertoire.entry(entry.id) : undefined
    return found ? [found] : []
  })
  if (laptop && entries.every((entry) => entry.kind === 'built-in'))
    return <SongTable label={label} entries={pieces} actionsOf={actionsOf} sorting={null} />
  return (
    <Group list title={t('playlist.songCount', { count: entries.length })}>
      {entries.map((entry, index) => {
        if (entry.kind === 'own') return <SharedSongRow key={`own-${index}`} song={entry.song} />
        const piece = repertoire.entry(entry.id)
        return piece ? (
          <SongRow key={`${entry.id}-${index}`} entry={piece} actions={actionsOf(piece)} />
        ) : null
      })}
    </Group>
  )
}

function SharedSongRow({ song }: { song: SharedSong }) {
  const { t } = useTranslation('piece')
  const navigate = useNavigate()
  const piece = pieceOfShared(song)
  const { face } = useEntryFace(piece)
  return (
    <li className="min-w-0">
      <Row
        {...face}
        size="place"
        lead={<PieceCover entry={piece} size="card" />}
        onClick={() =>
          void songLinkData(song).then((data) => {
            if (data) void navigate({ to: '/songs/shared', search: { song: data } })
            else say(t('shareTooLong'))
          })
        }
      />
    </li>
  )
}
