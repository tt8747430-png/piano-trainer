import { useChordSizeOptions, NotePicker } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { WALK, type WalkChoice } from '@/features/playback'
import { noteParam } from '@piano/music'
import { Choice, LabelledControl } from '@piano/ui'
import { PatternCard, AccompanimentSettings } from '@/widgets/player-setup'
import { PlayingSection } from '@/widgets/player'
import type { WalkChange } from '../model/walk-search'
import type { SwingFeel } from '@/shared/lib/schedule'

export function WalkSetup({
  choice,
  onChange,
}: {
  choice: WalkChoice
  onChange: (change: WalkChange) => void
}) {
  const { t } = useTranslation(['player', 'music'])
  const chordSizes = useChordSizeOptions()
  return (
    <>
      <LabelledControl label={t('root')}>
        <NotePicker
          look="open"
          label={t('root')}
          value={choice.root}
          onChange={(root) => onChange({ root: noteParam(root) })}
        />
      </LabelledControl>
      <LabelledControl label={t('music:chordSize.label')}>
        <Choice
          label={t('music:chordSize.label')}
          options={chordSizes}
          value={choice.chordSize}
          onChange={(chordSize) => onChange({ chordSize })}
        />
      </LabelledControl>
    </>
  )
}

export function WalkSettings({
  choice,
  swing,
  onChange,
  onSwing,
}: {
  choice: WalkChoice
  swing: SwingFeel
  onChange: (change: WalkChange) => void
  onSwing: (feel: SwingFeel) => void
}) {
  return (
    <AccompanimentSettings figures={choice} fit={WALK.fit} onFigures={onChange}>
      <PatternCard />
      <PlayingSection swing={swing} onSwing={onSwing} />
    </AccompanimentSettings>
  )
}
