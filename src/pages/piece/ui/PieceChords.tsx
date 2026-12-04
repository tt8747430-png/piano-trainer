import { useId, useMemo, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { usePieceInversions } from '@/features/choose-diagram-inversion'
import { chordSummary } from '@/features/practice'
import type { Performance } from '@/shared/lib/arrangement'
import { HEADED_SECTION, SectionHead } from '@/shared/ui'
import { ChordSummary } from '@/widgets/chord-diagrams'

export function PieceChords({
  performance,
  children,
}: {
  performance: Performance
  children?: ReactNode
}) {
  const { t } = useTranslation('music')
  const id = useId()
  const chosen = usePieceInversions()?.chosen
  const chords = useMemo(() => chordSummary(performance, chosen), [performance, chosen])
  if (chords.length === 0) return null
  return (
    <section aria-labelledby={id} className={HEADED_SECTION}>
      <SectionHead id={id} title={t('chordSummary')} />
      <ChordSummary chords={chords} />
      {children}
    </section>
  )
}
