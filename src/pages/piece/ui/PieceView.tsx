import { useLocale, unbroken } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { Pencil } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  entryTitles,
  hasEditableOriginal,
  isDegreePiece,
  PieceFactLine,
  useSongEditing,
  type Piece,
} from '@/entities/piece'
import { pieceStepId } from '@/entities/step'
import { useSongFavourites } from '@/features/manage-items'
import { LearnedButton } from '@/features/progress'
import { writtenBarMarks } from '@/features/playback'
import { editsContent, useAccount } from '@/shared/lib/account'
import { useSettingsWindow } from '@/shared/lib'
import { opensOnPickup } from '@piano/music'
import { ButtonLink, FavouriteButton } from '@piano/ui'
import { PieceFirstPage } from '@/widgets/score-view'
import { useSongLessons } from '../model/use-song-lessons'
import { PieceAbout, ScaleLink } from './PieceAbout'
import { PieceByline } from './PieceByline'
import { PieceChords } from './PieceChords'
import { PieceHeader } from './PieceHeader'
import { PieceProgressions } from './PieceProgressions'
import { SectionRows } from './SectionRows'
import { SongDetails } from './SongDetails'
import { SongMore } from './SongMore'
import { SongSettingsWindow } from './SongSettingsWindow'
import { SongPlace } from './SongPlace'
import { YourPractice } from './YourPractice'

export function PieceView({ piece }: { piece: Piece }) {
  const { t } = useTranslation(['piece', 'songs'])
  const { performance, headings, sections } = useSongLessons(piece)
  const { account } = useAccount()
  const locale = useLocale()
  const step = pieceStepId(piece.id)
  const chart = isDegreePiece(piece) ? null : piece
  const editing = useSongEditing(piece.id)
  const editable = chart && editing ? { piece: chart, editing } : null
  const original =
    chart && !editable && editsContent(account) && hasEditableOriginal(piece.id) ? chart : null
  const details = <SongDetails piece={piece} editable={editable} original={original} />
  const marks = writtenBarMarks(performance)
  const pickup = opensOnPickup(performance.bars, performance.meter)
  const settings = useSettingsWindow()
  const favourites = useSongFavourites()
  return (
    <div className="flex flex-col gap-1 pb-24 lg:mx-auto lg:w-full lg:max-w-[55rem] lg:**:data-[slot=screen-bar]:mx-0 lg:**:data-[slot=screen-bar]:px-0 lg:**:data-[slot=screen-bar]:pt-0">
      <PieceHeader
        entry={piece}
        tools={
          <>
            <LearnedButton step={step} look="bar" />
            {piece.kind === 'study' ? null : (
              <FavouriteButton
                pressed={favourites.list.includes(piece.id)}
                onToggle={() => favourites.toggle(piece.id)}
                place="bar"
              />
            )}
          </>
        }
        titleOnPage
        settings={<SongMore piece={piece} onSettings={() => settings.onOpenChange(true)} />}
      />
      <div className="flex flex-col gap-4 lg:gap-5">
        <section
          aria-label={t('piece:song')}
          className="flex min-w-0 flex-col gap-4 landscape-phone:grid landscape-phone:grid-cols-2 landscape-phone:items-start lg:grid lg:grid-cols-[minmax(0,23.75rem)_minmax(0,1fr)] lg:items-end lg:gap-8"
        >
          <PieceFirstPage piece={piece} />
          <div className="flex min-w-0 flex-col gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <p
                  aria-hidden
                  className="min-w-0 font-sans text-3xl/[1.15] font-bold tracking-title text-balance wrap-break-word hyphens-long-words large-text:text-[7.5vw]/[1.15]"
                >
                  {unbroken(entryTitles(piece, locale).primary)}
                </p>
                <ButtonLink
                  variant="ghost"
                  size="icon"
                  className="shrink-0 docked text-foreground hover:bg-card"
                  aria-label={t('piece:editCredits')}
                  title={t('piece:editCredits')}
                  render={
                    <Link
                      to="/edit/$pieceId"
                      params={{ pieceId: piece.id }}
                      search={{ credits: true }}
                    />
                  }
                >
                  <Pencil aria-hidden className="size-4.5" />
                </ButtonLink>
              </div>
              <PieceByline piece={piece} />
            </div>
            <PieceFactLine
              piece={piece}
              keyLink={(key) => <ScaleLink entry={piece}>{key}</ScaleLink>}
            />
            <SongPlace piece={piece} marks={marks} pickup={pickup} />
            <PieceAbout entry={piece} />
          </div>
        </section>
        <PieceChords performance={performance}>
          <PieceProgressions piece={piece} />
        </PieceChords>
        {sections.length > 1 ? (
          <SectionRows
            piece={piece}
            headings={headings}
            sections={sections}
            marks={performance.bars}
            pickup={pickup}
          />
        ) : null}
        <div className="grid gap-6 xl:items-start xl:has-[>:nth-child(2)]:grid-cols-2">
          <YourPractice piece={piece} performance={performance} />
          {details}
        </div>
      </div>
      <SongSettingsWindow piece={piece} {...settings} />
    </div>
  )
}
