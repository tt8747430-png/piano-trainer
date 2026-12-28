import { printedNote } from './chord-symbol'
import { plainSpelling, writtenOctave, type Letter, type SpelledNote } from './note'
import { midi, pitchClass, type Midi } from './pitch'

export const MIDDLE_C: Midi = midi(60)

const BLACK = new Set([1, 3, 6, 8, 10])

export const isBlackKey = (key: Midi): boolean => BLACK.has(pitchClass(key))

export const MIDDLE_C_NAMES = ['C3', 'C4', 'C5'] as const
export type MiddleCName = (typeof MIDDLE_C_NAMES)[number]
export const octaveShift = (middleC: MiddleCName): number => MIDDLE_C_NAMES.indexOf(middleC) - 1

export const NOTE_NAMINGS = ['letters', 'syllables', 'german'] as const
export type NoteNaming = (typeof NOTE_NAMINGS)[number]
export type NoteSpeller = (spelled: SpelledNote) => string

export function noteSpeller(
  naming: NoteNaming,
  syllables: Readonly<Record<Letter, string>>,
): NoteSpeller {
  if (naming === 'letters') return printedNote
  if (naming === 'syllables')
    return (spelled) => syllables[spelled.letter] + printedNote(spelled).slice(1)
  return (spelled) => {
    const printed = printedNote(spelled)
    if (spelled.letter !== 'B') return printed
    return spelled.accidental === -1 ? 'B' : 'H' + printed.slice(1)
  }
}

export type PitchNamer = (key: Midi, spelled?: SpelledNote) => string

export const pitchNamer =
  (shift: number, spell: NoteSpeller): PitchNamer =>
  (key, spelled = plainSpelling(pitchClass(key), true)) =>
    `${spell(spelled)}${writtenOctave(key, spelled) + shift}`

export interface KeyRange {
  readonly from: Midi
  readonly to: Midi
}

export const PIANO: KeyRange = { from: midi(21), to: midi(108) }

export const onThePiano = (key: number): Midi =>
  midi(
    key < PIANO.from
      ? key + 12 * Math.ceil((PIANO.from - key) / 12)
      : key > PIANO.to
        ? key - 12 * Math.ceil((key - PIANO.to) / 12)
        : key,
  )

export const WHITE_KEYS: readonly Midi[] = Array.from({ length: 88 }, (_, at) =>
  midi(21 + at),
).filter((key) => !isBlackKey(key))

export const DIAGRAM_KEYS: KeyRange = { from: midi(53), to: midi(71) }

export const MIDDLE_OCTAVES: KeyRange = { from: MIDDLE_C, to: midi(83) }

export function rangeOf(keys: readonly Midi[]): KeyRange | undefined {
  if (keys.length === 0) return undefined
  return { from: midi(Math.min(...keys)), to: midi(Math.max(...keys)) }
}

export function keyboardRange(keys: readonly Midi[], least: KeyRange): KeyRange {
  if (keys.length === 0) return least
  const low = Math.min(...keys)
  const high = Math.max(...keys)
  return {
    from: low < least.from ? midi(low - pitchClass(low)) : least.from,
    to: high > least.to ? midi(high + 11 - pitchClass(high)) : least.to,
  }
}

export interface KeysAround {
  readonly phone: KeyRange
  readonly laptop: KeyRange
}

export const keysAround = (
  key: number,
  phone: readonly [below: number, above: number],
  laptop: readonly [below: number, above: number],
): KeysAround => ({
  phone: whiteEnds(key - phone[0], key + phone[1]),
  laptop: whiteEnds(key - laptop[0], key + laptop[1]),
})

const whiteEnds = (from: number, to: number): KeyRange => ({
  from: midi(isBlackKey(midi(from)) ? from - 1 : from),
  to: midi(isBlackKey(midi(to)) ? to - 1 : to),
})
