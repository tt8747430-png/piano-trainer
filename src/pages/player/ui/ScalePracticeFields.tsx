import { useTranslation } from 'react-i18next'
import { useNoteSpelling } from '@/shared/i18n'
import type { ExerciseChoice } from '@/entities/exercise'
import { type Hand } from '@/shared/lib/music'
import { handOctaves, ownHandOctaves } from '@/shared/lib/exercise'
import type { Hands } from '@/shared/lib/schedule'
import { Group, Labelled, Picker, Row, Choice } from '@piano/ui'
import { useHandsOptions } from '@/shared/ui'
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
              options={octaves.map(({ octave, written, out }) => ({
                value: octave,
                label: `${spell(choice.root)}${written}`,
                reason: out ? t(`player:scalePractice.out.${out}`) : undefined,
              }))}
              onChange={(octave) =>
                onChange({ [OCTAVE_FIELD[hand]]: octave === own[hand] ? undefined : octave })
              }
            />
          )
        })}
      </div>
      <Group surface="fill">
        <Row
          as="switch"
          title={t('player:scalePractice.metronome')}
          checked={player.click}
          onCheckedChange={player.setClick}
        />
      </Group>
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
