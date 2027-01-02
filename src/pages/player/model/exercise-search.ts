import {
  exerciseChoice,
  type ExerciseChoice,
  type ExerciseParams,
  type Exercise,
} from '@/entities/exercise'
import { noteParam, pitchClassOf } from '@piano/music'
import type { SwingFeel } from '@/shared/lib/schedule'
import type { PracticeView } from '@/widgets/player'

export interface ExerciseSearch extends Omit<PracticeView, 'swing'>, ExerciseParams {
  readonly swing?: SwingFeel
  readonly order?: 'chromatic'
}

export type ExerciseChange = Partial<ExerciseChoice>

export const exerciseView = (exercise: Exercise, search: ExerciseSearch): PracticeView => ({
  ...search,
  swing: search.swing ?? exercise.swing,
})

type EveryParam = { readonly [K in keyof Required<ExerciseParams>]: ExerciseParams[K] }

export const exerciseParams = (search: ExerciseSearch): EveryParam => ({
  root: search.root,
  kind: search.kind,
  octaves: search.octaves,
  start: search.start,
  fingering: search.fingering,
  quality: search.quality,
  inversion: search.inversion,
  figure: search.figure,
  voicing: search.voicing,
  from: search.from,
  tonality: search.tonality,
  hanon: search.hanon,
  rhythm: search.rhythm,
  rhOctave: search.rhOctave,
  lhOctave: search.lhOctave,
})

const unlessOwn = <T>(value: T | undefined, own: T): T | undefined =>
  value === own ? undefined : value

export const practisedTempo = (patch: Partial<PracticeView>): number | undefined =>
  'mode' in patch ? undefined : patch.tempo

export const viewPatch = (
  exercise: Exercise,
  patch: Partial<PracticeView>,
  listening: boolean,
): Partial<ExerciseSearch> => ({
  ...(listening && patch.mode !== undefined && { tempo: undefined }),
  ...patch,
  ...('swing' in patch && { swing: unlessOwn(patch.swing, exercise.swing) }),
})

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
    ...('rhythm' in change && { rhythm: unlessOwn(change.rhythm, own.rhythm) }),
    ...('rhOctave' in change && { rhOctave: change.rhOctave }),
    ...('lhOctave' in change && { lhOctave: change.lhOctave }),
  }
}
