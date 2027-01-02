import { expect, it } from 'vitest'
import {
  C_MAJOR,
  note,
  noteName,
  numeralChord,
  parseKey,
  parseNumerals,
  printedChord,
  writtenKey,
  type Chord,
} from '@piano/music'
import {
  chordChanges,
  diatonically,
  overTheRootDrill,
  shuffled,
  type ChordDrill,
} from './chord-drills'

it('shuffles two chords into the other order than the changes', () => {
  const chords = [
    { root: note('C'), quality: 'maj' },
    { root: note('F'), quality: 'maj' },
  ] as const
  expect(chordChanges(chords, C_MAJOR)?.line).toBe('C · F · C …')
  expect(shuffled(chords, C_MAJOR)?.line).toBe('F · C …')
})

const words = { hands: (_: string, right: string) => right, next: (line: string) => line }

function opened(drill: ChordDrill | null): string | undefined {
  const key = drill && parseKey(drill.key)
  const [first] = (drill && parseNumerals(drill.numerals)) ?? []
  if (!key || !first) return undefined
  return printedChord(numeralChord(first, writtenKey(key), 'triads'))
}

it.each<[string, Chord]>([
  ['G♯m', { root: note('G', 1), quality: 'min' }],
  ['D♯m7', { root: note('D', 1), quality: 'm7' }],
  ['D♭m', { root: note('D', -1), quality: 'min' }],
  ['D♯', { root: note('D', 1), quality: 'maj' }],
  ['C♭m', { root: note('C', -1), quality: 'min' }],
])('opens %s as it is written on the page', (symbol, chord) => {
  const key = { tonic: chord.root, minor: chord.quality !== 'maj' }
  expect(opened(overTheRootDrill([chord], key, { ...words, spell: noteName }))).toBe(symbol)
  expect(opened(chordChanges([chord, chord], key))).toBe(symbol)
})

it('names and opens the chords of a key that can be written', () => {
  const drill = diatonically({ root: note('D', 1), quality: 'maj' })
  expect(drill?.home).toEqual({ tonic: note('E', -1), minor: false })
  expect(drill?.line).toBe('E♭ · Fm · Gm · A♭ …')
  expect(opened(drill)).toBe('E♭')
})
