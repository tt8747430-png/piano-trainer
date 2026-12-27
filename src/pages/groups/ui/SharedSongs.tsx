import { Link, useNavigate } from '@tanstack/react-router'
import { SearchX } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { entryTitles, pieceKey, useRepertoire, type Entry } from '@/entities/piece'
import { songLinkData, type SharedEntry } from '@/features/share'
import { useLocale } from '@/shared/i18n'
import { LAPTOP, matchesQuery, useMediaQuery } from '@/shared/lib'
import { keyShown, parseKey } from '@/shared/lib/music'
import { Group, Row, type RowAction, Said, SearchField } from '@/shared/ui'
import { SongTable } from '@/widgets/collection'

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
  const { t } = useTranslation('songs')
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
  const found = list.entries.filter((entry) => matchesQuery(namesOf(entry), query))
  const rows: ReactNode =
    found.length > 0 ? (
      <SongRows {...list} entries={found} />
    ) : (
      <Said quiet icon={SearchX} title={t('emptyQuery', { query: query.trim() })} />
    )
  return (
    <div className="flex flex-col gap-4">
      <SearchField
        value={query}
        onChange={onQuery}
        label={t('playlist.search')}
        hint={t('playlist.search')}
        screen={list.label}
      />
      {rows}
    </div>
  )
}

function SongRows({ label, entries, actionsOf }: SongsShown) {
  const { t } = useTranslation('songs')
  const locale = useLocale()
  const repertoire = useRepertoire()
  const navigate = useNavigate()
  const laptop = useMediaQuery(LAPTOP)
  const pieces = entries.flatMap((entry) => {
    const found = entry.kind === 'built-in' ? repertoire.entry(entry.id) : undefined
    return found && found.kind !== 'listing' ? [found] : []
  })
  if (laptop && entries.every((entry) => entry.kind === 'built-in'))
    return <SongTable label={label} entries={pieces} actionsOf={actionsOf} sorting={null} />
  return (
    <Group title={t('playlist.songCount', { count: entries.length })}>
      {entries.map((entry, index) => {
        if (entry.kind === 'built-in') {
          const piece = repertoire.entry(entry.id)
          if (!piece) return null
          const titles = entryTitles(piece, locale)
          return (
            <Row
              key={`${entry.id}-${index}`}
              as="link"
              title={titles.primary}
              detail={titles.secondary || undefined}
              value={keyShown(pieceKey(piece), locale)}
              render={<Link to="/songs/$pieceId" params={{ pieceId: piece.id }} />}
            />
          )
        }
        const key = parseKey(entry.song.music.key)
        return (
          <Row
            key={`own-${index}`}
            title={entry.song.title}
            value={key ? keyShown(key, locale) : undefined}
            onClick={() =>
              void songLinkData(entry.song).then((song) => {
                if (song) void navigate({ to: '/songs/shared', search: { song } })
              })
            }
          />
        )
      })}
    </Group>
  )
}
