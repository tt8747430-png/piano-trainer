import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { exercisesIn, type Exercise } from '@/entities/exercise'
import { localText, useLocale, useScaleName } from '@/shared/i18n'
import {
  noteParam,
  printedNote,
  spellScale,
  type ScaleKind,
  type SpelledNote,
} from '@/shared/lib/music'
import { Group, PlayTile, Row } from '@/shared/ui'

const SCALE_EXERCISES = exercisesIn('scales')

function opening(id: Exercise['id'], names: readonly string[]): string {
  const at = (step: number) => names[((step % names.length) + names.length) % names.length] ?? ''
  const steps = (count: number, each: (step: number) => string) =>
    `${Array.from({ length: count }, (_, step) => each(step)).join(' · ')} …`
  switch (id) {
    case 'thirds':
      return steps(3, (step) => `${at(step)} ${at(step + 2)}`)
    case 'sixths':
      return steps(3, (step) => `${at(step)} ${at(step + 5)}`)
    case 'groups':
      return steps(2, (step) => [0, 1, 2, 3].map((more) => at(step + more)).join(' '))
    case 'contrary':
      return steps(3, (step) => `${at(step)} ${at(-step)}`)
    default:
      return `${[...names, at(0)].join(' ')} …`
  }
}

export function ScaleExercises({ root, kind }: { root: SpelledNote; kind: ScaleKind }) {
  const { t } = useTranslation('practice')
  const locale = useLocale()
  const scaleName = useScaleName()
  const names = spellScale(root, kind).map((tone) => printedNote(tone.note))
  return (
    <Group tag="h3" list title={t('scales.practiseIn', { scale: scaleName(root, kind) })}>
      {SCALE_EXERCISES.filter((exercise) => exercise.fields.kind?.includes(kind) !== false).map(
        (exercise) => (
          <li key={exercise.id}>
            <Row
              as="link"
              size="place"
              lead={<PlayTile />}
              title={localText(exercise.name, locale)}
              detail={opening(exercise.id, names)}
              render={
                <Link
                  to="/play/exercise/$exerciseId"
                  params={{ exerciseId: exercise.id }}
                  search={{ root: noteParam(root), kind }}
                />
              }
            />
          </li>
        ),
      )}
    </Group>
  )
}
