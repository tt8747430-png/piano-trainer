import { midi, pitchClass, type Midi, type PitchClass } from './pitch'

export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const
export type Letter = (typeof LETTERS)[number]

const ACCIDENTALS = [-3, -2, -1, 0, 1, 2, 3] as const
export type Accidental = (typeof ACCIDENTALS)[number]
export const isAccidental = (semitones: number): semitones is Accidental =>
  ACCIDENTALS.some((accidental) => accidental === semitones)

export interface StaffStep {
  readonly step: number
  readonly accidental: Accidental
}

export interface SpelledNote {
  readonly letter: Letter
  readonly accidental: Accidental
}

const NATURAL_PITCHES: Readonly<Record<Letter, number>> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
}

const ACCIDENTAL_SIGNS: Readonly<Record<Accidental, string>> = {
  [-3]: '♭𝄫',
  [-2]: '𝄫',
  [-1]: '♭',
  0: '',
  1: '#',
  2: '𝄪',
  3: '#𝄪',
}

const ACCIDENTALS_WRITTEN = new Map<string, Accidental>([
  ['', 0],
  ['b', -1],
  ['♭', -1],
  ['bb', -2],
  ['♭♭', -2],
  ['𝄫', -2],
  ['#', 1],
  ['♯', 1],
  ['##', 2],
  ['♯♯', 2],
  ['𝄪', 2],
  ['bbb', -3],
  ['♭♭♭', -3],
  ['♭𝄫', -3],
  ['###', 3],
  ['♯♯♯', 3],
  ['#𝄪', 3],
  ['♯𝄪', 3],
])

export const note = (letter: Letter, accidental: Accidental = 0): SpelledNote => ({
  letter,
  accidental,
})

export const letterIndex = (letter: Letter): number => LETTERS.indexOf(letter)

export function letterAt(index: number): Letter {
  const letter = LETTERS[((index % 7) + 7) % 7]
  if (letter === undefined) throw new RangeError(`A letter is at a whole number, not ${index}`)
  return letter
}

export const naturalPitch = (letter: Letter): number => NATURAL_PITCHES[letter]

export const plainSemitones = (steps: number): number => naturalPitch(letterAt(steps))

export const accidentalSign = (semitones: number): string | undefined =>
  isAccidental(semitones) ? ACCIDENTAL_SIGNS[semitones] : undefined

export const pitchClassOf = (spelled: SpelledNote): PitchClass =>
  pitchClass(naturalPitch(spelled.letter) + spelled.accidental)

export const midiOf = (spelled: SpelledNote, octave: number): Midi =>
  midi(12 * (octave + 1) + naturalPitch(spelled.letter) + spelled.accidental)

export function parseNoteInOctave(
  text: string,
): { readonly note: SpelledNote; readonly midi: Midi } | null {
  const match = /^(.+?)(-?\d)$/.exec(text)
  const spelled = match?.[1] === undefined ? null : parseNoteName(match[1])
  if (!match || !spelled) return null
  const key = 12 * (Number(match[2]) + 1) + naturalPitch(spelled.letter) + spelled.accidental
  return key < 0 || key > 127 ? null : { note: spelled, midi: midi(key) }
}

export const writtenOctave = (key: Midi, spelled: SpelledNote): number =>
  Math.floor((key - spelled.accidental) / 12) - 1

export const noteName = (spelled: SpelledNote): string =>
  spelled.letter + ACCIDENTAL_SIGNS[spelled.accidental]

export const writtenName = (key: Midi, spelled: SpelledNote, shift = 0): string =>
  `${noteName(spelled)}${writtenOctave(key, spelled) + shift}`

const isLetter = (value: string): value is Letter => LETTERS.some((letter) => letter === value)

export function parseNoteName(text: string): SpelledNote | null {
  const letter = text.charAt(0)
  const accidental = ACCIDENTALS_WRITTEN.get(text.slice(1))
  if (!isLetter(letter) || accidental === undefined) return null
  return note(letter, accidental)
}

const SHARP_SPELLINGS: readonly SpelledNote[] = [
  note('C'),
  note('C', 1),
  note('D'),
  note('D', 1),
  note('E'),
  note('F'),
  note('F', 1),
  note('G'),
  note('G', 1),
  note('A'),
  note('A', 1),
  note('B'),
]
const FLAT_SPELLINGS: readonly SpelledNote[] = [
  note('C'),
  note('D', -1),
  note('D'),
  note('E', -1),
  note('E'),
  note('F'),
  note('G', -1),
  note('G'),
  note('A', -1),
  note('A'),
  note('B', -1),
  note('B'),
]

export function plainSpelling(pc: PitchClass, preferSharps: boolean): SpelledNote {
  const spelled = (preferSharps ? SHARP_SPELLINGS : FLAT_SPELLINGS)[pc]
  if (!spelled) throw new RangeError(`${pc} is not a pitch class`)
  return spelled
}

export function plainRoot(spelled: SpelledNote): SpelledNote {
  const odd =
    Math.abs(spelled.accidental) === 2 ||
    (spelled.accidental === -1 && (spelled.letter === 'F' || spelled.letter === 'C')) ||
    (spelled.accidental === 1 && (spelled.letter === 'E' || spelled.letter === 'B'))
  return odd ? plainSpelling(pitchClassOf(spelled), spelled.accidental > 0) : spelled
}

export function rootSpelling(pc: PitchClass, preferSharps: boolean): SpelledNote {
  switch (pc) {
    case 1:
      return preferSharps ? note('C', 1) : note('D', -1)
    case 3:
      return note('E', -1)
    case 6:
      return note('F', 1)
    case 8:
      return preferSharps ? note('G', 1) : note('A', -1)
    case 10:
      return note('B', -1)
    default:
      return plainSpelling(pc, false)
  }
}

export const sameNote = (a: SpelledNote, b: SpelledNote): boolean =>
  a.letter === b.letter && a.accidental === b.accidental

export type NoteParam = string & { readonly __brand: 'NoteParam' }

const isNoteParam = (text: string): text is NoteParam => /^[A-G](b{0,2}|#{0,2})$/.test(text)

export function noteParam(spelled: SpelledNote): NoteParam {
  const { letter, accidental } =
    Math.abs(spelled.accidental) > 2
      ? plainSpelling(pitchClassOf(spelled), spelled.accidental > 0)
      : spelled
  const param = letter + (accidental < 0 ? 'b'.repeat(-accidental) : '#'.repeat(accidental))
  if (!isNoteParam(param)) throw new RangeError(`${param} is not a note`)
  return param
}

export function noteFromParam(param: NoteParam): SpelledNote {
  const spelled = parseNoteName(param)
  if (!spelled) throw new RangeError(`noteParam wrote ${param}, which is not a note`)
  return spelled
}

export function otherSpelling(spelled: SpelledNote): SpelledNote {
  const pc = pitchClassOf(spelled)
  const spellings = LETTERS.flatMap((letter) => {
    const accidental = pitchClass(pc - naturalPitch(letter))
    const signed = accidental > 6 ? accidental - 12 : accidental
    return Math.abs(signed) <= 1 && isAccidental(signed) ? [note(letter, signed)] : []
  })
  const at = spellings.findIndex((candidate) => sameNote(candidate, spelled))
  return spellings[(at + 1) % spellings.length] ?? spelled
}
