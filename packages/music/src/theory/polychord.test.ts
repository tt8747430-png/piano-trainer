import { expect, it } from 'vitest'
import { transposeChord } from '@piano/music/arrangement'
import { chordSymbol } from './chord'
import { parseChordSymbol, printedChord, readChordSymbol } from './chord-symbol'
import { bothHands } from './chord-fingering'
import { note } from './note'
import { voiceLead } from './voice-lead'

it('reads a chord over another chord, and writes it back', () => {
  const chord = parseChordSymbol('D/C7')
  expect(chord).toMatchObject({ root: note('D'), bass: note('C') })
  expect(chordSymbol(chord)).toBe('D/C7')
  expect(printedChord(parseChordSymbol('Bbm/Eb7'))).toBe('B♭m/E♭7')
})

it('still reads a plain slash chord as one, and refuses what is no chord', () => {
  expect(parseChordSymbol('C/G')).not.toHaveProperty('bassQuality')
  expect(readChordSymbol('D/Cx7')).toBeNull()
  expect(chordSymbol(parseChordSymbol('C6/9'))).toBe('C6/9')
})

it('moves both chords when the song changes key', () => {
  const moved = transposeChord(parseChordSymbol('D/C7'), note('C'), note('F'))
  expect(chordSymbol(moved)).toBe('G/F7')
})

it('plays the lower chord below and the upper chord above it', () => {
  const [hands = { lh: [], rh: [] }] = voiceLead([parseChordSymbol('D/C7')])
  expect(hands.lh.map((key) => key % 12)).toEqual([0, 4, 10])
  expect(new Set(hands.rh.map((key) => key % 12))).toEqual(new Set([2, 6, 9]))
  const keys = bothHands(hands)
  expect(keys.toSorted((a, b) => a - b)).toEqual(keys)
})
