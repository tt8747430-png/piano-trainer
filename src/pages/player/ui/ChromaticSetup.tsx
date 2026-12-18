import { useTranslation } from 'react-i18next'
import { useQualityName } from '@/shared/i18n'
import { CHROMATIC, CHROMATIC_DIRECTIONS, type ChromaticChoice } from '@/features/playback'
import {
  CHORD_FAMILIES,
  noteParam,
  printedSymbol,
  qualitiesIn,
  qualitySuffix,
  type ChordQuality,
} from '@/shared/lib/music'
import { Labelled, Picker, RootGrid, Choice } from '@/shared/ui'
import { PatternCard, PlayerSetup } from '@/widgets/player-setup'
import { PlayingSection } from '@/widgets/player'
import type { ChromaticChange } from '../model/chromatic-search'
import type { SwingFeel } from '@/shared/lib/schedule'

export function ChromaticSetup({
  choice,
  onChange,
}: {
  choice: ChromaticChoice
  onChange: (change: ChromaticChange) => void
}) {
  const { t } = useTranslation(['player', 'music'])
  const nameQuality = useQualityName()
  return (
    <>
      <Labelled label={t('player:qualities')}>
        <Picker<ChordQuality>
          multiple
          label={t('player:qualities')}
          value={choice.chords}
          groups={CHORD_FAMILIES.map((family) => ({
            label: t(`music:family.${family}`),
            options: qualitiesIn(family).map((quality) => ({
              value: quality,
              label: printedSymbol(qualitySuffix(quality)) || t('music:major'),
              title: nameQuality(quality),
              detail: nameQuality(quality),
            })),
          }))}
          onChange={([checked, ...others]) => {
            if (checked) onChange({ chords: [checked, ...others] })
          }}
        />
      </Labelled>
      <Labelled label={t('player:root')}>
        <RootGrid
          label={t('player:root')}
          value={choice.root}
          onChange={(root) => onChange({ root: noteParam(root) })}
        />
      </Labelled>
      <Labelled label={t('player:direction')}>
        <Choice
          label={t('player:direction')}
          value={choice.direction}
          options={CHROMATIC_DIRECTIONS.map((direction) => ({
            value: direction,
            label: t(`player:directions.${direction}`),
          }))}
          onChange={(direction) => onChange({ direction })}
        />
      </Labelled>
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
    <PlayerSetup figures={choice} fit={CHROMATIC.fit} onFigures={onChange}>
      <PatternCard />
      <PlayingSection swing={swing} onSwing={onSwing} />
    </PlayerSetup>
  )
}
