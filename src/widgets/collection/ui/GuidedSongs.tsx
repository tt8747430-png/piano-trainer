import { useTranslation } from 'react-i18next'
import type { Course } from '@/entities/course'
import { PieceLink, pieceById, type Entry } from '@/entities/piece'
import { Group, Row } from '@piano/ui'
import { PieceCover } from '@/entities/library'
import { useEntryFace } from './use-entry-face'

export const COURSE_SONGS = 'songs'

function GuidedSong({ entry }: { entry: Entry }) {
  const { face } = useEntryFace(entry)
  return (
    <li>
      <Row
        as="link"
        {...face}
        mark={<PieceCover entry={entry} size="row" />}
        render={<PieceLink entry={entry} />}
      />
    </li>
  )
}

export function GuidedSongs({ course }: { course: Course }) {
  const { t } = useTranslation('learn')
  const songs = course.songs.flatMap((songId) => {
    const piece = pieceById(songId)
    return piece ? [piece] : []
  })
  if (songs.length === 0) return null
  return (
    <section id={COURSE_SONGS} className="scroll-mt-20">
      <Group list level="section" surface="columns" title={t('course.songs')}>
        {songs.map((piece) => (
          <GuidedSong key={piece.id} entry={piece} />
        ))}
      </Group>
    </section>
  )
}
