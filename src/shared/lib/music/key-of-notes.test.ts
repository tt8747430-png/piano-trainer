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

describe('a mode heard by its final', () => {
  const inOrder = (text: string) =>
    keySymbol(keyOfNotes(playedKeys(text).map((key, at) => ({ key, length: 1, start: at }))))

  it('hears G Mixolydian when the tune starts and ends on G', () => {
    expect(inOrder('G3 A3 B3 C4 D4 E4 F4 G4')).toBe('G mixolydian')
  })

  it('hears D Dorian when it starts and ends on D', () => {
    expect(inOrder('D4 E4 F4 G4 A4 C5 B4 A4 G4 E4 F4 D4')).toBe('D dorian')
  })

  it('keeps C major and A minor as they are', () => {
    expect(inOrder('C4 D4 E4 F4 G4 B3 C4')).toBe('C')
    expect(inOrder('A3 B3 C4 D4 E4 G#4 A4')).toBe('Am')
  })
})
