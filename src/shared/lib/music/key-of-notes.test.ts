import { describe, expect, it } from 'vitest'
import { keySymbol } from './key'
import { keyOfNotes } from './key-of-notes'
import { playedKeys } from './testing'

const keyOf = (played: string) =>
  keySymbol(keyOfNotes(playedKeys(played).map((key) => ({ key, length: 1 }))))

describe('the key from notes, golden table', () => {
  it.each([
    ['C4 D4 E4 F4 G4 A4 B4 C5', 'C'],
    ['G3 A3 B3 C4 D4 E4 F#4 G4', 'G'],
    ['E4 F#4 G#4 A4 B4 C#5 D#5 E5', 'E'],
    ['Bb3 C4 D4 Eb4 F4 G4 A4 Bb4', 'B♭'],
    ['A3 B3 C4 D4 E4 F4 G#4 A4', 'Am'],
    ['A3 B3 C4 D4 E4 F4 G4 A4', 'Am'],
    ['C4 D4 Eb4 F4 G4 Ab4 B4 C5', 'Cm'],
    ['D4', 'D'],
  ])('%s is in %s', (played, key) => {
    expect(keyOf(played)).toBe(key)
  })

  it('weighs a note by how long it sounds', () => {
    const notes = [
      ...playedKeys('A3 C4 E4').map((key) => ({ key, length: 8 })),
      ...playedKeys('G4 B4 D5 F#4').map((key) => ({ key, length: 1 })),
    ]
    expect(keySymbol(keyOfNotes(notes))).toBe('Am')
  })
})

describe('the key from notes, known gaps', () => {
  it.fails('hears G Mixolydian as a mode of its own, not C major', () => {
    expect(keyOf('G3 A3 B3 C4 D4 E4 F4 G4')).toBe('G Mixolydian')
  })
})
