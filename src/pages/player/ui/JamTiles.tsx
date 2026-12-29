import { useTranslation } from 'react-i18next'
import type { JamBar, JamMark } from '@/features/jam'
import { cn } from '@piano/ui/lib'
import { VERDICT_INK, VERDICT_SHAPE, type VerdictMark } from '@piano/ui/music'
import { jamSymbol } from '../model/jam-names'

const VERDICT_OF: Readonly<Record<JamMark, VerdictMark>> = {
  onTime: 'right',
  early: 'early',
  late: 'late',
  wrong: 'wrong',
  again: 'wrong',
  missed: 'missed',
}

export function JamTiles({
  bars,
  label,
  grows = true,
}: {
  bars: readonly JamBar[]
  label?: string
  grows?: boolean
}) {
  const { t } = useTranslation('player')
  return (
    <div className="@container min-w-0">
      <ol
        aria-label={label ?? t('jam.played')}
        className={cn(
          'grid grid-cols-4 gap-2 narrow-phone:grid-cols-3 @2xl:grid-cols-8',
          grows &&
            '@max-2xl:[&>:nth-last-child(n+5)]:hidden landscape-phone:grid-cols-3 narrow-phone:[&>:nth-last-child(n+4)]:hidden landscape-phone:[&>:nth-last-child(n+4)]:hidden',
        )}
      >
        {bars.map((bar, index) => {
          const chord = bar.asked ?? bar.played
          const name = chord ? jamSymbol(chord) : '–'
          return (
            <li
              key={index}
              aria-label={t(`jam.said.${bar.mark}`, { chord: name })}
              className={cn(
                'flex h-18 min-w-0 flex-col items-center justify-center gap-0.5 rounded-control bg-card ring-1 ring-border',
                grows && 'lg:h-20',
              )}
            >
              <span
                aria-hidden
                className="max-w-full truncate px-1 low-phone:px-0.5 text-lg low-phone:text-base font-semibold large-text:text-[6.5vw]"
              >
                {name}
              </span>
              <span
                aria-hidden
                className="text-sm font-semibold large-text:text-[4.2vw]"
                style={{ color: VERDICT_INK[VERDICT_OF[bar.mark]] }}
              >
                {bar.mark === 'onTime' ? VERDICT_SHAPE.right : t(`jam.marks.${bar.mark}`)}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
