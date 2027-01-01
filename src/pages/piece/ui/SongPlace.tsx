import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import type { Piece } from '@/entities/piece'
import { selectSongPlay, useProgress } from '@/entities/progress'
import { cn } from '@piano/ui/lib'
import { OPEN_PLAINLY } from '@/shared/lib'
import { printedBarNumber, barsCounted, type BarMarks } from '@piano/music'
import { Button, PlayButton } from '@piano/ui'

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
        <PlayButton
          size="large"
          className="min-w-0 flex-1"

          render={<Link to="/play/$pieceId" params={{ pieceId: piece.id }} state={OPEN_PLAINLY} />}
        >
          {t('practise')}
        </PlayButton>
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
      <div className="flex gap-3">
        <PlayButton
          size="large"
          className="min-w-0 flex-1"

          render={from(goesOn ? play.at + 1 : 1)}
        >
          {goesOn
            ? t('place.continue', { bar: printedBarNumber(marks, play.at, pickup) })
            : t('place.start')}
        </PlayButton>
        {goesOn ? (
          <Button tone="outline" size="large" className="flex-none" render={from(1)}>
            {t('place.start')}
          </Button>
        ) : null}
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
        className="flex flex-col gap-2"
      >
        <div className={cn('flex', bars > 32 ? 'gap-px' : 'gap-1')}>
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
          <span>{t('place.bar', { bar: printedBarNumber(marks, first, pickup) })}</span>
          <span className="truncate">
            {[
              t('place.played', { count: play.times }),
              minutes > 0 ? t('place.minutes', { count: minutes }) : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </span>
          <span>{t('place.bar', { bar: printedBarNumber(marks, bars - 1, pickup) })}</span>
        </p>
      </div>
    </div>
  )
}
