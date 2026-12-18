import { describe, expect, it } from 'vitest'
import { CHORD_QUALITIES, qualityName, qualitySpellings, TENSION_CHORDS } from './chord-quality'

describe('the chord qualities', () => {
  it('holds each quality once, named in both languages', () => {
    expect(new Set(CHORD_QUALITIES).size).toBe(CHORD_QUALITIES.length)
    for (const quality of CHORD_QUALITIES) {
      expect(qualityName(quality, 'en')).not.toBe(quality)
      expect(qualityName(quality, 'ru')).not.toBe(quality)
    }
  })

  it('never gives two qualities the same spelling', () => {
    const spellings = CHORD_QUALITIES.flatMap(qualitySpellings)
    expect(new Set(spellings).size).toBe(spellings.length)
  })

  it('offers tensions on the seventh chords', () => {
    expect(TENSION_CHORDS.toSorted()).toEqual(
      ['maj7', 'm7', 'd7', 'hd', 's5', 'mM7', 'M7s5', 'sus7', 'o7'].toSorted(),
    )
  })
})
