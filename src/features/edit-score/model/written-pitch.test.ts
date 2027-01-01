import { expect, it } from 'vitest'
import { readDraft, type LayoutRef, type PieceMusic } from '@/entities/piece'
import { singleStaff } from '@piano/music/notation'
import { C_MAJOR, midi, readChordSymbol, chordSymbol, type Letter } from '@piano/music'
import { letterKey } from './letter-pitch'
import { initialEditor } from './state'
import { pitchWritten, printsWritten, writtenShift } from './written-pitch'

const duet: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  leadSheet: true,
  staves: [
    { name: 'Clarinet in B♭', transposition: 2, notes: 'C5/4' },
    { name: 'Flute', notes: 'C5/4' },
  ],
}

const SHIFTS: readonly (readonly [LayoutRef, PieceMusic['layouts'], number])[] = [
  ['score', undefined, 0],
  ['part:staff0', undefined, 2],
  ['score', { score: { pitch: 'written' } }, 2],
  ['part:staff0', { parts: { staff0: { pitch: 'concert' } } }, 0],
]

it.each(SHIFTS)('%s with %o writes the clarinet %i semitones up', (layout, layouts, shift) => {
  const draft = readDraft({ ...duet, ...(layouts ? { layouts } : {}) })
  expect(
    writtenShift(draft, singleStaff(0), { transposing: printsWritten(draft, layout), hidden: [] }),
  ).toBe(shift)
})

it.each<readonly [Letter, number, number]>([
  ['C', 0, 72],
  ['C', 2, 71],
  ['E', 2, 74],
  ['C', 9, 76],
])('the letter %s typed in a part written %i semitones up sounds as %i', (letter, shift, key) => {
  const state = { ...initialEditor(readDraft(duet)), layer: singleStaff(0), caret: 1 }
  expect(letterKey(state, letter, 'near', shift)).toBe(midi(key))
})

it('reads a chord at the part’s pitch and gives back the chord that sounds', () => {
  const written = pitchWritten(C_MAJOR, 2)
  const chord = readChordSymbol('Gm7/B♭')
  if (!chord) throw new Error('not a chord')
  expect(chordSymbol(written.chordOf(chord))).toBe('Am7/C')
  expect(written.soundingChord(written.chordOf(chord))).toEqual(chord)
})
