import { useTranslation } from 'react-i18next'
import type { JamBar, JamMark } from '@/features/jam'
import { cn } from '@piano/ui/lib'
import { jamSymbol } from '../model/jam-names'

const MARK_INK: Readonly<Record<JamMark, string>> = {
  onTime: 'font-bold text-tint-green-text',
  early: 'font-semibold text-tint-yellow-text',
  late: 'font-semibold text-tint-yellow-text',
  wrong: 'font-semibold text-destructive',
  again: 'font-semibold text-destructive',
  missed: 'font-semibold text-muted-foreground',
}

const COLUMNS = { 4: 'grid-cols-4', 8: 'grid-cols-8' } as const

export function JamTiles({
  bars,
  columns,
  label,
  grows = true,
}: {
  bars: readonly JamBar[]
  columns: keyof typeof COLUMNS
  label?: string
  grows?: boolean
}) {
  const { t } = useTranslation('player')
  return (
    <ol
      aria-label={label ?? t('jam.played')}
      className={cn(
        'grid gap-2',
        COLUMNS[columns],
        'narrow-phone:grid-cols-3',
        grows &&
          'landscape-phone:grid-cols-3 narrow-phone:[&>:nth-last-child(n+4)]:hidden landscape-phone:[&>:nth-last-child(n+4)]:hidden',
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
              className="max-w-full truncate px-1 low-phone:px-0.5 text-lg low-phone:text-base font-bold large-text:text-[6.5vw]"
            >
              {name}
            </span>
            <span
              aria-hidden
              className={cn('text-footnote large-text:text-[4.2vw]', MARK_INK[bar.mark])}
            >
              {bar.mark === 'onTime' ? '✓' : t(`jam.marks.${bar.mark}`)}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
