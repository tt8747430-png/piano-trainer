import {
  exerciseChoice,
  type ExerciseChoice,
  type ExerciseParams,
  type Exercise,
} from '@/entities/exercise'
import { noteParam, pitchClassOf } from '@/shared/lib/music'
import type { SwingFeel } from '@/shared/lib/schedule'
import type { PracticeView } from '@/widgets/practice-player'

export type ExerciseSearch = Omit<PracticeView, 'swing'> & {
  readonly swing?: SwingFeel
  readonly order?: 'chromatic'
} & ExerciseParams

export type ExerciseChange = Partial<ExerciseChoice>

export const exerciseView = (exercise: Exercise, search: ExerciseSearch): PracticeView => ({
  ...search,
  swing: search.swing ?? exercise.swing,
})

export const viewPatch = (
  exercise: Exercise,
  patch: Partial<PracticeView>,
): Partial<ExerciseSearch> =>
  'swing' in patch
    ? { ...patch, swing: patch.swing === exercise.swing ? undefined : patch.swing }
    : patch

const unlessOwn = <T>(value: T | undefined, own: T): T | undefined =>
  value === own ? undefined : value

export function exercisePatch(exercise: Exercise, change: ExerciseChange): Partial<ExerciseSearch> {
  const own = exerciseChoice(exercise, {})
  const { root } = change
  return {
    ...('root' in change && {
      root: root && pitchClassOf(root) !== pitchClassOf(own.root) ? noteParam(root) : undefined,
    }),
    ...('kind' in change && { kind: unlessOwn(change.kind, own.kind) }),
    ...('octaves' in change && { octaves: unlessOwn(change.octaves, own.octaves) }),
    ...('start' in change && { start: unlessOwn(change.start, own.start) }),
    ...('fingering' in change && { fingering: unlessOwn(change.fingering, own.fingering) }),
    ...('quality' in change && { quality: unlessOwn(change.quality, own.quality) }),
    ...('inversion' in change && { inversion: unlessOwn(change.inversion, own.inversion) }),
    ...('figure' in change && { figure: unlessOwn(change.figure, own.figure) }),
    ...('voicing' in change && { voicing: unlessOwn(change.voicing, own.voicing) }),
    ...('from' in change && { from: unlessOwn(change.from, own.from) }),
    ...('tonality' in change && { tonality: unlessOwn(change.tonality, own.tonality) }),
    ...('hanon' in change && { hanon: unlessOwn(change.hanon, own.hanon) }),
    ...('rhOctave' in change && { rhOctave: change.rhOctave }),
    ...('lhOctave' in change && { lhOctave: change.lhOctave }),
  }
}
