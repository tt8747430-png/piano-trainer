import { useInversionOptions } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import {
  CHORD_TONES,
  EXERCISE_VOICINGS,
  type ExerciseChoice,
  type Exercise,
} from '@/entities/exercise'
import { HANON_RHYTHMS } from '@/shared/lib/exercise'
import { fingeringsOf, isInversion, spellChord } from '@piano/music'
import { Choice, LabelledControl } from '@piano/ui'
import type { ExerciseChange } from '../model/exercise-search'

export function ExerciseWayFields({
  exercise: { fields },
  choice,
  onChange,
}: {
  exercise: Exercise
  choice: ExerciseChoice
  onChange: (change: ExerciseChange) => void
}) {
  const { t } = useTranslation('player')
  const { t: music } = useTranslation('music')
  const inversions = useInversionOptions(
    fields.quality
      ? spellChord(choice.root, choice.quality).length
      : fields.inversion
        ? fields.inversion.length
        : 0,
  )
  const fingerings = fingeringsOf(choice.kind, choice.start)
  return (
    <>
      {fields.rhythm ? (
        <LabelledControl label={t('exercise.rhythm.label')}>
          <Choice
            label={t('exercise.rhythm.label')}
            value={choice.rhythm}
            options={HANON_RHYTHMS.map((value) => ({
              value,
              label: t(`exercise.rhythm.${value}`),
            }))}
            onChange={(rhythm) => onChange({ rhythm })}
          />
        </LabelledControl>
      ) : null}
      {fields.fingering && fingerings.length > 1 ? (
        <LabelledControl label={t('exercise.fingering')}>
          <Choice
            label={t('exercise.fingering')}
            value={choice.fingering}
            options={fingerings.map((value) => ({
              value,
              label: t(`exercise.fingerings.${value}`),
            }))}
            onChange={(fingering) => onChange({ fingering })}
          />
        </LabelledControl>
      ) : null}
      {fields.inversion ? (
        <Choice
          label={music('inversion.label')}
          options={inversions}
          value={choice.inversion}
          onChange={(inversion) => {
            if (isInversion(inversion)) onChange({ inversion })
          }}
        />
      ) : null}
      {fields.octaves && fields.octaves.length > 1 ? (
        <LabelledControl label={t('exercise.octaves')}>
          <Choice
            label={t('exercise.octaves')}
            value={choice.octaves}
            options={fields.octaves.map((octaves) => ({ value: octaves, label: String(octaves) }))}
            onChange={(octaves) => onChange({ octaves })}
          />
        </LabelledControl>
      ) : null}
      {fields.figure ? (
        <LabelledControl label={t('exercise.figure')}>
          <Choice
            label={t('exercise.figure')}
            value={choice.figure}
            options={fields.figure.map((figure) => ({
              value: figure,
              label: [...figure].join('-'),
            }))}
            onChange={(figure) => onChange({ figure })}
          />
        </LabelledControl>
      ) : null}
      {fields.voicing ? (
        <LabelledControl label={t('exercise.voicing')}>
          <Choice
            label={t('exercise.voicing')}
            value={choice.voicing}
            options={EXERCISE_VOICINGS.map((voicing) => ({
              value: voicing,
              label: t(`exercise.voicings.${voicing}`),
            }))}
            onChange={(voicing) => onChange({ voicing })}
          />
        </LabelledControl>
      ) : null}
      {fields.from ? (
        <LabelledControl label={t('exercise.from')}>
          <Choice
            label={t('exercise.from')}
            value={choice.from}
            options={CHORD_TONES.map((from) => ({
              value: from,
              label: t(`exercise.chordTones.${from}`),
            }))}
            onChange={(from) => onChange({ from })}
          />
        </LabelledControl>
      ) : null}
    </>
  )
}
