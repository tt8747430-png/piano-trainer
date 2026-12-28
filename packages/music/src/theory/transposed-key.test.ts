import { describe, expect, it } from 'vitest'
import { keySymbol, transposedKey } from './key'
import { note } from './note'
import { keyNamed } from './testing'

const G_MAJOR = { tonic: note('G'), minor: false }
const G_MINOR = { tonic: note('G'), minor: true }

describe('the key a song is moved to', () => {
  it('takes the usual name by itself', () => {
    expect(transposedKey(G_MAJOR, -1).tonic).toEqual(note('F', 1))
  })

  it.each([
    ['D locrian', 1, 'D# locrian'],
    ['F lydian', 1, 'G♭ lydian'],
    ['A phrygian', 1, 'B♭ phrygian'],
    ['G mixolydian', 1, 'A♭ mixolydian'],
    ['C dorian', 1, 'C# dorian'],
    ['D', 1, 'E♭'],
    ['F', 1, 'F#'],
    ['Dm', 1, 'E♭m'],
    ['Am', 1, 'B♭m'],
    ['Gm', 1, 'G#m'],
  ])('takes the name with the fewest sharps or flats: %s up %i is %s', (from, up, to) => {
    expect(keySymbol(transposedKey(keyNamed(from), up))).toBe(to)
  })

  it('keeps the name chosen for it', () => {
    expect(transposedKey(G_MAJOR, -1, note('G', -1)).tonic).toEqual(note('G', -1))
    expect(transposedKey(G_MAJOR, 6, note('C', 1)).tonic).toEqual(note('C', 1))
    expect(transposedKey({ tonic: note('F', 1), minor: false }, 0, note('G', -1)).tonic).toEqual(
      note('G', -1),
    )
  })

  it('leaves out a name for another key, or one no signature writes', () => {
    expect(transposedKey(G_MAJOR, 2, note('G', -1)).tonic).toEqual(note('A'))
    expect(transposedKey(G_MINOR, 6, note('D', -1)).tonic).toEqual(note('C', 1))
  })
})
