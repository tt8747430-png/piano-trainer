import { Link } from '@tanstack/react-router'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { archivedSongs, PieceCover, useLibraryLayout } from '@/entities/library'
import { entryTitles, useRepertoire } from '@/entities/piece'
import { isLearned, useProgress } from '@/entities/progress'
import { pieceStepId } from '@/entities/step'
import { useFold } from '@/features/preferences'
import { daySaid, useNow } from '@/shared/lib'
import { Group, Row } from '@piano/ui'
import { useLocale } from '@piano/ui/lib'
import { restedSongs } from '../model/rested-songs'

export function SongsToReplay() {
  const { t } = useTranslation('practice')
  const locale = useLocale()
  const now = useNow()
  const fold = useFold('practice.songs')
  const repertoire = useRepertoire()
  const { archive } = useLibraryLayout()
  const plays = useProgress((state) => state.songs)
  const learned = useProgress((state) => state.learned)
  const rested = useMemo(() => {
    const archived = new Set<string>(
      archive.flatMap((entry) => (entry.kind === 'song' ? [entry.id] : archivedSongs(entry))),
    )
    return restedSongs(
      repertoire.songs.map(({ id }) => id).filter((id) => !archived.has(id)),
      plays,
      (id) => isLearned(learned, pieceStepId(id)),
      now,
    )
  }, [archive, repertoire, plays, learned, now])
  if (rested.length === 0) return null
  return (
    <Group
      level="section"
      surface="bare"
      title={t('replay.title')}
      info={t('replay.info')}
      fold={fold}
    >
      <Group list surface="columns">
        {rested.map(({ id, last }) => {
          const entry = repertoire.entry(id)
          return entry ? (
            <li key={id} className="min-w-0">
              <Row
                as="link"
                size="place"
                lead={<PieceCover entry={entry} size="row" />}
                title={entryTitles(entry, locale).primary}
                detail={t('replay.last', { day: daySaid(last, locale, now, false) })}
                render={<Link to="/play/$pieceId" params={{ pieceId: id }} />}
              />
            </li>
          ) : null
        })}
      </Group>
    </Group>
  )
}
