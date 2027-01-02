import { describe, expect, it } from 'vitest'
import { readInKey } from './key-of-chords'
import { chordSymbol, qualityIntervals } from './chord'
import { CHORD_QUALITIES } from './chord-quality'
import { CIRCLE_OF_FIFTHS } from './circle'
import { keySymbol } from './key'
import { LETTERS, note, pitchClassOf } from './note'
import {
  hasMinorThird,
  numeralChord,
  numeralGrows,
  numeralOf,
  numeralText,
  parseNumeral,
  parseNumerals,
  type Numeral,
} from './numerals'
import { findNumerals, numeralReadings } from './numeral-find'
import { CHORD_SIZES } from './scale-chord'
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

describe('Roman numerals of chromatic chords', () => {
  it('names an applied leading-tone chord: F♯°7 to G in C is vii°7/V', () => {
    expect(numerals('C F#dim7 G', 'C')).toBe('I vii°7/V V')
  })
  it('names an applied half-diminished chord: C♯ø7 to Dm in C is viiø7/ii', () => {
    expect(numerals('C C#m7b5 Dm', 'C')).toBe('I viiø7/ii ii')
  })
  it('names the cadential six-four: C/G to G7 in C is Cad6/4', () => {
    expect(numerals('F C/G G7 C', 'C')).toBe('IV Cad6/4 V7 I')
  })
  it('names the augmented sixths before V: German, French, Italian', () => {
    expect(numerals('Ab7 G Cm', 'Cm')).toBe('Ger+6 V i')
    expect(numerals('Ab7b5 G C', 'C')).toBe('Fr+6 V I')
  })
  it('names a tritone substitute: D♭7 to C is subV7, A♭7 to G in C is subV7/V', () => {
    expect(numerals('Dm7 Db7 Cmaj7', 'C')).toBe('ii7 subV7 Imaj7')
    expect(numerals('C Ab7 G', 'C')).toBe('I subV7/V V')
  })
  it('names an augmented sixth only over its own bass', () => {
    expect(numerals('Ab7/C G Cm', 'Cm')).toBe('subV7/3/V V i')
  })
  it('names the Neapolitan sixth: D♭/F in C minor is N6', () => {
    expect(numerals('Db/F G7 Cm', 'Cm')).toBe('N6 V7 i')
  })
})

describe('a named numeral is written back as it is read', () => {
  it.each(['subV7', 'subV7/V', 'subV7/3', 'subV7/3/V', 'Cad6/4', 'N6', 'Ger+6'])(
    '%s',
    (written) => {
      const numeral = parseNumeral(written)
      expect(numeral && numeralText(numeral)).toBe(written)
    },
  )
})

describe('a numeral names one chord: the one it was written for', () => {
  const numeralIn = (chord: string, key: string) => {
    const [named] = chordsNamed(chord)
    const numeral = named && numeralOf(named, keyNamed(key))
    return numeral && numeralText(numeral)
  }
  const chordIn = (written: string, key: string) => {
    const numeral = parseNumeral(written)
    return numeral && chordSymbol(numeralChord(numeral, keyNamed(key), 'triads'))
  }

  it.each([
    ['B7', 'C#m', 'VII7', 'B7'],
    ['Bb7', 'C#m', '♯VI7', 'A#7'],
    ['Gb', 'Am', '♯VI', 'F#'],
    ['Cb', 'Am', 'II', 'B'],
    ['Fb7', 'Am', 'V7', 'E7'],
    ['F°', 'Am', '♭vi°', 'F°'],
    ['F#°', 'Am', 'vi°', 'F#°'],
    ['G°7', 'Am', '♭vii°7', 'G°7'],
    ['G#°7', 'Am', 'vii°7', 'G#°7'],
    ['Bb', 'Am', 'N', 'B♭'],
    ['B°', 'D dorian', 'vi°', 'B°'],
    ['Bb', 'D dorian', '♭VI', 'B♭'],
    ['F', 'G mixolydian', 'VII', 'F'],
    ['D7/F#', 'C', 'II7/3', 'D7/F#'],
  ])('%s in %s is %s, read as %s', (chord, key, numeral, read) => {
    expect(numeralIn(chord, key)).toBe(numeral)
    expect(chordIn(numeral, key)).toBe(read)
  })

  it.each([
    ['♭VII', 'Am', 'G'],
    ['♭VI', 'Am', 'F'],
    ['♭III', 'Am', 'C'],
    ['♭VII', 'G mixolydian', 'F'],
    ['Cad6/4', 'Am', 'Am/E'],
    ['Cad6/4', 'C', 'C/G'],
  ])('a flat is counted from the major scale: %s in %s is %s', (written, key, chord) => {
    expect(chordIn(written, key)).toBe(chord)
  })

  it('holds for every chord of every key', () => {
    const keys = CIRCLE_OF_FIFTHS.flatMap(({ major, minor }) => [major, minor])
    const roots = LETTERS.flatMap((letter) =>
      ([-1, 0, 1] as const).map((sign) => note(letter, sign)),
    )
    const lost = keys.flatMap((key) =>
      roots.flatMap((root) =>
        ['maj', 'min', 'd7', 'maj7', 'm7', 'hd', 'o7', 'dim', 'aug'].flatMap((quality) => {
          const numeral = numeralOf({ root, quality }, key)
          const read = numeral && parseNumeral(numeralText(numeral))
          const chord = read && numeralChord(read, key, 'triads')
          return !chord ||
            (pitchClassOf(chord.root) === pitchClassOf(root) && chord.quality === quality)
            ? []
            : [`${chordSymbol({ root, quality })} in ${keySymbol(key)}`]
        }),
      ),
    )
    expect(lost).toEqual([])
  })
})

describe('a numeral that stops growing', () => {
  const sizes = (written: string, key: string) => {
    const numeral = parseNumeral(written)
    if (!numeral) throw new Error(`"${written}" is no numeral`)
    return CHORD_SIZES.map((size) => chordSymbol(numeralChord(numeral, keyNamed(key), size)))
  }

  it.each([
    ['iv', 'Dm', ['Gm', 'Gm7', 'Gm9']],
    ['iv(no7)', 'Dm', ['Gm', 'Gm', 'Gm']],
    ['I(no7)/3', 'Dm', ['D/F#', 'D/F#', 'D/F#']],
    ['ii°', 'Dm', ['E°', 'Em7♭5', 'Em9♭5']],
    ['ii°(no9)', 'Dm', ['E°', 'Em7♭5', 'Em7♭5']],
    ['V(no9)/V', 'C', ['D', 'D7', 'D7']],
  ])('%s in %s at each chord size is %j', (written, key, expected) => {
    expect(sizes(written, key)).toStrictEqual(expected)
  })

  it.each(['iv(no7)', 'ii°(no9)', 'I(no7)/3', 'V(no9)/V'])(
    '%s is written back as read',
    (written) => {
      const numeral = parseNumeral(written)
      expect(numeral && numeralText(numeral)).toBe(written)
    },
  )

  it('grows no more once it stops at the triad', () => {
    expect(
      [parseNumeral('iv(no7)'), parseNumeral('ii°(no9)')].map((each) => each && numeralGrows(each)),
    ).toStrictEqual([false, true])
  })

  it.each(['V7(no7)', 'Vsus4(no9)', 'I/3(no7)', 'I(no7)(no9)'])('reads no %s', (written) => {
    expect(parseNumeral(written)).toBeNull()
  })
})

describe('augmented sixths written by name', () => {
  const chordsOf = (line: string, key: string) =>
    (parseNumerals(line) ?? []).map((numeral) =>
      chordSymbol(numeralChord(numeral, keyNamed(key), 'sevenths')),
    )

  it('reads Ger+6 and Fr+6 on the lowered sixth, in minor and in major', () => {
    expect(chordsOf('i Ger+6 V', 'Cm')).toEqual(['Cm7', 'A♭7', 'G7'])
    expect(chordsOf('I Ger+6 V', 'C')).toEqual(['Cmaj7', 'A♭7', 'G7'])
    expect(chordsOf('Fr+6 V', 'Am')).toEqual(['F7♭5', 'E7'])
  })

  it('reads It+6 as the seventh without its fifth on the lowered sixth', () => {
    expect(chordsOf('iv It+6 V', 'Cm')).toEqual(['Fm7', 'A♭7(omit5)', 'G7'])
  })

  it('writes them back by name', () => {
    expect((parseNumerals('Ger+6 Fr+6 It+6') ?? []).map(numeralText)).toEqual([
      'Ger+6',
      'Fr+6',
      'It+6',
    ])
  })
})

it.each([
  ['Am', 'F E', '♭VI V'],
  ['Am', 'F E', 'VI V'],
  ['Am', 'F G Am', '♭VI ♭VII i'],
  ['Am', 'F7 E', 'Ger+6 V'],
  ['C', 'A♭ B♭ C', '♭VI ♭VII I'],
])('finds in %s the chords %s by %s', (key, chords, line) => {
  const inKey = keyNamed(key)
  const wanted = parseNumerals(line) ?? []
  const played = chordsNamed(chords)
  expect(findNumerals(numeralReadings(played, inKey), wanted, inKey)).toEqual([
    { first: 0, last: played.length - 1 },
  ])
})

it('counts every chord over a minor 3rd as minor', () => {
  for (const quality of CHORD_QUALITIES)
    expect([quality, hasMinorThird(quality)]).toEqual([
      quality,
      qualityIntervals(quality).some(({ steps, semitones }) => steps === 2 && semitones === 3),
    ])
})

it('writes a minor 7th with a lowered 9th in small numerals', () => {
  const phrygian: Numeral = { degree: 2, shift: 0, quality: 'm7b9' }
  expect(numeralText(phrygian)).toBe('iii7♭9')
  expect(['iii7♭9', 'iii7b9', 'IIIm7♭9', 'IIIm7b9'].map(parseNumeral)).toEqual(
    Array.from({ length: 4 }, () => phrygian),
  )
})
