import { describe, expect, it } from 'vitest'
import { spellChord } from './chord'
import { chordsNamed } from './testing'
import { voiceChord, voicingBar, voicingTakesInversion } from './voicing'
import { voicingKind } from './voicing-kind'
import { midi } from './pitch'

const tonesOf = (symbol: string) => {
  const [chord] = chordsNamed(symbol)
  if (!chord) throw new Error(`no chord ${symbol}`)
  return spellChord(chord.root, chord.quality)
}

const keys = (placed: readonly { readonly midi: number }[]) => placed.map((each) => each.midi)

describe('drop voicings of a four-note chord', () => {
  it('drops the second voice from the top an octave for drop 2', () => {
    const chord = voiceChord(tonesOf('Cmaj7'), 'drop2', 0)
    expect(keys(chord.lh)).toEqual([55])
    expect(keys(chord.rh)).toEqual([60, 64, 71])
  })

  it('drops the third voice from the top for drop 3', () => {
    const chord = voiceChord(tonesOf('Cmaj7'), 'drop3', 0)
    expect(keys(chord.lh)).toEqual([52])
    expect(keys(chord.rh)).toEqual([60, 67, 71])
  })

  it('drops the second and the fourth voices for drop 2 and 4, both in the left hand', () => {
    const chord = voiceChord(tonesOf('Cmaj7'), 'drop24', 0)
    expect(keys(chord.lh)).toEqual([48, 55])
    expect(keys(chord.rh)).toEqual([64, 71])
    expect(voicingTakesInversion('drop24')).toBe(true)
  })

  it('names the keys of a drop 2 and 4 chord by their voicing', () => {
    expect(voicingKind([48, 55, 64, 71].map((key) => midi(key)))).toBe('drop24')
  })
})

describe('quartal voicings, as Mark Levine teaches them', () => {
  it('stacks the 3rd, 13th and 9th in fourths over the root for a major 3rd', () => {
    const chord = voiceChord(tonesOf('G7'), 'quartal', 0)
    expect(keys(chord.lh)).toEqual([55])
    expect(keys(chord.rh)).toEqual([71, 76, 81])
    expect(keys(voiceChord(tonesOf('C6'), 'quartal', 0).rh)).toEqual([64, 69, 74])
  })

  it('stacks the 11th, ♭7th and ♭3rd in fourths for a minor 3rd', () => {
    const chord = voiceChord(tonesOf('Cm7'), 'quartal', 0)
    expect(keys(chord.lh)).toEqual([48])
    expect(keys(chord.rh)).toEqual([65, 70, 75])
  })

  it('does not voice a chord whose own notes the fourths would contradict', () => {
    expect(voicingBar(tonesOf('C'), 'quartal')).toBeUndefined()
    expect(voicingBar(tonesOf('CmMaj7'), 'quartal')).toBe('notQuartal')
    expect(voicingBar(tonesOf('Cm7b5'), 'quartal')).toBe('notQuartal')
    expect(voicingBar(tonesOf('Cdim7'), 'quartal')).toBe('notQuartal')
    expect(voicingBar(tonesOf('Csus4'), 'quartal')).toBe('noThird')
    expect(voiceChord(tonesOf('Cmaj7'), 'quartal', 0).rh).toHaveLength(3)
    expect(voicingTakesInversion('quartal')).toBe(false)
  })
})
