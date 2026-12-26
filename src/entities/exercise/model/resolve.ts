import {
  fingeringsOf,
  isWrittenKey,
  note,
  noteFromParam,
  ownFingering,
  pitchClassOf,
  qualityIntervals,
  qualityRootSpelling,
  scaleIntervals,
  scaleKey,
  scaleRootSpelling,
  tonicSpelling,
  type Key,
  type NoteParam,
  type PitchClass,
  type SpelledNote,
} from '@/shared/lib/music'
import type { ExerciseChoice } from './choice'
import type { Exercise } from './exercise-schema'

export interface ExerciseParams extends Partial<Omit<ExerciseChoice, 'root'>> {
  readonly root?: NoteParam
}

const BASE: ExerciseChoice = {
  root: note('C'),
  kind: 'major',
  octaves: 1,
  start: 0,
  fingering: 'scale',
  quality: 'maj',
  inversion: 0,
  figure: '1234',
  voicing: 'close',
  from: 'root',
  tonality: 'major',
  hanon: 1,
  rhythm: 'even',
}

const allowed = <T>(value: T | undefined, allows: readonly T[] | true | undefined, own: T): T =>
  value !== undefined && (allows === true || allows?.includes(value)) ? value : own

type Sound = Pick<ExerciseChoice, 'kind' | 'quality' | 'tonality'>

const MINOR_THIRD = { steps: 2, semitones: 3 }

const hasMinorThird = (quality: ExerciseChoice['quality']): boolean =>
  qualityIntervals(quality).some(
    ({ steps, semitones }) => steps === MINOR_THIRD.steps && semitones === MINOR_THIRD.semitones,
  )

export function usualRoot(exercise: Exercise, pc: PitchClass, sound: Sound): SpelledNote {
  switch (exercise.fields.root) {
    case 'scale':
      return scaleRootSpelling(pc, sound.kind)
    case 'chord':
      return qualityRootSpelling(pc, sound.quality)
    case 'key':
      return tonicSpelling(pc, sound.tonality === 'minor')
  }
}

function keyWrittenFor(exercise: Exercise, root: SpelledNote, sound: Sound): Key {
  switch (exercise.fields.root) {
    case 'scale':
      return scaleKey(root, sound.kind)
    case 'chord':
      return { tonic: root, minor: hasMinorThird(sound.quality) }
    case 'key':
      return { tonic: root, minor: sound.tonality === 'minor' }
  }
}

const writtenRoot = (exercise: Exercise, root: SpelledNote, sound: Sound): SpelledNote =>
  isWrittenKey(keyWrittenFor(exercise, root, sound))
    ? root
    : usualRoot(exercise, pitchClassOf(root), sound)

export function exerciseChoice(exercise: Exercise, params: ExerciseParams): ExerciseChoice {
  const { fields } = exercise
  const own = { ...BASE, ...exercise.own }
  const kind = allowed(params.kind, fields.kind, own.kind)
  const startParam = fields.start ? (params.start ?? own.start) : own.start
  const start = startParam < scaleIntervals(kind).length ? startParam : 0
  const fingering = allowed(
    fields.fingering ? params.fingering : undefined,
    fingeringsOf(kind, start),
    ownFingering(kind, start),
  )
  const rest = {
    kind,
    octaves: allowed(params.octaves, fields.octaves, own.octaves),
    start,
    fingering,
    quality: allowed(params.quality, fields.quality, own.quality),
    inversion: allowed(params.inversion, fields.inversion, own.inversion),
    figure: allowed(params.figure, fields.figure, own.figure),
    voicing: allowed(params.voicing, fields.voicing, own.voicing),
    from: allowed(params.from, fields.from, own.from),
    tonality: allowed(params.tonality, fields.tonality, own.tonality),
    hanon: allowed(params.hanon, fields.hanon, own.hanon),
    rhythm: allowed(params.rhythm, fields.rhythm, own.rhythm),
    ...(fields.handOctaves && params.rhOctave !== undefined ? { rhOctave: params.rhOctave } : {}),
    ...(fields.handOctaves && params.lhOctave !== undefined ? { lhOctave: params.lhOctave } : {}),
  }
  const root = params.root ? noteFromParam(params.root) : own.root
  return { root: writtenRoot(exercise, root, rest), ...rest }
}
