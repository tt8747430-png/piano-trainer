import { qualityIntervals, type ChordKind } from './chord'
import { letterIndex, type SpelledNote } from './note'
import type { Numeral } from './numerals'

export const HARMONIC_FUNCTIONS = ['tonic', 'subdominant', 'dominant'] as const
export type HarmonicFunction = (typeof HARMONIC_FUNCTIONS)[number]

const hasSemitones = (quality: ChordKind, ...semitones: number[]): boolean => {
  const own = qualityIntervals(quality).map((interval) => interval.semitones % 12)
  return semitones.every((each) => own.includes(each))
}

const isDominantSeventh = (quality: ChordKind): boolean => hasSemitones(quality, 4, 10)
const isDiminished = (quality: ChordKind): boolean => hasSemitones(quality, 3, 6)

export function harmonicFunction(numeral: Numeral, minor: boolean): HarmonicFunction {
  const { degree, shift, quality } = numeral
  if (numeral.of) return harmonicFunction({ degree, shift, quality }, numeral.of.minor)
  switch (degree) {
    case 0:
    case 2:
      return 'tonic'
    case 1:
      return shift < 0 && isDominantSeventh(quality) ? 'dominant' : 'subdominant'
    case 3:
      return shift > 0 && isDiminished(quality) ? 'dominant' : 'subdominant'
    case 4:
      return 'dominant'
    case 5:
      return shift < 0 ? 'subdominant' : 'tonic'
    default:
      return shift < 0 && !minor && !isDominantSeventh(quality) && !isDiminished(quality)
        ? 'subdominant'
        : 'dominant'
  }
}

export const KEY_ROLES = ['home', 'away', 'tension'] as const
export type KeyRole = (typeof KEY_ROLES)[number]
const ROLE_OF: Readonly<Record<HarmonicFunction, KeyRole>> = {
  tonic: 'home',
  subdominant: 'away',
  dominant: 'tension',
}

export const ROLE_COLOURS = ['sad', 'soft', 'bright'] as const
export type RoleColour = (typeof ROLE_COLOURS)[number]

export interface RoleOf {
  readonly role: KeyRole
  readonly colour?: RoleColour
}

export function chordRole(numeral: Numeral, minor: boolean): RoleOf {
  const role = ROLE_OF[harmonicFunction(numeral, minor)]
  const { quality, degree, of } = numeral
  if (of) return { role }
  const minorChord = hasSemitones(quality, 3, 7)
  const majorChord = hasSemitones(quality, 4, 7)
  if (!minor && minorChord) return { role, colour: degree === 5 ? 'sad' : 'soft' }
  if (minor && majorChord && degree !== 4) return { role, colour: 'bright' }
  return { role }
}

export const ROOT_STEPS = ['fifth', 'third', 'second'] as const
export type RootStep = (typeof ROOT_STEPS)[number]

export interface RootMove {
  readonly by: RootStep
  readonly down: boolean
}

const MOVES: readonly RootMove[] = [
  { by: 'second', down: false },
  { by: 'third', down: false },
  { by: 'fifth', down: true },
  { by: 'fifth', down: false },
  { by: 'third', down: true },
  { by: 'second', down: true },
]

export function rootMove(from: SpelledNote, to: SpelledNote): RootMove | null {
  const up = (letterIndex(to.letter) - letterIndex(from.letter) + 7) % 7
  return MOVES[up - 1] ?? null
}

const STEP_NUMBERS: Readonly<Record<RootStep, number>> = { fifth: 5, third: 3, second: 2 }

export const rootMoveText = ({ by, down }: RootMove): string =>
  `${down ? '↓' : '↑'}${STEP_NUMBERS[by]}`

export const isStrongMove = ({ by, down }: RootMove): boolean => (by === 'second' ? !down : down)
