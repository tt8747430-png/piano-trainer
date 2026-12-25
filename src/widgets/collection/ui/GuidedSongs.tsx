import { useTranslation } from 'react-i18next'
import type { Course } from '@/entities/course'
import { PieceLink, pieceById, type Entry } from '@/entities/piece'
import { Row } from '@/shared/ui'
import { PieceMark } from '@/entities/library'
import { useEntryFace } from './use-entry-face'

export const COURSE_SONGS = 'songs'

function GuidedSong({ entry }: { entry: Entry }) {
  const { face } = useEntryFace(entry)
  return (
    <li>
      <Row
        as="link"
        {...face}
        mark={<PieceMark entry={entry} />}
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
    <section aria-labelledby={COURSE_SONGS} className="flex flex-col gap-3">
      <h2 id={COURSE_SONGS} className="scroll-mt-20 font-sans text-xl leading-natural font-bold">
        {t('course.songs')}
      </h2>
      <ul className="flex flex-col rows-hairline overflow-hidden card lg:grid lg:grid-cols-[repeat(auto-fill,minmax(max(19rem,calc((100%-4.5rem)/4)),1fr))] lg:gap-x-6 lg:overflow-visible lg:rounded-none lg:ring-0 lg:bg-transparent lg:[&>li]:after:hidden lg:[&_[data-slot=row-chevron]]:hidden [&_a]:min-h-19 [&_a]:py-2 [&_a]:pl-3 lg:[&_a]:px-0 [&_[data-slot=row-tile]]:size-10 lg:[&_[data-slot=row-tile]]:size-11">
        {songs.map((piece) => (
          <GuidedSong key={piece.id} entry={piece} />
        ))}
      </ul>
    </section>
  )
}
