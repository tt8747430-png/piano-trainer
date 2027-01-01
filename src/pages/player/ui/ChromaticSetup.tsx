import { MusicPicker } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { CHROMATIC, CHROMATIC_DIRECTIONS, type ChromaticChoice } from '@/features/playback'
import { CHORD_FAMILIES, noteParam, qualitiesIn, type ChordQuality } from '@piano/music'
import { Picker, Choice } from '@piano/ui'
import { PatternCard, AccompanimentSettings } from '@/widgets/player-setup'
import { PlayingSection } from '@/widgets/player'
import type { ChromaticChange } from '../model/chromatic-search'
import type { SwingFeel } from '@/shared/lib/schedule'
import { useQualityOption } from './use-quality-option'

export function ChromaticSetup({
  choice,
  onChange,
}: {
  choice: ChromaticChoice
  onChange: (change: ChromaticChange) => void
}) {
  const { t } = useTranslation(['player', 'music'])
  const optionOf = useQualityOption()
  return (
    <>
      <Picker<ChordQuality>
        multiple
        label={t('player:qualities')}
        value={choice.chords}
        groups={CHORD_FAMILIES.map((family) => ({
          label: t(`music:family.${family}`),
          options: qualitiesIn(family).map(optionOf),
        }))}
        onChange={([checked, ...others]) => {
          if (checked) onChange({ chords: [checked, ...others] })
        }}
      />
      <MusicPicker
        picks="note"
        label={t('player:root')}
        value={choice.root}
        onChange={(root) => onChange({ root: noteParam(root) })}
      />
      <Choice
        field
        label={t('player:direction')}
        value={choice.direction}
        options={CHROMATIC_DIRECTIONS.map((direction) => ({
          value: direction,
          label: t(`player:directions.${direction}`),
        }))}
        onChange={(direction) => onChange({ direction })}
      />
    </>
  )
}

export function ChromaticSettings({
  choice,
  swing,
  onChange,
  onSwing,
}: {
  choice: ChromaticChoice
  swing: SwingFeel
  onChange: (change: ChromaticChange) => void
  onSwing: (feel: SwingFeel) => void
}) {
  return (
    <AccompanimentSettings figures={choice} fit={CHROMATIC.fit} onFigures={onChange}>
      <PatternCard />
      <PlayingSection swing={swing} onSwing={onSwing} />
    </AccompanimentSettings>
  )
}
