import { describe, expect, it } from 'vitest'
import { transposedKey } from './key'
import { note } from './note'

const G_MAJOR = { tonic: note('G'), minor: false }
const G_MINOR = { tonic: note('G'), minor: true }

describe('the key a song is moved to', () => {
  it('takes the usual name by itself', () => {
    expect(transposedKey(G_MAJOR, -1).tonic).toEqual(note('F', 1))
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
