import { describe, expect, it } from 'vitest'
import { spellChord } from './chord'
import { type ChordQuality } from './chord-quality'
import { handFingers, placedFingering } from './chord-fingering'
import { note } from './note'
import { midi } from './pitch'
import { voiceChord } from './voicing'

const C4 = 60
const keys = (...semitones: number[]) => semitones.map((each) => midi(C4 + each))
const digits = (fingers: readonly number[]) => fingers.join('')

describe('handFingers', () => {
  it('spreads a hand over two keys by their distance', () => {
    expect(digits(handFingers(keys(0, 2), 'rh'))).toBe('12')
    expect(digits(handFingers(keys(0, 4), 'rh'))).toBe('13')
    expect(digits(handFingers(keys(0, 5), 'rh'))).toBe('14')
    expect(digits(handFingers(keys(0, 7), 'rh'))).toBe('15')
    expect(digits(handFingers(keys(0, 11), 'lh'))).toBe('51')
    expect(digits(handFingers(keys(0, 3), 'lh'))).toBe('31')
  })

  it('takes a lone key with the thumb in the right hand and the 5th finger in the left', () => {
    expect(handFingers(keys(0), 'rh')).toEqual([1])
    expect(handFingers(keys(0), 'lh')).toEqual([5])
  })

  it('holds three keys within a 4th with neighbouring fingers', () => {
    expect(digits(handFingers(keys(0, 2, 4), 'rh'))).toBe('123')
    expect(digits(handFingers(keys(0, 2, 4), 'lh'))).toBe('321')
  })

  it('fingers the rootless voicings as the left hand holds them', () => {
    expect(digits(handFingers(keys(5, 9, 12, 16), 'lh'))).toBe('5321')
    expect(digits(handFingers(keys(0, 4, 5, 9), 'lh'))).toBe('5321')
    expect(digits(handFingers(keys(5, 9, 11, 16), 'lh'))).toBe('5321')
  })

  it('reads the keys from the lowest, whatever order they come in', () => {
    expect(digits(handFingers(keys(7, 0, 4), 'rh'))).toBe('135')
  })
})

describe('placedFingering', () => {
  const fingered = (
    quality: ChordQuality,
    voicing: Parameters<typeof voiceChord>[1],
    inversion = 0,
  ) => {
    const { lh, rh } = placedFingering(
      voiceChord(spellChord(note('C'), quality), voicing, inversion),
    )
    return `${digits(lh)}/${digits(rh)}`
  }

  it('takes a dropped voice or a doubled melody with the left thumb', () => {
    expect(fingered('maj7', 'drop2')).toBe('1/125')
    expect(fingered('maj7', 'locked', 2)).toBe('1/1235')
  })

  it('fingers a left-hand voicing as a block', () => {
    expect(fingered('maj7', 'rootlessA')).toBe('5321/')
    expect(fingered('m7', 'soWhat')).toBe('41/135')
  })
})
