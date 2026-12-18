import { describe, expect, it } from 'vitest'
import { readInKey } from './key-of-chords'
import { numeralText } from './numerals'
import { chordsNamed, keyNamed } from './testing'

const numerals = (chords: string, key: string) =>
  readInKey(chordsNamed(chords), keyNamed(key))
    .map((reading) => (reading.numeral ? numeralText(reading.numeral) : '-'))
    .join(' ')

describe('Roman numerals, golden table', () => {
  it.each([
    ['Cmaj7 Dm7 Em7 Fmaj7 G7 Am7 Bm7b5', 'C', 'Imaj7 ii7 iii7 IVmaj7 V7 vi7 viiø7'],
    ['Am Bdim C Dm E Em F G', 'Am', 'i ii° III iv V v VI VII'],
    ['C A7 Dm G7 C', 'C', 'I V7/ii ii V7 I'],
    ['C D7 G', 'C', 'I V7/V V'],
    ['C E7 Am', 'C', 'I V7/vi vi'],
    ['C Fm C', 'C', 'I iv I'],
    ['C Bb F C', 'C', 'I ♭VII IV I'],
    ['C/E F G/D C', 'C', 'I/3 IV V/5 I'],
    ['Am E7 Am G#dim7 Am', 'Am', 'i V7 i vii°7 i'],
  ])('%s in %s is %s', (chords, key, expected) => {
    expect(numerals(chords, key)).toBe(expected)
  })
})

describe('Roman numerals, known gaps', () => {
  it.fails('names an applied leading-tone chord: F♯°7 to G in C is vii°7/V', () => {
    expect(numerals('C F#dim7 G', 'C')).toBe('I vii°7/V V')
  })
  it.fails('names the Neapolitan sixth: D♭/F in C minor is N6', () => {
    expect(numerals('Db/F G7 Cm', 'Cm')).toBe('N6 V7 i')
  })
})
