import { useId } from 'react'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { entryTitles, factsOf, PieceLink, useRepertoire, type Entry } from '@/entities/piece'
import { useProgress, isLearned } from '@/entities/progress'
import { pieceStepId } from '@/entities/step'
import { useLocale } from '@/shared/i18n'
import { printedBarNumber, barsCounted } from '@/shared/lib/music'
import { SectionHead, SeeAll } from '@/shared/ui'
import { PieceShelfCover } from '@/widgets/item-head'

const SHOWN = 8

export function AllSongsShelf({ songs }: { songs: readonly Entry[] }) {
  const { t } = useTranslation('songs')
  const songsAllId = useId()
  const locale = useLocale()
  const plays = useProgress((state) => state.songs)
  const learned = useProgress((state) => state.learned)
  const repertoire = useRepertoire()
  if (songs.length === 0) return null
  const barsOf = (id: string) => {
    const piece = repertoire.piece(id)
    return piece ? factsOf(piece).bars : []
  }
  return (
    <section aria-labelledby={songsAllId} className="flex flex-col gap-3">
      <SectionHead id={songsAllId} title={t('all.title')}>
        <SeeAll label={t('all.seeAll')} render={<Link to="/songs/all" />} />
      </SectionHead>
      <ul className="-mx-gutter -my-1.5 flex snap-x snap-mandatory scroll-px-gutter gap-3 overflow-x-auto px-gutter py-1.5 scrollbar-none">
        {songs.slice(0, SHOWN).map((entry) => {
          const play = plays[entry.id]
          const done = isLearned(learned, pieceStepId(entry.id))
          const partway = !done && play !== undefined && play.at > 0
          return (
            <li key={entry.id} className="w-33 flex-none snap-start">
              <PieceLink
                entry={entry}
                className="flex flex-col gap-2 rounded-thumb text-foreground focus-visible:outline-offset-2"
              >
                <PieceShelfCover entry={entry} />
                <span className="line-clamp-2 text-subhead leading-tight font-semibold">
                  {entryTitles(entry, locale).primary}
                </span>
                {partway ? (
                  <span aria-hidden className="block h-0.75 rounded-pill bg-muted">
                    <span
                      className="block h-full rounded-pill bg-played"
                      style={{ width: `${Math.round((play.at / play.bars) * 100)}%` }}
                    />
                  </span>
                ) : null}
                <span className="-mt-0.5 text-footnote text-muted-foreground">
                  {done
                    ? t('all.learned')
                    : partway
                      ? t('continue.bar', {
                          bar: printedBarNumber(barsOf(entry.id), play.at, play.pickup),
                          total: barsCounted(play.bars, play.pickup),
                        })
                      : t('row.notStarted')}
                </span>
              </PieceLink>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
