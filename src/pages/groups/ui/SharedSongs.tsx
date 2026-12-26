import { Link, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { entryTitles, pieceKey, useRepertoire, type Entry } from '@/entities/piece'
import { songLinkData, type SharedEntry } from '@/features/share'
import { useLocale } from '@/shared/i18n'
import { LAPTOP, useMediaQuery } from '@/shared/lib'
import { keyShown, parseKey } from '@/shared/lib/music'
import { Group, Row, type RowAction } from '@/shared/ui'
import { SongTable } from '@/widgets/collection'

export function SharedSongs({
  label,
  entries,
  actionsOf,
}: {
  label: string
  entries: readonly SharedEntry[]
  actionsOf: (entry: Entry) => readonly RowAction[]
}) {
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
    return <SongTable label={label} entries={pieces} actionsOf={actionsOf} sort={null} />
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
