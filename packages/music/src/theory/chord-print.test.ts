import { describe, expect, it } from 'vitest'
import { CHORD_PRINT, printedParts, type ChordPrint } from './chord-symbol'

const printed = (symbol: string, print = CHORD_PRINT) => {
  const parts = printedParts(symbol, print)
  return `${parts.root}${parts.letters}${parts.raised}${parts.bass}`
}

describe('chord symbols printed in the song’s chosen look, as Dorico offers', () => {
  it('prints the major 7th, minor and diminished in the chosen signs', () => {
    const jazz: ChordPrint = { ...CHORD_PRINT, majorSeventh: 'Δ', minor: '−', diminished: '°' }
    expect(printed('Cmaj7', jazz)).toBe('CΔ7')
    expect(printed('Dm7', jazz)).toBe('D−7')
  })

  it.each([
    ['Cm(maj7)', 'Cm(Δ7)'],
    ['Cm(maj9)', 'Cm(Δ9)'],
    ['C°(maj7)', 'C°(Δ7)'],
    ['C+maj7', 'C+Δ7'],
    ['Cmaj7#11', 'CΔ7♯11'],
    ['C7/Dmaj7', 'C7/DΔ7'],
    ['Cmaj7/E', 'CΔ7/E'],
  ])('prints the triangle wherever a major 7th is written: %s is %s', (symbol, shown) => {
    expect(printed(symbol, { ...CHORD_PRINT, majorSeventh: 'Δ' })).toBe(shown)
  })

  it('prints a half-diminished chord as m7♭5 by default and as ø7 when chosen', () => {
    expect(printed('Bm7b5')).toBe('Bm7♭5')
    expect(printed('Bm7b5/F', { ...CHORD_PRINT, halfDiminished: 'ø' })).toBe('Bø7/F')
    expect(printed('Bm9b5', { ...CHORD_PRINT, halfDiminished: 'ø' })).toBe('Bø9')
    expect(printed('Bm7', { ...CHORD_PRINT, halfDiminished: 'ø' })).toBe('Bm7')
  })
})
