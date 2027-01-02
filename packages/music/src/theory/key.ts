import scaleRows from './data/scales.json'
import { intervalBetween, INTERVALS, isIntervalName, spellAbove } from './interval'
import {
  LETTERS,
  note,
  noteName,
  noteParam,
  parseNoteName,
  pitchClassOf,
  plainSpelling,
  rootSpelling,
  type Letter,
  type SpelledNote,
} from './note'
import { pitchClass, type PitchClass } from './pitch'

export const CHURCH_MODES = ['lydian', 'mixolydian', 'dorian', 'phrygian', 'locrian'] as const
export type ChurchMode = (typeof CHURCH_MODES)[number]
export const isChurchMode = (value: unknown): value is ChurchMode =>
  CHURCH_MODES.some((mode) => mode === value)

const scaleRow = (mode: ChurchMode) => {
  const row = scaleRows.find((each) => each.id === mode)
  if (!row) throw new Error(`scales.json has no ${mode}`)
  return row
}

const MODE_ABOVE_PARENT: ReadonlyMap<ChurchMode, number> = new Map(
  CHURCH_MODES.map((mode) => {
    const { intervals, related } = scaleRow(mode)
    const parent = related && intervals[related.degree]
    if (typeof parent !== 'string' || !isIntervalName(parent))
      throw new Error(`scales.json: ${mode} has no parent major`)
    return [mode, pitchClass(-INTERVALS[parent].semitones)]
  }),
)

export const modeAbove = (semitones: number): ChurchMode | undefined =>
  CHURCH_MODES.find((mode) => MODE_ABOVE_PARENT.get(mode) === pitchClass(semitones))

const fifthsOf = (semitones: number): number => {
  const fifths = pitchClass(7 * semitones)
  return fifths > 6 ? fifths - 12 : fifths
}

export const isMinorMode = (mode: ChurchMode): boolean => scaleRow(mode).minor

export interface Key {
  readonly tonic: SpelledNote
  readonly minor: boolean
  readonly mode?: ChurchMode
  readonly open?: true
}

export const modeKey = (tonic: SpelledNote, mode: ChurchMode): Key => ({
  tonic,
  minor: isMinorMode(mode),
  mode,
})

export const withoutMode = ({ mode: _mode, ...key }: Key): Key => key

const fifthsBelowMajor = (key: Pick<Key, 'minor' | 'mode'>): number =>
  key.mode ? fifthsOf(MODE_ABOVE_PARENT.get(key.mode) ?? 0) : key.minor ? 3 : 0

export const keyMovedTo = (key: Key, tonic: SpelledNote): Key =>
  key.open ? key : { ...key, tonic }

export const C_MAJOR: Key = { tonic: note('C'), minor: false }
export const OPEN_KEY: Key = { tonic: note('C'), minor: false, open: true }
export const OPEN_KEY_TEXT = 'open'
export function parseKey(text: string): Key | null {
  if (text === OPEN_KEY_TEXT) return OPEN_KEY
  const [name, mode] = text.split(' ')
  if (mode !== undefined) {
    const tonic = name === undefined ? null : parseNoteName(name)
    return tonic && isChurchMode(mode) ? modeKey(tonic, mode) : null
  }
  const minor = text.endsWith('m')
  const tonic = parseNoteName(minor ? text.slice(0, -1) : text)
  return tonic ? { tonic, minor } : null
}

export const keySymbol = (key: Key): string =>
  key.open
    ? OPEN_KEY_TEXT
    : key.mode
      ? `${noteName(key.tonic)} ${key.mode}`
      : noteName(key.tonic) + (key.minor ? 'm' : '')

const LETTER_FIFTHS: Readonly<Record<Letter, number>> = {
  F: -1,
  C: 0,
  G: 1,
  D: 2,
  A: 3,
  E: 4,
  B: 5,
}

export const keySignature = (key: Key): number =>
  LETTER_FIFTHS[key.tonic.letter] + 7 * key.tonic.accidental - fifthsBelowMajor(key)

export function signatureKey(count: number, minor: boolean, mode?: ChurchMode): Key {
  const fifths = count + fifthsBelowMajor({ minor, ...(mode ? { mode } : {}) })
  for (const accidental of [0, 1, -1] as const) {
    const letter = LETTERS.find((each) => LETTER_FIFTHS[each] + 7 * accidental === fifths)
    if (letter)
      return mode
        ? modeKey(note(letter, accidental), mode)
        : { tonic: note(letter, accidental), minor }
  }
  throw new RangeError(`No key signature writes ${count}`)
}

export const keyPrefersSharps = (key: Key): boolean => keySignature(key) > 0

const MOST_IN_SIGNATURE = 7

export const isWrittenKey = (key: Key): boolean => Math.abs(keySignature(key)) <= MOST_IN_SIGNATURE

export const writtenKey = (key: Key): Key =>
  isWrittenKey(key)
    ? key
    : keyMovedTo(key, tonicSpelling(pitchClassOf(key.tonic), key.minor, key.mode))

export function tonicSpelling(pc: PitchClass, minor: boolean, mode?: ChurchMode): SpelledNote {
  const sharp = plainSpelling(pc, true)
  const flat = plainSpelling(pc, false)
  const accidentals = (tonic: SpelledNote) =>
    Math.abs(keySignature(mode ? modeKey(tonic, mode) : { tonic, minor }))
  const difference = accidentals(sharp) - accidentals(flat)
  if (difference === 0) return rootSpelling(pc, false)
  return difference < 0 ? sharp : flat
}

const signsIn = (key: Key): number => Math.abs(keySignature(key))

export function keyOn(tonic: SpelledNote, minor: boolean): Key {
  const asSpelled = { tonic, minor }
  const easiest = { tonic: tonicSpelling(pitchClassOf(tonic), minor), minor }
  return isWrittenKey(asSpelled) && signsIn(asSpelled) <= signsIn(easiest) ? asSpelled : easiest
}

export function transposedKey(key: Key, semitones: number, chosen?: SpelledNote): Key {
  if (key.open) return key
  const landing = pitchClass(pitchClassOf(key.tonic) + semitones)
  if (chosen && pitchClassOf(chosen) === landing) {
    const named = keyMovedTo(key, chosen)
    if (isWrittenKey(named)) return named
  }
  return pitchClass(semitones) === 0
    ? key
    : keyMovedTo(key, tonicSpelling(landing, key.minor, key.mode))
}

export const TRANSPOSITION_RANGE = { min: -5, max: 6 } as const

export function transposition(from: SpelledNote, to: SpelledNote): number {
  const up = pitchClass(pitchClassOf(to) - pitchClassOf(from))
  return up > TRANSPOSITION_RANGE.max ? up - 12 : up
}

export function transposeNote(
  note: SpelledNote,
  from: SpelledNote,
  to: SpelledNote,
  most: 1 | 2 = 1,
): SpelledNote {
  const moved = spellAbove(to, intervalBetween(from, note))
  if (Math.abs(moved.accidental) <= most) return moved
  return plainSpelling(pitchClassOf(moved), moved.accidental > 0)
}

export type KeyParam = string & { readonly __brand: 'KeyParam' }

const isKeyParam = (text: string): text is KeyParam => /^[A-G](b{0,2}|#{0,2})m?$/.test(text)

export function keyParam(key: Key): KeyParam {
  const param = noteParam(key.tonic) + (key.minor ? 'm' : '')
  if (!isKeyParam(param)) throw new RangeError(`${param} is not a key`)
  return param
}

export const keyAndMode = (key: Key): { key: KeyParam; mode?: ChurchMode } => ({
  key: keyParam(key),
  ...(key.mode ? { mode: key.mode } : {}),
})

export function keyFromParam(param: KeyParam): Key {
  const key = parseKey(param)
  if (!key) throw new RangeError(`keyParam wrote ${param}, which is not a key`)
  return key
}

const SHARPS_IN_ORDER: readonly Letter[] = ['F', 'C', 'G', 'D', 'A', 'E', 'B']
const FLATS_IN_ORDER: readonly Letter[] = ['B', 'E', 'A', 'D', 'G', 'C', 'F']

export function signatureNotes(key: Key): SpelledNote[] {
  const count = keySignature(key)
  const letters = count > 0 ? SHARPS_IN_ORDER : FLATS_IN_ORDER
  return letters.slice(0, Math.abs(count)).map((letter) => note(letter, count > 0 ? 1 : -1))
}
