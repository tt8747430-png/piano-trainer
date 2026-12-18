import cadenceRows from '../data/cadences.json'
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

type Voice = readonly [tone: number, semitones: number]

interface WrittenChord {
  readonly numeral: string
  readonly voices: readonly Voice[]
}

interface CadencePlays {
  readonly at: 0 | 1
  readonly inversion: number | null
}

interface CadenceShape {
  readonly chords: readonly [WrittenChord, WrittenChord]
  readonly plays: CadencePlays
}

type Mode = 'major' | 'minor'

const isCadence = (value: string): value is Cadence => CADENCES.some((each) => each === value)

function writtenOf(row: { numeral: string; voices: readonly (readonly number[])[] }): WrittenChord {
  if (!parseNumerals(row.numeral)?.length)
    throw new Error(`Cadences: "${row.numeral}" is not a numeral`)
  return {
    numeral: row.numeral,
    voices: row.voices.map(([tone, semitones, ...rest]): Voice => {
      if (tone === undefined || semitones === undefined || rest.length > 0 || tone < 0 || tone > 2)
        throw new Error(`Cadences: ${row.numeral} has a voice that is not [tone 0-2, semitones]`)
      return [tone, semitones]
    }),
  }
}

function shapesOf(mode: Mode): Readonly<Partial<Record<Cadence, CadenceShape>>> {
  return Object.fromEntries(
    Object.entries(cadenceRows.shapes[mode]).map(([cadence, row]) => {
      const [first, last, ...more] = row.chords
      const { at, inversion } = row.plays
      if (!isCadence(cadence)) throw new Error(`Cadences: no cadence "${cadence}"`)
      if (!first || !last || more.length > 0)
        throw new Error(`Cadence "${cadence}" needs two chords`)
      if (at !== 0 && at !== 1) throw new Error(`Cadence "${cadence}" plays chord 0 or 1`)
      return [cadence, { chords: [writtenOf(first), writtenOf(last)], plays: { at, inversion } }]
    }),
  )
}

const TONIC: Readonly<Record<Mode, WrittenChord>> = {
  major: writtenOf(cadenceRows.tonic.major),
  minor: writtenOf(cadenceRows.tonic.minor),
}

const SHAPES: Readonly<Record<Mode, Partial<Record<Cadence, CadenceShape>>>> = {
  major: shapesOf('major'),
  minor: shapesOf('minor'),
}

interface VoicedKey {
  readonly midi: Midi
  readonly note: SpelledNote
}

interface VoicedChord {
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
    tonic: voice(TONIC[key.minor ? 'minor' : 'major'], key),
    chords: [voice(first, key), voice(last, key)],
  }
}

export function cadencePlays(cadence: Cadence, key: Key): CadencePlays {
  const shape = shapeOf(cadence, key)
  if (!shape) throw new RangeError(`A ${key.minor ? 'minor' : 'major'} key has no ${cadence}`)
  return shape.plays
}

const figured = (chord: VoicedChord): string =>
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
