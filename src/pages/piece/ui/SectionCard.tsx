import { useTranslation } from 'react-i18next'
import { printedBarNumber, printedSymbol } from '@/shared/lib/music'
import type { SectionLessons } from '../model/section-lessons'

export function SectionCard({
  heading,
  lessons: { bars, chords, rounds, sequences },
  pickup,
}: {
  heading: string
  lessons: SectionLessons
  pickup: boolean
}) {
  const { t } = useTranslation('piece')
  const [round] = sequences
  const shown = rounds > 1 && round ? round.symbols : chords.map((chord) => chord.symbol)
  return (
    <div className="flex items-center gap-4 py-2">
      {rounds > 1 ? (
        <span className="shrink-0 text-3xl leading-none font-bold tabular-nums">
          {t('learnSection.rounds', { n: rounds })}
        </span>
      ) : null}
      <span className="flex min-w-0 flex-col">
        <span className="leading-5 font-semibold text-pretty">
          {heading} ·{' '}
          {t('barsFromTo', {
            first: printedBarNumber([], bars.first, pickup),
            last: printedBarNumber([], bars.last, pickup),
          })}
        </span>
        <span className="text-sm leading-[1.125rem] text-muted-foreground text-pretty">
          {shown.length > 0 ? shown.map(printedSymbol).join(' · ') : t('learnSection.noChords')}
        </span>
      </span>
    </div>
  )
}
