import { describe, expect, it } from 'vitest'
import { buildChord, type ChordParts } from './chord-parts'
import { withColour } from './colour-notes'
import { INTERVALS } from './interval'
import { note } from './note'

const C = note('C')
const parts = (over: Partial<ChordParts> = {}): ChordParts => ({
  triad: 'maj',
  size: 5,
  seventh: 'minor',
  added: [],
  alterations: [],
  ...over,
})
const DOMINANT = parts({ size: 7 })
const symbol = (chord: ChordParts | null) => (chord ? `C${buildChord(C, chord).suffix}` : 'none')

describe('withColour', () => {
  it('adds a note and writes it in the symbol: C9, C7♯11, Cadd9, C7(♭9,♯11)', () => {
    expect(symbol(withColour(DOMINANT, INTERVALS.M9))).toBe('C9')
    expect(symbol(withColour(DOMINANT, INTERVALS.A11))).toBe('C7#11')
    expect(symbol(withColour(parts(), INTERVALS.M9))).toBe('Cadd9')
    const flatNine = withColour(DOMINANT, INTERVALS.m9)
    expect(symbol(flatNine && withColour(flatNine, INTERVALS.A11))).toBe('C7(♭9,#11)')
  })

  it('takes a note off again, the chord kept whole', () => {
    expect(symbol(withColour(parts({ size: 9 }), INTERVALS.M9))).toBe('C7')
    expect(symbol(withColour(parts({ size: 13 }), INTERVALS.M9))).toBe('C7(add13)')
  })

  it('is null where no chord the builder makes holds it', () => {
    expect(withColour(parts({ size: 7, seventh: 'major' }), INTERVALS.P11)).toBeNull()
  })
})
