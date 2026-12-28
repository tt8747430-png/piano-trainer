import { Play } from 'lucide-react'
import { useLocale, useNoteSpelling } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { exercisesIn, type Exercise } from '@/entities/exercise'
import { jamPool } from '@/features/jam'
import { localText } from '@/shared/i18n'
import {
  keyParam,
  noteParam,
  printedNote,
  printedSymbol,
  qualitySuffix,
  spellScale,
  type Key,
  type ScaleKind,
  type SpelledNote,
} from '@piano/music'
import { Group, Row, IconTile } from '@piano/ui'

const jamKey = (root: SpelledNote, kind: ScaleKind): Key | null =>
  kind === 'major' || kind === 'natural' ? { tonic: root, minor: kind === 'natural' } : null

const jamLine = (key: Key): string =>
  jamPool(key, ['triads'])
    .map((chord) => printedNote(chord.root) + printedSymbol(qualitySuffix(chord.quality)))
    .join(' · ')

function opening(drill: Exercise['drill'], names: readonly string[]): string {
  const at = (step: number) => names[((step % names.length) + names.length) % names.length] ?? ''
  const steps = (count: number, each: (step: number) => string) =>
    `${Array.from({ length: count }, (_, step) => each(step)).join(' · ')} …`
  switch (drill) {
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
  const spell = useNoteSpelling()
  const names = spellScale(root, kind).map((tone) => spell(tone.note))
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
              lead={<IconTile icon={Play} paint="yellow" size="medium" />}
              title={localText(exercise.name, locale)}
              detail={opening(exercise.drill, names)}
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
            lead={<IconTile icon={Play} paint="yellow" size="medium" />}
            title={t('scales.jam')}
            detail={jamLine(jam)}
            render={<Link to="/play/jam" search={{ key: keyParam(jam) }} />}
          />
        </li>
      ) : null}
    </Group>
  )
}
