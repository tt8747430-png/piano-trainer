import { useTranslation } from 'react-i18next'
import { useBarRangeText } from '@/entities/piece'
import { printedSymbol, type BarMarks } from '@piano/music'
import type { SectionLessons } from '../model/section-lessons'

export function SectionCard({
  lessons: { bars, chords, rounds, sequences },
  pickup,
  marks,
}: {
  lessons: SectionLessons
  pickup: boolean
  marks: readonly BarMarks[]
}) {
  const { t } = useTranslation('piece')
  const barsText = useBarRangeText()
  const [round] = sequences
  const shown = rounds > 1 && round ? round.symbols : chords.map((chord) => chord.symbol)
  return (
    <div className="flex items-center gap-4 py-2">
      {rounds > 1 ? (
        <span className="shrink-0 text-3xl leading-none font-semibold tabular-nums">
          {t('learnSection.rounds', { n: rounds })}
        </span>
      ) : null}
      <span className="flex min-w-0 flex-col">
        <span className="leading-tight font-semibold text-pretty first-letter:uppercase">
          {barsText(bars, pickup, marks)}
        </span>
        <span className="text-sm leading-tight text-muted-foreground text-pretty">
          {shown.length > 0 ? shown.map(printedSymbol).join(' · ') : t('learnSection.noChords')}
        </span>
      </span>
    </div>
  )
}
