import { isOneOf } from '@piano/ui/lib'

export const TRAINER_IDS = [
  'chords',
  'intervals',
  'build-scale',
  'scales-by-ear',
  'progressions-by-ear',
  'cadences',
  'reading-notes',
  'key-signatures',
  'key-degrees',
  'chord-role',
  'terms',
] as const
export type TrainerId = (typeof TRAINER_IDS)[number]
export const isTrainerId = isOneOf(TRAINER_IDS)

export const ROUNDS = [10, 20, 0] as const
type Rounds = (typeof ROUNDS)[number]
export const isRounds = isOneOf(ROUNDS)

export const CUSTOM = 'custom'

export const DRILLS = ['flashcards', 'quiz', 'entry', 'ear'] as const
export type Drill = (typeof DRILLS)[number]
export const isDrill = isOneOf(DRILLS)

const DRILLED: readonly string[] = ['chords', 'intervals', 'cadences'] satisfies TrainerId[]
export const drillsOf = (trainerId: string): readonly Drill[] =>
  DRILLED.includes(trainerId) ? DRILLS : []

export function runPlaceOf(
  key: string,
): { readonly trainerId: TrainerId; readonly drill?: Drill; readonly level: string } | null {
  const [id = '', ...rest] = key.split(':')
  if (!isTrainerId(id)) return null
  const level = rest.at(-1)
  if (level === undefined) return null
  const drill = rest.length === 2 ? rest[0] : undefined
  return isDrill(drill) ? { trainerId: id, drill, level } : { trainerId: id, level }
}

export const CARD_SIDES = ['name', 'keys', 'staff'] as const
export type CardSide = (typeof CARD_SIDES)[number]
export const isCardSide = isOneOf(CARD_SIDES)

export const TIME_LIMITS = [5, 10, 20, 30] as const
type TimeLimit = (typeof TIME_LIMITS)[number]
export const isTimeLimit = isOneOf(TIME_LIMITS)

export interface TrainerView {
  readonly level?: string
  readonly rounds: Rounds
  readonly drill?: Drill
  readonly show?: CardSide
  readonly limit?: TimeLimit
  readonly chords?: string
  readonly roots?: string
  readonly inversions?: boolean
  readonly scales?: string
  readonly intervals?: string
  readonly ways?: string
  readonly arpeggio?: boolean
  readonly kinds?: string
  readonly descending?: boolean
  readonly from?: string
  readonly to?: string
  readonly accidentals?: boolean
}

export const isLevelParam = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-z][a-z0-9-]*$/.test(value)

export function readList<T extends string>(raw: unknown, values: readonly T[]): T[] {
  const written = typeof raw === 'string' ? raw.split('.') : []
  return values.filter((value) => written.includes(value))
}

export const listParam = (values: readonly string[]): string => values.join('.')
