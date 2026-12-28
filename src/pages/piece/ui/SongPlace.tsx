import { Link } from '@tanstack/react-router'
import { Play } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Piece } from '@/entities/piece'
import { selectSongPlay, useProgress } from '@/entities/progress'
import { cn } from '@piano/ui/lib'
import { OPEN_PLAINLY } from '@/shared/lib'
import { printedBarNumber, barsCounted, type BarMarks } from '@piano/music'
import { ButtonLink } from '@piano/ui'

export function SongPlace({
  piece,
  marks,
  pickup,
}: {
  piece: Piece
  marks: readonly BarMarks[]
  pickup: boolean
}) {
  const { t } = useTranslation('piece')
  const bars = marks.length
  const play = useProgress(selectSongPlay(piece.id))
  if (bars === 0) return null
  if (!play)
    return (
      <div className="flex">
        <ButtonLink
          size="lg"
          className="min-w-0 flex-1 [&_svg]:size-4.5"
          render={<Link to="/play/$pieceId" params={{ pieceId: piece.id }} state={OPEN_PLAINLY} />}
        >
          <Play aria-hidden className="fill-current" />
          {t('practise')}
        </ButtonLink>
      </div>
    )
  const played = new Set(
    play.played.filter((bar) => bar < bars).map((bar) => (pickup ? Math.max(bar, 1) : bar)),
  )
  const first = pickup ? 1 : 0
  const goesOn = play.at > 0 && play.at < bars
  const minutes = Math.round(play.seconds / 60)
  const from = (bar: number) => (
    <Link
      to="/play/$pieceId"
      params={{ pieceId: piece.id }}
      search={{ bar }}
      state={OPEN_PLAINLY}
    />
  )
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2.5">
        {goesOn ? (
          <ButtonLink
            size="lg"
            className="min-w-0 flex-1 [&_svg]:size-4.5"
            render={from(play.at + 1)}
          >
            <Play aria-hidden className="fill-current" />
            {t('place.continue', { bar: printedBarNumber(marks, play.at, pickup) })}
          </ButtonLink>
        ) : null}
        <ButtonLink
          size="lg"
          variant={goesOn ? 'ghost' : 'default'}
          className={cn(
            'min-w-0',
            goesOn
              ? 'flex-none bg-muted hover:bg-muted hover:brightness-95'
              : 'flex-1 [&_svg]:size-4.5',
          )}
          render={from(1)}
        >
          {goesOn ? null : <Play aria-hidden className="fill-current" />}
          {t('place.start')}
        </ButtonLink>
      </div>
      <div
        role="img"
        aria-label={
          goesOn
            ? t('place.said', {
                played: played.size,
                total: barsCounted(bars, pickup),
                next: printedBarNumber(marks, play.at, pickup),
              })
            : t('place.saidAll', { played: played.size, total: barsCounted(bars, pickup) })
        }
        className="flex flex-col gap-1.5"
      >
        <div className={cn('flex', bars > 32 ? 'gap-px' : 'gap-[3px]')}>
          {Array.from({ length: bars - first }, (_, k) => k + first).map((bar) => (
            <span
              key={bar}
              className={cn(
                'h-3.5 min-w-0 flex-1 rounded-inner',
                goesOn && bar === Math.max(play.at, first)
                  ? 'bg-card shadow-[inset_0_0_0_2px_var(--color-tint-orange-solid)]'
                  : played.has(bar)
                    ? 'bg-tint-orange-solid'
                    : 'bg-muted',
              )}
            />
          ))}
        </div>
        <p className="flex justify-between gap-2 text-sm text-muted-foreground tabular-nums">
          <span>{t('place.first')}</span>
          <span className="truncate">
            {[
              t('place.played', { count: play.times }),
              minutes > 0 ? t('place.minutes', { count: minutes }) : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </span>
          <span>{t('place.last', { bar: bars })}</span>
        </p>
      </div>
    </div>
  )
}
