import { useTranslation } from 'react-i18next'
import { useNoteSpelling } from '@/shared/i18n'
import type { ExerciseChoice } from '@/entities/exercise'
import { type Hand } from '@/shared/lib/music'
import { handOctaves, ownHandOctaves } from '@/shared/lib/exercise'
import { TEMPO_RANGE, type Hands } from '@/shared/lib/schedule'
import { useHandsOptions, Labelled, Picker, Row, Choice } from '@/shared/ui'
import { Slider, SliderLabel } from '@/shared/ui/primitives/slider'
import type { PracticePlayer } from '@/widgets/player'
import type { ExerciseChange } from '../model/exercise-search'

const RESTS = [0, 1, 2, 3, 4] as const

const HANDS = ['lh', 'rh'] as const satisfies readonly Hand[]

const OCTAVE_FIELD = { rh: 'rhOctave', lh: 'lhOctave' } as const

export function ScalePracticeFields({
  choice,
  player,
  hands,
  onChange,
}: {
  choice: ExerciseChoice
  player: PracticePlayer
  hands: Hands
  onChange: (change: ExerciseChange) => void
}) {
  const { t } = useTranslation(['player', 'common', 'music'])
  const spell = useNoteSpelling()
  const paintedHands = useHandsOptions({ painted: true })
  const run = choice
  const own = ownHandOctaves(run)
  const octaves = handOctaves(run)
  const playing = HANDS.filter((hand) => hands === 'both' || hands === hand)
  return (
    <>
      <Labelled label={t('player:scalePractice.hands')}>
        <Choice
          options={paintedHands}
          label={t('player:scalePractice.hands')}
          value={hands}
          onChange={player.setHands}
        />
      </Labelled>
      <div className="flex flex-wrap gap-2">
        {playing.map((hand) => {
          const asked = choice[OCTAVE_FIELD[hand]]
          const fits = octaves.find((each) => each.octave === asked)?.out === undefined
          const label = t(`player:scalePractice.startsOn.${hand}`)
          return (
            <Picker
              key={hand}
              label={label}
              value={asked !== undefined && fits ? asked : own[hand]}
              options={octaves.map(({ octave, out }) => ({
                value: octave,
                label: `${spell(choice.root)}${octave}`,
                reason: out ? t(`player:scalePractice.out.${out}`) : undefined,
              }))}
              onChange={(octave) =>
                onChange({ [OCTAVE_FIELD[hand]]: octave === own[hand] ? undefined : octave })
              }
            />
          )
        })}
      </div>
      <Slider
        min={TEMPO_RANGE.min}
        max={TEMPO_RANGE.max}
        step={4}
        value={player.tempo}
        onValueChange={player.setTempo}
        className="flex flex-col gap-3"
      >
        <div className="flex justify-between">
          <SliderLabel>{t('player:scalePractice.tempo')}</SliderLabel>
          <span className="font-semibold tabular-nums">
            {t('music:bpm', { tempo: player.tempo })}
          </span>
        </div>
      </Slider>
      <Row
        as="switch"
        title={t('player:scalePractice.metronome')}
        checked={player.click}
        onCheckedChange={player.setClick}
      />
      <Labelled
        label={t('player:scalePractice.rest.label')}
        info={t('player:scalePractice.rest.info')}
      >
        <Choice
          label={t('player:scalePractice.rest.label')}
          value={player.rest}
          options={RESTS.map((beats) => ({
            value: beats,
            label: beats === 0 ? t('player:scalePractice.rest.none') : String(beats),
          }))}
          onChange={player.setRest}
        />
      </Labelled>
    </>
  )
}
