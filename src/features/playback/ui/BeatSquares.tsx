import { VolumeX } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { BeatLevel } from '@/shared/lib/schedule'
import { cn } from '@piano/ui/lib'

const HEIGHT: Readonly<Record<BeatLevel, string>> = {
  downbeat: 'scale-y-100',
  accent: 'scale-y-100',
  normal: 'scale-y-[0.58]',
  silent: 'scale-y-0',
}

export function BeatSquares({
  levels,
  sounding,
  muted,
  onTap,
}: {
  levels: readonly BeatLevel[]
  sounding: number | null
  muted: boolean
  onTap: (beat: number) => void
}) {
  const { t } = useTranslation('practice')
  return (
    <div className="relative w-full">
      <ol
        aria-label={t('metronome.beats')}
        data-muted={muted || undefined}
        className="flex h-27.5 w-full gap-2 lg:h-28"
      >
        {levels.map((level, beat) => (
          <li key={beat} className="flex min-w-0 flex-1">
            <button
              type="button"
              aria-current={beat === sounding ? 'true' : undefined}
              aria-label={t('metronome.beatLevel', {
                beat: beat + 1,
                level: t(`metronome.levels.${level}`),
              })}
              title={t('metronome.levels.tap')}
              onClick={() => onTap(beat)}
              className={cn(
                'relative flex w-full items-end overflow-hidden rounded-control bg-card ring-1 ring-border',
                beat === sounding && !muted && 'ring-3 ring-foreground',
              )}
            >
              <span
                aria-hidden
                className={cn(
                  'h-full w-full origin-bottom bg-play transition-transform duration-quick ease-out motion-reduce:transition-none',
                  HEIGHT[level],
                )}
              />
              <span
                aria-hidden
                className={cn(
                  'absolute start-2 top-1.5 text-xs font-semibold tabular-nums',
                  level === 'normal' || level === 'silent'
                    ? 'text-muted-foreground'
                    : 'text-play-foreground',
                )}
              >
                {beat + 1}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p
        aria-hidden={!muted}
        className={cn(
          'pointer-events-none absolute top-1/2 left-1/2 flex h-9 -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-control bg-card px-3.5 text-sm font-semibold whitespace-nowrap text-foreground shadow-(--elevation-menu) transition-opacity duration-quick ease-out',
          !muted && 'opacity-0',
        )}
      >
        <VolumeX aria-hidden className="size-4" />
        {t('metronome.muted')}
      </p>
    </div>
  )
}
