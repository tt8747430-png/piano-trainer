import { Link, useParams } from '@tanstack/react-router'
import { Play } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useRepertoire, type Piece } from '@/entities/piece'
import { PieceInversions } from '@/features/preferences'
import { loopParam } from '@/features/playback'
import { OPEN_PLAINLY } from '@/shared/lib'
import { opensOnPickup } from '@/shared/lib/music'
import { BackButton, NotFound, ScreenHeader } from '@/shared/ui'
import { ButtonLink, FabLink, FloatingActions } from '@piano/ui'
import { sectionIndex } from '../model/song-progress'
import { useSongLessons } from '../model/use-song-lessons'
import { SectionCard } from './SectionCard'
import { SectionLessonGroups } from './SectionLessonGroups'

function SectionView({ piece, section }: { piece: Piece; section: number }) {
  const { t } = useTranslation('piece')
  const { performance, headings, sections } = useSongLessons(piece)
  const lessons = sections[section]
  if (!lessons) return null
  const heading = headings[section] ?? ''
  return (
    <div className="flex flex-col gap-2 pb-4 lg:gap-4">
      <ScreenHeader
        column="until-laptop"
        title={t('learnSection.title', { section: heading })}
        back={<BackButton />}
      />
      <div className="page-column flex flex-col gap-4 lg:mx-0 lg:max-w-none lg:gap-5 lg:px-[calc(3.5rem-var(--gutter))] [&_.group\/row]:min-h-14 lg:[&_.group\/row>span:has([data-slot=row-title])]:flex-none lg:[&_[data-slot=row-chevron]]:hidden">
        <SectionCard
          heading={heading}
          lessons={lessons}
          pickup={opensOnPickup(performance.bars, performance.meter)}
        />
        <SectionLessonGroups piece={piece} performance={performance} lessons={lessons} />
      </div>
      <FloatingActions>
        <FabLink
          extended
          label={t('practise')}
          icon={Play}
          className="[&_svg]:fill-current"
          render={
            <Link
              to="/play/$pieceId"
              params={{ pieceId: piece.id }}
              search={{ loop: loopParam(lessons.bars) }}
              state={OPEN_PLAINLY}
            />
          }
        />
      </FloatingActions>
    </div>
  )
}

export function SectionPage() {
  const { t } = useTranslation('common')
  const { pieceId, section } = useParams({ strict: false })
  const piece = useRepertoire().piece(pieceId ?? '')
  const index = piece && section !== undefined ? sectionIndex(piece, section) : null
  if (!piece || index === null) {
    return (
      <NotFound>
        <ButtonLink render={<Link to="/songs" />}>{t('notFound.toSongs')}</ButtonLink>
      </NotFound>
    )
  }
  return (
    <PieceInversions pieceId={piece.id}>
      <SectionView key={`${piece.id} ${index}`} piece={piece} section={index} />
    </PieceInversions>
  )
}
