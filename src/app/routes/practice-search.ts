import { isOneOf } from '@piano/ui/lib'
import { isStage, isStepId, type StepId } from '@/entities/step'
import {
  isCardSide,
  isDrill,
  isLevelParam,
  isRounds,
  isTimeLimit,
  type TrainerView,
} from '@/features/trainer'
import {
  isExerciseShelf,
  isHanonNumber,
  isHanonRhythm,
  isOctaves,
  isTonality,
  type ExerciseShelf,
} from '@/entities/exercise'
import type { ExercisePageSearch } from '@/pages/exercise'
import { PATTERN_FEELS, PATTERN_TEXTURES } from '@/entities/pattern'
import { KEY_MODES, PRACTICE_SORTS, type PracticeLibraryView } from '@/features/manage-items'
import { readNote, readText, valueOr, wholeIn } from '@/shared/lib'
import { noteParam, parseNoteInOctave, PIANO } from '@piano/music'
import { TEMPO_RANGE } from '@/shared/lib/schedule'
import { isHands, routeSearch, type Input, type Raw } from './read-search'

interface CheckSearch {
  readonly of?: StepId
}
export function validateCheckSearch(input: Input<CheckSearch>): CheckSearch {
  const raw: Raw = input
  return { of: isStepId(raw.of) ? raw.of : undefined }
}

const TRAINER_DEFAULTS: TrainerView = { rounds: 10 }
const list = (raw: unknown) =>
  typeof raw === 'string' && /^[a-zA-Z0-9]+(\.[a-zA-Z0-9]+)*$/.test(raw) ? raw : undefined
const notes = (raw: unknown) =>
  typeof raw === 'string' && /^[A-G](#|b)?(\.[A-G](#|b)?)*$/.test(raw) ? raw : undefined
const on = (raw: unknown) => (raw === true ? true : undefined)
const either = <T>(is: (value: unknown) => value is T, raw: unknown) => (is(raw) ? raw : undefined)
const noteInOctave = (raw: unknown) => {
  if (typeof raw !== 'string') return undefined
  const key = parseNoteInOctave(raw)?.midi
  return key !== undefined && key >= PIANO.from && key <= PIANO.to ? raw : undefined
}
export function readTrainerSearch(raw: Raw): TrainerView {
  return {
    level: isLevelParam(raw.level) ? raw.level : undefined,
    rounds: valueOr(isRounds, raw.rounds, TRAINER_DEFAULTS.rounds),
    drill: either(isDrill, raw.drill),
    show: either(isCardSide, raw.show),
    limit: either(isTimeLimit, raw.limit),
    chords: list(raw.chords),
    roots: notes(raw.roots),
    inversions: on(raw.inversions),
    scales: list(raw.scales),
    intervals: list(raw.intervals),
    ways: list(raw.ways),
    arpeggio: on(raw.arpeggio),
    kinds: list(raw.kinds),
    descending: on(raw.descending),
    from: noteInOctave(raw.from),
    to: noteInOctave(raw.to),
    accidentals: on(raw.accidentals),
  }
}
export const trainerSearch = routeSearch(readTrainerSearch, TRAINER_DEFAULTS)

const EXERCISE_PAGE_DEFAULTS: ExercisePageSearch = {}
function readExercisePageSearch(raw: Raw): ExercisePageSearch {
  const root = readNote(raw.root)
  return {
    root: root ? noteParam(root) : undefined,
    tonality: isTonality(raw.tonality) ? raw.tonality : undefined,
    hands: isHands(raw.hands) ? raw.hands : undefined,
    octaves: isOctaves(raw.octaves) ? raw.octaves : undefined,
    tempo: wholeIn(raw.tempo, TEMPO_RANGE.min, TEMPO_RANGE.max, undefined),
    hanon: isHanonNumber(raw.hanon) ? raw.hanon : undefined,
    rhythm: isHanonRhythm(raw.rhythm) ? raw.rhythm : undefined,
    order: raw.order === 'chromatic' ? 'chromatic' : undefined,
    target: wholeIn(raw.target, TEMPO_RANGE.min, TEMPO_RANGE.max, undefined),
  }
}
export const exercisePageSearch = routeSearch(readExercisePageSearch, EXERCISE_PAGE_DEFAULTS)

const PRACTICE_LIBRARY_DEFAULTS: PracticeLibraryView = {
  q: '',
  sort: 'group',
  place: 'all',
  stage: 'any',
  mode: 'any',
  texture: 'any',
  feel: 'any',
}
const isKeyMode = isOneOf(KEY_MODES)
const isTexture = isOneOf(PATTERN_TEXTURES)
const isFeel = isOneOf(PATTERN_FEELS)
const isPracticeSort = isOneOf(PRACTICE_SORTS)
export function readPracticeLibrarySearch(raw: Raw): PracticeLibraryView {
  return {
    q: readText(raw.q, PRACTICE_LIBRARY_DEFAULTS.q),
    sort: isPracticeSort(raw.sort) ? raw.sort : PRACTICE_LIBRARY_DEFAULTS.sort,
    place:
      typeof raw.place === 'string' && /^[a-z0-9-]{1,40}$/i.test(raw.place)
        ? raw.place
        : PRACTICE_LIBRARY_DEFAULTS.place,
    stage: isStage(raw.stage) ? raw.stage : PRACTICE_LIBRARY_DEFAULTS.stage,
    mode: isKeyMode(raw.mode) ? raw.mode : PRACTICE_LIBRARY_DEFAULTS.mode,
    texture: isTexture(raw.texture) ? raw.texture : PRACTICE_LIBRARY_DEFAULTS.texture,
    feel: isFeel(raw.feel) ? raw.feel : PRACTICE_LIBRARY_DEFAULTS.feel,
  }
}
export const PRACTICE_LIBRARY_KEPT = [
  'place',
  'sort',
] as const satisfies readonly (keyof PracticeLibraryView)[]
export const practiceLibrarySearch = routeSearch(
  readPracticeLibrarySearch,
  PRACTICE_LIBRARY_DEFAULTS,
)

interface ExercisesSearch extends PracticeLibraryView {
  readonly book: ExerciseShelf
}
const EXERCISES_DEFAULTS: ExercisesSearch = {
  ...PRACTICE_LIBRARY_DEFAULTS,
  book: 'technique',
}
export function readExercisesSearch(raw: Raw): ExercisesSearch {
  return {
    ...readPracticeLibrarySearch(raw),
    book: isExerciseShelf(raw.book) ? raw.book : EXERCISES_DEFAULTS.book,
  }
}
export const exercisesSearch = routeSearch(readExercisesSearch, EXERCISES_DEFAULTS)
