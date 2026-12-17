import { useMemo, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { usePieceInversions } from '@/features/preferences'
import { chordSummary } from '@/features/playback'
import type { Performance } from '@/shared/lib/arrangement'
import { Group } from '@/shared/ui'
import { ChordSummary } from '@/widgets/score-view'

export function PieceChords({
  performance,
  children,
}: {
  performance: Performance
  children?: ReactNode
}) {
  const { t } = useTranslation('music')
  const chosen = usePieceInversions()?.chosen
  const chords = useMemo(() => chordSummary(performance, chosen), [performance, chosen])
  if (chords.length === 0) return null
  return (
    <Group level="section" surface="bare" title={t('chordSummary')}>
      <ChordSummary chords={chords} />
      {children}
    </Group>
  )
}
