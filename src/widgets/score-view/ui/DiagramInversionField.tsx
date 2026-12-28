import { useInversionOptions } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import type { PieceInversionChoice } from '@/features/preferences'
import type { DiagramChord } from '@/features/playback'
import { isInversion } from '@piano/music'
import { Choice, LabelledControl } from '@piano/ui'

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
  const options = useInversionOptions(inversions.notes, (inversion) =>
    !free
      ? t(`chordSheet.drawnOneWay.${inversions.kind === 'slash' ? 'slash' : 'large'}`)
      : free.fitting.some((each) => each === inversion)
        ? undefined
        : t('chordSheet.offKeys'),
  )
  return (
    <LabelledControl label={t('inversion.label')} info={t('chordSheet.inversionInfo')}>
      <Choice
        label={t('inversion.label')}
        options={options}
        value={free?.drawn ?? null}
        onChange={(inversion) => {
          if (free && isInversion(inversion))
            choose(chord.symbol, { chosen: inversion, folded: free.folded })
        }}
      />
    </LabelledControl>
  )
}
