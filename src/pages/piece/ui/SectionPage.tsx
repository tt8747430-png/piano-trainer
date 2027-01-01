import { Link, useParams } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useBarRangeText, useRepertoire, type Piece } from '@/entities/piece'
import { PieceInversions } from '@/features/preferences'
import { loopParam } from '@/features/playback'
import { OPEN_PLAINLY } from '@/shared/lib'
import { opensOnPickup } from '@piano/music'
import { ScreenHeader, Toolbar, StatusMessage, Button, PlayButton } from '@piano/ui'
import { sectionIndex } from '../model/section-index'
import { useSongLessons } from '../model/use-song-lessons'
import { SectionCard } from './SectionCard'
import { SectionLessonGroups } from './SectionLessonGroups'

function SectionView({ piece, section }: { piece: Piece; section: number }) {
  const { t } = useTranslation('piece')
  const { performance, headings, sections } = useSongLessons(piece)
  const barsText = useBarRangeText()
  const lessons = sections[section]
  if (!lessons) return null
  const pickup = opensOnPickup(performance.bars, performance.meter)
  const heading = headings[section] || barsText(lessons.bars, pickup, performance.bars)
  return (
    <div className="flex flex-col gap-2 pb-4 lg:gap-4">
      <ScreenHeader
        column="until-laptop"
        title={t('learnSection.title', { section: heading })}
        back
      />
      <div className="page-column flex flex-col gap-4 lg:mx-0 lg:max-w-none lg:gap-6">
        <SectionCard lessons={lessons} pickup={pickup} marks={performance.bars} />
        <SectionLessonGroups piece={piece} performance={performance} lessons={lessons} />
      </div>
      <Toolbar at="page" label={t('practise')}>
        <PlayButton
          label={t('practise')}
          render={
            <Link
              to="/play/$pieceId"
              params={{ pieceId: piece.id }}
              search={{ loop: loopParam(lessons.bars) }}
              state={OPEN_PLAINLY}
            />
          }
        />
      </Toolbar>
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
      <StatusMessage
        look="screen"
        kind="missing"
        action={
          <Button tone="outline" size="large" render={<Link to="/songs" />}>
            {t('notFound.toSongs')}
          </Button>
        }
      />
    )
  }
  return (
    <PieceInversions pieceId={piece.id}>
      <SectionView key={`${piece.id} ${index}`} piece={piece} section={index} />
    </PieceInversions>
  )
}
