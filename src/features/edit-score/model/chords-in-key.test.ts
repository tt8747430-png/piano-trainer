import { describe, expect, it } from 'vitest'
import { chordSymbol, midi, note, type Key } from '@/shared/lib/music'
import { chordOfKeys } from './keys-played'

const symbolOf = (keys: number[], key: Key) => {
  const chord = chordOfKeys(keys.map(midi), key)
  return chord && chordSymbol(chord)
}

describe('chords named from played keys, spelled by the song’s key', () => {
  it('names the subdominant of D♭ major G♭, not F♯', () => {
    expect(symbolOf([54, 58, 61], { tonic: note('D', -1), minor: false })).toBe('G♭')
  })

  it('names the dominant of G♯ minor D♯, not E♭', () => {
    expect(symbolOf([63, 67, 70], { tonic: note('G', 1), minor: true })).toBe('D#')
  })

  it('names the leading-note seventh of F♯ minor on E♯', () => {
    expect(symbolOf([65, 68, 71, 74], { tonic: note('F', 1), minor: true })).toBe('E#°7')
  })
})
