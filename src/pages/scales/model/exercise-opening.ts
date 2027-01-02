import { exerciseChoice, type Exercise } from '@/entities/exercise'
import { arrangeExercise } from '@/features/playback'
import {
  noteParam,
  spellScale,
  type Hand,
  type NoteSpeller,
  type ScaleKind,
  type SpelledNote,
} from '@piano/music'

const inSets = (names: readonly string[], size: number, count: number): string =>
  Array.from({ length: count }, (_, i) => names.slice(i * size, (i + 1) * size).join(' ')).join(
    ' · ',
  )

export function exerciseOpening(
  exercise: Exercise,
  root: SpelledNote,
  kind: ScaleKind,
  spell: NoteSpeller,
): string {
  const played = (hand: Hand): string[] =>
    arrangeExercise(exercise.drill, exerciseChoice(exercise, { root: noteParam(root), kind }))
      .notes.filter((each) => each.hand === hand)
      .map((each) => spell(each.spelled))
  switch (exercise.drill) {
    case 'thirds':
    case 'sixths':
      return `${inSets(played('rh'), 2, 3)} …`
    case 'groups':
      return `${inSets(played('rh'), 4, 2)} …`
    case 'contrary': {
      const left = played('lh')
      const pairs = played('rh').flatMap((name, i) => [name, left[i] ?? ''])
      return `${inSets(pairs, 2, 3)} …`
    }
    default: {
      const names = spellScale(root, kind).map((tone) => spell(tone.note))
      return `${[...names, ...names.slice(0, 1)].join(' ')} …`
    }
  }
}
