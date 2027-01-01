import { describe, expect, it } from 'vitest'
import { keySymbol } from './key'
import { note, noteName } from './note'
import { pitchClass } from './pitch'
import {
  relativeKey,
  SCALE_KINDS,
  scaleKindName,
  scaleNameAfterRoot,
  spellInKey,
  spellScale,
} from './scale'
import { keyNamed } from './testing'

describe('the scales', () => {
  it('holds each scale once, named in both languages both ways', () => {
    expect(new Set(SCALE_KINDS).size).toBe(SCALE_KINDS.length)
    for (const kind of SCALE_KINDS)
      for (const locale of ['en', 'ru'] as const) {
        expect(scaleKindName(kind, locale).trim()).not.toBe('')
        expect(scaleNameAfterRoot(kind, locale).trim()).not.toBe('')
      }
  })

  it.each([
    ['major', 'C D E F G A B'],
    ['harmonic', 'A B C D E F G#'],
    ['dorian', 'D E F G A B C'],
    ['blues', 'A C D E♭ E G'],
  ])('spells %s', (kind, notes) => {
    const root = note(notes.charAt(0) === 'C' ? 'C' : notes.charAt(0) === 'D' ? 'D' : 'A')
    expect(
      spellScale(root, kind)
        .map((tone) => noteName(tone.note))
        .join(' '),
    ).toBe(notes)
  })
})

describe('the relative of a key has its signature and the other mode', () => {
  it.each([
    ['C', 'Am'],
    ['Am', 'C'],
    ['E♭', 'Cm'],
    ['F#m', 'A'],
    ['F lydian', 'Am'],
    ['G mixolydian', 'Am'],
    ['D dorian', 'C'],
    ['B locrian', 'C'],
    ['A dorian', 'G'],
  ])('%s: %s', (key, relative) => {
    expect(keySymbol(relativeKey(keyNamed(key)))).toBe(relative)
  })
})

describe('a note outside the key', () => {
  it.each([
    ['C', 6, 'F#'],
    ['G', 1, 'C#'],
    ['F', 11, 'B'],
    ['Am', 3, 'D#'],
    ['Dm', 8, 'G#'],
    ['Cm', 6, 'F#'],
    ['G#m', 2, 'D'],
  ])('in %s, a tritone above the tonic is the raised fourth', (key, pc, name) => {
    expect(noteName(spellInKey(pitchClass(pc), keyNamed(key)))).toBe(name)
  })

  it.each([
    ['Dm', 6, 'F#'],
    ['Am', 1, 'C#'],
    ['Gm', 11, 'B'],
    ['C#m', 5, 'E#'],
    ['G#m', 0, 'B#'],
    ['D#m', 7, 'F𝄪'],
    ['E♭m', 7, 'G'],
    ['D dorian', 6, 'F#'],
  ])('in %s, the major 3rd above the tonic is the raised third', (key, pc, name) => {
    expect(noteName(spellInKey(pitchClass(pc), keyNamed(key)))).toBe(name)
  })

  it('keeps the other flats of C major', () => {
    expect([1, 3, 8, 10].map((pc) => noteName(spellInKey(pitchClass(pc), keyNamed('C'))))).toEqual([
      'D♭',
      'E♭',
      'A♭',
      'B♭',
    ])
  })
})
