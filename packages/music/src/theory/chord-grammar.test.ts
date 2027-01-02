import { describe, expect, it } from 'vitest'
import { parseChordSymbol } from './chord-symbol'
import { chordSymbol, spellChord } from './chord'
import { noteName } from './note'

const read = (symbol: string) => {
  const chord = parseChordSymbol(symbol)
  const tones = spellChord(chord.root, chord.quality).map((tone) => noteName(tone.note))
  return `${chordSymbol(chord)}: ${tones.join(' ')}`
}

describe('a chord symbol that leaves out the 3rd or the 5th', () => {
  it.each(['C7omit3', 'C7(omit3)', 'C7no3', 'C7(no3)', 'C7 omit3'])('reads %s', (symbol) => {
    expect(read(symbol)).toBe('C7(omit3): C G B♭')
  })

  it.each(['C7omit5', 'C7(omit5)', 'C7no5', 'C7(no5)'])('reads %s', (symbol) => {
    expect(read(symbol)).toBe('C7(omit5): C E B♭')
  })

  it.each([
    ['Cmaj7omit3', 'Cmaj7(omit3): C G B'],
    ['C9no3', 'C9(omit3): C G B♭ D'],
    ['C7b9no3', 'C7♭9(omit3): C G B♭ D♭'],
    ['Dm7no5', 'Dm7(omit5): D F C'],
    ['Cno5', 'Comit5: C E'],
  ])('reads %s', (symbol, written) => {
    expect(read(symbol)).toBe(written)
  })

  it('still reads a triad without its 3rd as the power chord', () => {
    expect(read('Cno3')).toBe('C5: C G')
    expect(read('Comit3')).toBe('C5: C G')
  })

  it('does not read a chord that names a 3rd it leaves out', () => {
    expect(() => read('Cm7no3')).toThrow()
    expect(() => read('C7no3no5')).toThrow()
  })
})

describe('a chord symbol as jazz charts write it', () => {
  it.each([
    ['C-6/9', 'Cm6/9: C E♭ G A D'],
    ['C-69', 'Cm6/9: C E♭ G A D'],
    ['C-9b5', 'Cm9♭5: C E♭ G♭ B♭ D'],
    ['C+9', 'C9#5: C E G# B♭ D'],
    ['Cm/maj7', 'Cm(maj7): C E♭ G B'],
    ['C-/M7', 'Cm(maj7): C E♭ G B'],
    ['Cmin/maj9', 'Cm(maj9): C E♭ G B D'],
    ['C-5', 'C(♭5): C E G♭'],
    ['C7-9', 'C7♭9: C E G B♭ D♭'],
    ['C7+9', 'C7#9: C E G B♭ D#'],
  ])('reads %s', (symbol, written) => {
    expect(read(symbol)).toBe(written)
  })
})

it.each([
  ['C△', 'Cmaj7: C E G B'],
  ['C^', 'Cmaj7: C E G B'],
  ['C△7', 'Cmaj7: C E G B'],
  ['C^7', 'Cmaj7: C E G B'],
  ['C^9', 'Cmaj9: C E G B D'],
  ['C△#11', 'Cmaj7#11: C E G B F#'],
  ['C^(#11)', 'Cmaj7#11: C E G B F#'],
  ['C-△', 'Cm(maj7): C E♭ G B'],
  ['C-^7', 'Cm(maj7): C E♭ G B'],
])('reads the triangle in %s as the major 7th', (symbol, written) => {
  expect(read(symbol)).toBe(written)
})

it.each([
  ['Cmajor', 'C: C E G'],
  ['C minor', 'Cm: C E♭ G'],
  ['Cmajor7', 'Cmaj7: C E G B'],
  ['Cminor7', 'Cm7: C E♭ G B♭'],
  ['Cdiminished7', 'C°7: C E♭ G♭ B𝄫'],
  ['Chalf-diminished', 'Cm7♭5: C E♭ G♭ B♭'],
  ['Caugmented', 'C+: C E G#'],
  ['Cdom7', 'C7: C E G B♭'],
  ['Cdominant9', 'C9: C E G B♭ D'],
  ['CMA7', 'Cmaj7: C E G B'],
  ['CMI7', 'Cm7: C E♭ G B♭'],
  ['CMIN7', 'Cm7: C E♭ G B♭'],
  ['C∆7', 'Cmaj7: C E G B'],
  ['C7/6', 'C7(add13): C E G B♭ A'],
  ['C6/7', 'C7(add13): C E G B♭ A'],
  ['C7add6', 'C7(add13): C E G B♭ A'],
  ['C9/6', 'C13: C E G B♭ D A'],
  ['C7add11', 'C7(add11): C E G B♭ F'],
  ['Cm7add4', 'Cm7(add11): C E♭ G B♭ F'],
])('reads the spelling %s as the chord it means', (symbol, chord) => {
  expect(read(symbol)).toBe(chord)
})

it.each(['Cdom', 'Cdominant', 'C7add2', 'CMI/'])('refuses %s', (symbol) => {
  expect(() => read(symbol)).toThrow()
})
