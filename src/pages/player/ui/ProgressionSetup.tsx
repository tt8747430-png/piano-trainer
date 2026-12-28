import { useChordSizeOptions } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import type { PatternFit } from '@/entities/pattern'
import type { ProgressionChoice } from '@/features/playback'
import { KEY_WALKS, type KeyWalk } from '@piano/music'
import { Choice, Picker, LabelledControl } from '@piano/ui'
import { PatternCard, AccompanimentSettings } from '@/widgets/player-setup'
import { PlayingSection } from '@/widgets/player'
import type { ProgressionChange } from '../model/progression-search'
import type { SwingFeel } from '@/shared/lib/schedule'

const ONE_KEY = 'one'

export function ProgressionSetup({
  choice,
  onChange,
}: {
  choice: ProgressionChoice
  onChange: (change: ProgressionChange) => void
}) {
  const { t } = useTranslation(['player', 'music'])
  const chordSizes = useChordSizeOptions()
  return (
    <>
      <LabelledControl label={t('music:chordSize.label')}>
        <Choice
          label={t('music:chordSize.label')}
          options={chordSizes}
          value={choice.chordSize}
          onChange={(chordSize) => onChange({ chordSize })}
        />
      </LabelledControl>
      <div className="flex flex-wrap gap-2">
        <Picker<KeyWalk | typeof ONE_KEY>
          label={t('player:keyWalk.label')}
          value={choice.walk ?? ONE_KEY}
          options={[
            { value: ONE_KEY, label: t('player:keyWalk.one') },
            ...KEY_WALKS.map((walk) => ({ value: walk, label: t(`player:keyWalk.${walk}`) })),
          ]}
          onChange={(next) => onChange({ walk: next === ONE_KEY ? undefined : next })}
        />
      </div>
    </>
  )
}

export function ProgressionPlayerSettings({
  choice,
  fit,
  swing,
  onChange,
  onSwing,
}: {
  choice: ProgressionChoice
  fit: PatternFit
  swing: SwingFeel
  onChange: (change: ProgressionChange) => void
  onSwing: (feel: SwingFeel) => void
}) {
  return (
    <AccompanimentSettings figures={choice} fit={fit} onFigures={onChange}>
      <PatternCard />
      <PlayingSection swing={swing} onSwing={onSwing} />
    </AccompanimentSettings>
  )
}
