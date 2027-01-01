import { useLocale, unbroken, SLOT_HOOK } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { Pencil } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  asChartPiece,
  entryTitles,
  hasEditableOriginal,
  isDegreePiece,
  PieceFactLine,
  useSongEditing,
  type ChartPiece,
  type Piece,
} from '@/entities/piece'
import { useOriginalDraft, type ContentDraft } from '@/features/edit-score'
import { pieceStepId } from '@/entities/step'
import { useSongFavourites } from '@/features/manage-items'
import { editsContent, useAccount } from '@/shared/lib/account'
import { useSettingsWindow } from '@/shared/lib'
import { opensOnPickup } from '@piano/music'
import { FavouriteButton, Button, ScreenHeader } from '@piano/ui'
import { SongOpening } from '@/widgets/score-view'
import { useSongLessons } from '../model/use-song-lessons'
import { PieceAbout, ScaleLink } from './PieceAbout'
import { PieceByline } from './PieceByline'
import { PieceChords } from './PieceChords'
import { PieceProgressions } from './PieceProgressions'
import { SongSections } from './SongSections'
import { SongDetails } from './SongDetails'
import { SongMore } from './SongMore'
import { SongSettingsWindow } from './SongSettingsWindow'
import { SongPlace } from './SongPlace'
import { LatestRuns } from '@/widgets/practice-days'
import { PlayedLoops } from './PlayedLoops'
import { YourPractice } from './YourPractice'

export function PieceView({ piece }: { piece: Piece }) {
  const { account } = useAccount()
  const editing = useSongEditing(piece.id)
  return !isDegreePiece(piece) &&
    !editing &&
    editsContent(account) &&
    hasEditableOriginal(piece.id) ? (
    <OriginalView piece={piece} />
  ) : (
    <SongView piece={piece} draft={null} />
  )
}

function OriginalView({ piece }: { piece: ChartPiece }) {
  return <SongView piece={piece} draft={useOriginalDraft(piece)} />
}

function SongView({ piece, draft }: { piece: Piece; draft: ContentDraft<ChartPiece> | null }) {
  const { t } = useTranslation(['piece', 'songs'])
  const { performance, headings, sections } = useSongLessons(piece)
  const locale = useLocale()
  const step = pieceStepId(piece.id)
  const marks = performance.bars
  const pickup = opensOnPickup(performance.bars, performance.meter)
  const settings = useSettingsWindow()
  const favourites = useSongFavourites()
  return (
    <div className="flex flex-col gap-1 pb-24 print:pb-0 lg:mx-auto lg:w-full lg:max-w-[55rem]">
      <ScreenHeader
        title={entryTitles(piece, locale).primary}
        back
        column="of-page"
        tools={
          piece.kind === 'study' ? undefined : <FavouriteButton {...favourites.of(piece.id)} />
        }
        titleStyle="on-page"
        settings={<SongMore piece={piece} onSettings={() => settings.onOpenChange(true)} />}
      />
      <div className="flex flex-col gap-4 landscape-phone:grid landscape-phone:grid-cols-2 landscape-phone:items-start lg:grid lg:grid-cols-[minmax(0,23.75rem)_minmax(0,1fr)] lg:items-start lg:gap-8">
        <div className="min-w-0 lg:sticky lg:top-[calc(var(--screen-bar,0px)+--spacing(2))] short-window:static">
          <SongOpening
            pieceId={piece.id}
            song={{
              title: entryTitles(piece, locale).primary,
              music: isDegreePiece(piece) ? asChartPiece(piece) : piece,
            }}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-4 lg:gap-6">
          <section aria-label={t('piece:song')} className="flex min-w-0 flex-col gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <p
                  {...SLOT_HOOK.on('printed-title')}
                  aria-hidden
                  className="min-w-0 text-3xl/tight font-semibold tracking-title text-balance wrap-break-word hyphens-long-words large-text:text-[min(var(--text-2xl),10vw)]/tight"
                >
                  {unbroken(entryTitles(piece, locale).primary)}
                </p>
                <Button
                  tone="outline"
                  className="shrink-0"
                  render={
                    <Link
                      to="/edit/$pieceId"
                      params={{ pieceId: piece.id }}
                      search={{ credits: true }}
                    />
                  }
                  label={t('piece:editCredits')}
                  icon={Pencil}
                />
              </div>
              <PieceByline piece={piece} />
            </div>
            <PieceFactLine
              piece={piece}
              keyLink={(key) => <ScaleLink entry={piece}>{key}</ScaleLink>}
            />
            <SongPlace piece={piece} marks={marks} pickup={pickup} />
            <PieceAbout entry={piece} />
          </section>
          <YourPractice piece={piece} step={step} performance={performance} />
          <PlayedLoops piece={piece} performance={performance} />
          <LatestRuns path={`/play/${piece.id}`} level="section" />
          <PieceChords performance={performance}>
            <PieceProgressions piece={piece} />
          </PieceChords>
          {sections.length > 1 ? (
            <SongSections
              piece={piece}
              headings={headings}
              sections={sections}
              marks={marks}
              pickup={pickup}
            />
          ) : null}
          <SongDetails piece={piece} draft={draft} />
        </div>
      </div>
      <SongSettingsWindow piece={piece} draft={draft} {...settings} />
    </div>
  )
}
