import {
  CIRCLE_OF_FIFTHS,
  keySignature,
  midi,
  numeralChord,
  parseNumerals,
  pitchClassOf,
  spellChord,
  type Key,
  type Midi,
  type SpelledNote,
} from '@/shared/lib/music'

export const CADENCES = [
  'authentic',
  'perfect',
  'imperfect',
  'plagal',
  'half',
  'deceptive',
  'phrygian',
] as const
export type Cadence = (typeof CADENCES)[number]

interface WrittenChord {
  readonly numeral: string
  readonly voices: readonly (readonly [tone: number, semitones: number])[]
}

interface CadenceShape {
  readonly chords: readonly [WrittenChord, WrittenChord]
  readonly plays: { readonly at: 0 | 1; readonly inversion: number | null }
}

const chord = (numeral: string, ...voices: (readonly [number, number])[]): WrittenChord => ({
  numeral,
  voices,
})

const MAJOR_TONIC = chord('I', [0, -12], [1, 4], [2, 7], [0, 12])
const MINOR_TONIC = chord('i', [0, -12], [1, 3], [2, 7], [0, 12])
const DOMINANT = chord('V', [0, -17], [2, 2], [0, 7], [1, 11])

const perfect = (tonic: WrittenChord): CadenceShape => ({
  chords: [DOMINANT, tonic],
  plays: { at: 0, inversion: 0 },
})

const SHAPES: Readonly<Record<'major' | 'minor', Partial<Record<Cadence, CadenceShape>>>> = {
  major: {
    authentic: { ...perfect(MAJOR_TONIC), plays: { at: 0, inversion: null } },
    perfect: perfect(MAJOR_TONIC),
    imperfect: {
      chords: [
        chord('V', [1, -13], [0, -5], [2, 2], [0, 7]),
        chord('I', [0, -12], [2, -5], [0, 0], [1, 4]),
      ],
      plays: { at: 0, inversion: 1 },
    },
    plagal: {
      chords: [chord('IV', [0, -19], [0, 5], [1, 9], [2, 12]), MAJOR_TONIC],
      plays: { at: 0, inversion: null },
    },
    half: {
      chords: [
        chord('IV', [0, -7], [2, 0], [0, 5], [1, 9]),
        chord('V', [0, -17], [1, -1], [2, 2], [0, 7]),
      ],
      plays: { at: 1, inversion: null },
    },
    deceptive: {
      chords: [DOMINANT, chord('vi', [0, -15], [2, 4], [0, 9], [1, 12])],
      plays: { at: 1, inversion: null },
    },
  },
  minor: {
    authentic: { ...perfect(MINOR_TONIC), plays: { at: 0, inversion: null } },
    perfect: perfect(MINOR_TONIC),
    imperfect: {
      chords: [
        chord('V', [1, -13], [0, -5], [2, 2], [0, 7]),
        chord('i', [0, -12], [2, -5], [0, 0], [1, 3]),
      ],
      plays: { at: 0, inversion: 1 },
    },
    plagal: {
      chords: [chord('iv', [0, -19], [0, 5], [1, 8], [2, 12]), MINOR_TONIC],
      plays: { at: 0, inversion: null },
    },
    half: {
      chords: [
        chord('iv', [0, -7], [2, 0], [0, 5], [1, 8]),
        chord('V', [0, -17], [1, -1], [2, 2], [0, 7]),
      ],
      plays: { at: 1, inversion: null },
    },
    deceptive: {
      chords: [DOMINANT, chord('VI', [0, -16], [2, 3], [0, 8], [1, 12])],
      plays: { at: 1, inversion: null },
    },
    phrygian: {
      chords: [
        chord('iv', [1, -16], [2, 0], [0, 5], [1, 8]),
        chord('V', [0, -17], [1, -1], [2, 2], [0, 7]),
      ],
      plays: { at: 0, inversion: 1 },
    },
  },
}

export interface VoicedKey {
  readonly midi: Midi
  readonly note: SpelledNote
}

export interface VoicedChord {
  readonly numeral: string
  readonly root: SpelledNote
  readonly inversion: number
  readonly keys: readonly VoicedKey[]
}

export interface CadenceVoicing {
  readonly tonic: VoicedChord
  readonly chords: readonly [VoicedChord, VoicedChord]
}

const shapeOf = (cadence: Cadence, key: Key): CadenceShape | undefined =>
  SHAPES[key.minor ? 'minor' : 'major'][cadence]

export const cadenceIn = (cadence: Cadence, key: Key): boolean =>
  shapeOf(cadence, key) !== undefined

const shiftOf = (key: Key): number => {
  const pc = pitchClassOf(key.tonic)
  return pc <= 6 ? pc : pc - 12
}

function voice(written: WrittenChord, key: Key): VoicedChord {
  const [numeral] = parseNumerals(written.numeral) ?? []
  if (!numeral) throw new RangeError(`${written.numeral} is not a numeral`)
  const { root, quality } = numeralChord(numeral, key, 'triads')
  const tones = spellChord(root, quality)
  const shift = shiftOf(key)
  const keys = written.voices.map(([index, semitones]) => {
    const tone = tones[index]
    if (!tone) throw new RangeError(`${written.numeral} has no tone ${index}`)
    return { midi: midi(60 + shift + semitones), note: tone.note }
  })
  return { numeral: written.numeral, root, inversion: written.voices[0]?.[0] ?? 0, keys }
}

export function voiceCadence(cadence: Cadence, key: Key): CadenceVoicing {
  const shape = shapeOf(cadence, key)
  if (!shape) throw new RangeError(`A ${key.minor ? 'minor' : 'major'} key has no ${cadence}`)
  const [first, last] = shape.chords
  return {
    tonic: voice(key.minor ? MINOR_TONIC : MAJOR_TONIC, key),
    chords: [voice(first, key), voice(last, key)],
  }
}

export function cadencePlays(
  cadence: Cadence,
  key: Key,
): { readonly at: 0 | 1; readonly inversion: number | null } {
  const shape = shapeOf(cadence, key)
  if (!shape) throw new RangeError(`A ${key.minor ? 'minor' : 'major'} key has no ${cadence}`)
  return shape.plays
}

export const figured = (chord: VoicedChord): string =>
  `${chord.numeral}${['', '6', '64'][chord.inversion] ?? ''}`

export const cadenceNumerals = (voicing: CadenceVoicing): string =>
  voicing.chords.map(figured).join('–')

const MAJORS = CIRCLE_OF_FIFTHS.map((place) => place.major)
const MINORS = CIRCLE_OF_FIFTHS.map((place) => place.minor)
const upToThree = (keys: readonly Key[]) => keys.filter((key) => Math.abs(keySignature(key)) <= 3)

export const CADENCE_LEVELS = ['four', 'perfect-imperfect', 'minor', 'all'] as const
type CadenceLevel = (typeof CADENCE_LEVELS)[number]

export const CADENCE_LEVEL: Readonly<
  Record<CadenceLevel, { readonly keys: readonly Key[]; readonly cadences: readonly Cadence[] }>
> = {
  four: { keys: upToThree(MAJORS), cadences: ['authentic', 'plagal', 'half', 'deceptive'] },
  'perfect-imperfect': {
    keys: upToThree(MAJORS),
    cadences: ['perfect', 'imperfect', 'plagal', 'half', 'deceptive'],
  },
  minor: {
    keys: upToThree(MINORS),
    cadences: ['authentic', 'plagal', 'half', 'deceptive', 'phrygian'],
  },
  all: {
    keys: [...upToThree(MAJORS), ...upToThree(MINORS)],
    cadences: ['perfect', 'imperfect', 'plagal', 'half', 'deceptive', 'phrygian'],
  },
}
