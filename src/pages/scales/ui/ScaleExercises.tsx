import { useLocale, useNoteSpelling } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { exercisesIn } from '@/entities/exercise'
import { jamPool } from '@/features/jam'
import { localText } from '@/shared/i18n'
import {
  keyParam,
  noteParam,
  printedNote,
  printedSymbol,
  qualitySuffix,
  type Key,
  type ScaleKind,
  type SpelledNote,
} from '@piano/music'
import { Group, Row } from '@piano/ui'
import { exerciseOpening } from '../model/exercise-opening'

const jamKey = (root: SpelledNote, kind: ScaleKind): Key | null =>
  kind === 'major' || kind === 'natural' ? { tonic: root, minor: kind === 'natural' } : null

const jamLine = (key: Key): string =>
  jamPool(key, ['triads'])
    .map((chord) => printedNote(chord.root) + printedSymbol(qualitySuffix(chord.quality)))
    .join(' · ')

export function ScaleExercises({ root, kind }: { root: SpelledNote; kind: ScaleKind }) {
  const { t } = useTranslation('practice')
  const locale = useLocale()
  const spell = useNoteSpelling()
  const jam = jamKey(root, kind)
  return (
    <Group tag="h3" list title={t('practiseInPlayer')}>
      {exercisesIn('scales')
        .filter((exercise) => exercise.fields.kind?.includes(kind) !== false)
        .map((exercise) => (
          <li key={exercise.id}>
            <Row
              as="link"
              size="place"
              plays
              title={localText(exercise.name, locale)}
              detail={exerciseOpening(exercise, root, kind, spell)}
              render={
                <Link
                  to="/play/exercise/$exerciseId"
                  params={{ exerciseId: exercise.id }}
                  search={{ root: noteParam(root), kind }}
                />
              }
            />
          </li>
        ))}
      {jam ? (
        <li>
          <Row
            as="link"
            size="place"
            plays
            title={t('scales.jam')}
            detail={jamLine(jam)}
            render={<Link to="/play/jam" search={{ key: keyParam(jam) }} />}
          />
        </li>
      ) : null}
    </Group>
  )
}
