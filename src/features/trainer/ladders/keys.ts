import {
  C_MAJOR,
  CIRCLE_OF_FIFTHS,
  diatonicChords,
  keySignature,
  numeralText,
  type Key,
} from '@piano/music'

export const MAJORS = CIRCLE_OF_FIFTHS.map((place) => place.major)
export const MINORS = CIRCLE_OF_FIFTHS.map((place) => place.minor)
export const upTo = (keys: readonly Key[], count: number) =>
  keys.filter((key) => Math.abs(keySignature(key)) <= count)

export const SIGNATURE_LEVELS = ['up-to-two', 'up-to-four', 'majors', 'minors', 'all'] as const
type SignatureLevel = (typeof SIGNATURE_LEVELS)[number]

export const SIGNATURE_LEVEL: Readonly<Record<SignatureLevel, readonly Key[]>> = {
  'up-to-two': upTo(MAJORS, 2),
  'up-to-four': upTo(MAJORS, 4),
  majors: MAJORS,
  minors: MINORS,
  all: [...MAJORS, ...MINORS],
}

export const DEGREE_LEVELS = ['c-g-f', 'up-to-three', 'majors', 'minors', 'all'] as const
type DegreeLevel = (typeof DEGREE_LEVELS)[number]

export const DEGREE_LEVEL: Readonly<Record<DegreeLevel, readonly Key[]>> = {
  'c-g-f': upTo(MAJORS, 1),
  'up-to-three': upTo(MAJORS, 3),
  majors: MAJORS,
  minors: upTo(MINORS, 3),
  all: [...MAJORS, ...MINORS],
}

export const ROLE_LEVELS = ['primary', 'with-vi', 'with-ii-iii', 'all-major', 'minor'] as const
type RoleLevel = (typeof ROLE_LEVELS)[number]

const ROLE_MAJORS = upTo(MAJORS, 3)
const ROLE_MINORS = upTo(MINORS, 3)
const ALL_DEGREES = [0, 1, 2, 3, 4, 5, 6]

const numeralsOn = (minor: boolean, degrees: readonly number[]): readonly string[] =>
  diatonicChords({ ...C_MAJOR, minor }, 'triads')
    .filter((chord) => degrees.includes(chord.degree))
    .map((chord) => numeralText(chord.numeral))

export const ROLE_LEVEL: Readonly<
  Record<RoleLevel, { readonly keys: readonly Key[]; readonly numerals: readonly string[] }>
> = {
  primary: { keys: ROLE_MAJORS, numerals: numeralsOn(false, [0, 3, 4]) },
  'with-vi': { keys: ROLE_MAJORS, numerals: numeralsOn(false, [0, 3, 4, 5]) },
  'with-ii-iii': { keys: ROLE_MAJORS, numerals: numeralsOn(false, [0, 1, 2, 3, 4, 5]) },
  'all-major': { keys: ROLE_MAJORS, numerals: numeralsOn(false, ALL_DEGREES) },
  minor: { keys: ROLE_MINORS, numerals: numeralsOn(true, ALL_DEGREES) },
}

export const PROGRESSION_LEVELS = ['primary', 'pop', 'jazz', 'minor'] as const
type ProgressionLevel = (typeof PROGRESSION_LEVELS)[number]

export const PROGRESSION_LEVEL: Readonly<
  Record<ProgressionLevel, { readonly keys: readonly Key[]; readonly lines: readonly string[] }>
> = {
  primary: { keys: ROLE_MAJORS, lines: ['I IV V I', 'I V IV I', 'I IV I V', 'I V I IV'] },
  pop: { keys: ROLE_MAJORS, lines: ['I V vi IV', 'I vi IV V', 'I IV vi V', 'vi IV I V'] },
  jazz: { keys: ROLE_MAJORS, lines: ['ii V I', 'I vi ii V', 'iii vi ii V', 'I IV ii V'] },
  minor: { keys: ROLE_MINORS, lines: ['i iv V i', 'i VI VII i', 'i VII VI V', 'i iv VII III'] },
}
