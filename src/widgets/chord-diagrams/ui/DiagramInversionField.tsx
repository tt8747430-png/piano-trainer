import { useTranslation } from 'react-i18next'
import type { PieceInversionChoice } from '@/features/choose-diagram-inversion'
import type { DiagramChord } from '@/features/practice'
import { isInversion } from '@/shared/lib/music'
import { InversionChoice, Labelled } from '@/shared/ui'

export function DiagramInversionField({
  chord,
  choose,
}: {
  chord: DiagramChord
  choose: PieceInversionChoice['choose']
}) {
  const { t } = useTranslation('music')
  const { inversions } = chord
  const free = inversions.kind === 'free' ? inversions : null
  return (
    <Labelled label={t('inversion.label')} info={t('chordSheet.inversionInfo')}>
      <InversionChoice
        notes={inversions.notes}
        value={free?.drawn ?? null}
        greyed={(inversion) =>
          !free
            ? t(`chordSheet.drawnOneWay.${inversions.kind === 'slash' ? 'slash' : 'large'}`)
            : free.fitting.some((each) => each === inversion)
              ? undefined
              : t('chordSheet.offKeys')
        }
        onChange={(inversion) => {
          if (free && isInversion(inversion))
            choose(chord.symbol, { chosen: inversion, folded: free.folded })
        }}
      />
    </Labelled>
  )
}
