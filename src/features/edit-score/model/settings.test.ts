import { expect, it } from 'vitest'
import { chordSymbol, keySymbol, noteName } from '@piano/music'
import { barKey, barsOf, readDraft, type Draft, type PieceMusic } from '@/entities/piece'
import { transpose } from './settings'

const SONG: PieceMusic = {
  key: 'G',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} G {key=Ab} Ab'],
  hands: { rh: 'B4/4 | C5/4[gr:Bb4]', lh: 'G2/4 | Eb3/4' },
}

const EVERYTHING = { key: true, chords: true }

const read = (draft: Draft) => ({
  keys: barsOf(draft).map(({ index }) => keySymbol(barKey(draft, index))),
  chords: barsOf(draft).flatMap(({ bar }) => bar.chords.map(({ chord }) => chordSymbol(chord))),
  notes: [...draft.hands.rh, ...draft.hands.lh].map((n) =>
    [n, ...(n.marks?.grace ?? [])].map((each) => noteName(each.spelled)).join(' '),
  ),
  pitches: [...draft.hands.rh, ...draft.hands.lh].flatMap((n) =>
    [n, ...(n.marks?.grace ?? [])].map(({ midi }) => midi),
  ),
})

it.each([
  [0, 'G A♭', 'G A♭', 'B, C B♭, G, E♭'],
  [6, 'D♭ D', 'D♭ D', 'F, F# E, D♭, A'],
  [-1, 'F# G', 'F# G', 'A#, B A, F#, D'],
  [2, 'A B♭', 'A B♭', 'C#, D C, A, F'],
])('transposes by %i with each note spelled in its own bar’s key', (by, keys, chords, notes) => {
  const moved = read(transpose(readDraft(SONG), by, EVERYTHING))
  expect(moved.keys.join(' ')).toBe(keys)
  expect(moved.chords.join(' ')).toBe(chords)
  expect(moved.notes.join(', ')).toBe(notes)
  expect(moved.pitches).toEqual(read(readDraft(SONG)).pitches.map((pitch) => pitch + by))
})
