import { describe, expect, it } from 'vitest'
import { chordSymbol, qualityIntervals } from './chord'
import { CHORD_QUALITIES } from './chord-quality'
import { parseChordSymbol } from './chord-symbol'
import type { Key } from './key'
import { note } from './note'
import {
  numeralChord,
  numeralGrows,
  numeralOf,
  numeralsLine,
  numeralsParam,
  numeralText,
  parseNumeral,
  parseNumerals,
  readDegree,
} from './numerals'
import type { ChordSize } from './scale-chord'

const C: Key = { tonic: note('C'), minor: false }
const A_MINOR: Key = { tonic: note('A'), minor: true }
const texts = (line: string) => (parseNumerals(line) ?? []).map(numeralText)
const chords = (text: string, key: Key, size: ChordSize) =>
  (parseNumerals(text) ?? []).map((numeral) => chordSymbol(numeralChord(numeral, key, size)))

describe('parseNumerals', () => {
  it('reads numerals apart by spaces, dashes or commas, with accidentals and 7ths', () => {
    expect((parseNumerals('I–V–vi–IV') ?? []).map(numeralText)).toEqual(['I', 'V', 'vi', 'IV'])
    expect((parseNumerals('ii7, V7, IMaj7 bVII #iv° viiø7') ?? []).map(numeralText)).toEqual([
      'ii7',
      'V7',
      'Imaj7',
      '♭VII',
      '♯iv°',
      'viiø7',
    ])
    expect(parseNumerals('I Q V')).toBeNull()
    expect(parseNumerals('  ')).toBeNull()
  })

  it('writes them for a URL', () => {
    expect(numeralsParam(parseNumerals('♭VII ii7 V7') ?? [])).toBe('bVII-ii7-V7')
  })

  it('writes them as a line to read, a dash between them', () => {
    expect(numeralsLine(parseNumerals('bVII ii7 V7b9') ?? [])).toBe('♭VII – ii7 – V7♭9')
  })

  it('reads a ♭9 written on a dominant or a diminished 7th, never on a minor numeral’s 7th', () => {
    expect((parseNumerals('V7♭9 I') ?? []).map(numeralText)).toEqual(['V7♭9', 'I'])
    expect(numeralsParam(parseNumerals('V7b9 i') ?? [])).toBe('V7b9-i')
    expect(parseNumerals('ii7♭9')).toBeNull()
    expect((parseNumerals('vii°7♭9') ?? []).map(numeralText)).toEqual(['VII°7♭9'])
    expect(parseNumerals('IMaj7♭9')).toBeNull()
  })

  it('reads a degree with its chord as the sheets write it', () => {
    expect(texts('IIm7 – V7 – Imaj7')).toEqual(['ii7', 'V7', 'Imaj7'])
    expect(texts('Im7 IVm9 Vsus4 Im7')).toEqual(['i7', 'iv9', 'Vsus4', 'i7'])
    expect(texts('IIm7b5 V7b9 Im6')).toEqual(['iiø7', 'V7♭9', 'i6'])
    expect(texts('iim7 V7 IMaj7')).toEqual(['ii7', 'V7', 'Imaj7'])
    expect(texts('Imadd2 V13b9 Iadd2')).toEqual(['iadd9', 'V13♭9', 'Iadd9'])
  })

  it('still reads a line written the old way', () => {
    expect(texts('III+7 iMaj7 viio7 viiø')).toEqual(['III7#5', 'imaj7', 'vii°7', 'viiø7'])
  })

  it('reads no token that is neither grammar', () => {
    for (const token of ['Vi', 'Vfoo', 'iisus4', 'ii+', 'iMaj7♭9'])
      expect(parseNumeral(token), token).toBeNull()
  })

  it('writes every chord of the table on a degree and reads it back, in a line and in a URL', () => {
    for (const quality of CHORD_QUALITIES) {
      const numeral = { degree: 4, shift: -1, quality } as const
      expect(parseNumeral(numeralText(numeral)), quality).toEqual(numeral)
      expect(parseNumerals(numeralsParam([numeral])), quality).toEqual([numeral])
    }
  })

  it('writes lower case exactly the chords with a minor 3rd', () => {
    for (const quality of CHORD_QUALITIES) {
      const minor3rd = qualityIntervals(quality).some(({ degree }) => degree === '♭3')
      expect(numeralText({ degree: 1, shift: 0, quality }).startsWith('ii'), quality).toBe(minor3rd)
    }
  })
})

describe('numeralChord', () => {
  it('reads the key’s own chords, growing with the chord size as the scale’s do', () => {
    expect(chords('I vi ii V', C, 'triads')).toEqual(['C', 'Am', 'Dm', 'G'])
    expect(chords('I vi ii V', C, 'sevenths')).toEqual(['Cmaj7', 'Am7', 'Dm7', 'G7'])
    expect(chords('iii', C, 'ninths')).toEqual(['Em7'])
  })

  it('gives a half-diminished chord its natural 9th at 9ths, whatever the key has over it', () => {
    const C_MINOR: Key = { tonic: note('C'), minor: true }
    expect(chords('ii° V i', C_MINOR, 'ninths')).toEqual(['Dm9♭5', 'G7♭9', 'Cm9'])
    expect(chords('ii° V i', C_MINOR, 'sevenths')).toEqual(['Dm7♭5', 'G7', 'Cm7'])
    expect(chords('ii° V i', C_MINOR, 'triads')).toEqual(['D°', 'G', 'Cm'])
    expect(chords('vii° #iv°', C, 'ninths')).toEqual(['Bm9♭5', 'F#m9♭5'])
    expect(chords('iiø7', C_MINOR, 'ninths')).toEqual(['Dm7♭5'])
  })

  it('grows another major chord to a dominant and another minor one to a minor 7th', () => {
    expect(chords('VII III VI ♭VII iv', C, 'sevenths')).toEqual(['B7', 'E7', 'A7', 'B♭7', 'Fm7'])
  })

  it('grows a chord that is not the key’s own to the 9th the key has', () => {
    expect(chords('i iv V i', A_MINOR, 'ninths')).toEqual(['Am9', 'Dm9', 'E7♭9', 'Am9'])
    expect(chords('i iv V i', A_MINOR, 'sevenths')).toEqual(['Am7', 'Dm7', 'E7', 'Am7'])
    expect(chords('VII III VI II', C, 'ninths')).toEqual(['B7♭9', 'E7♭9', 'A9', 'D9'])
    expect(chords('♭VI ♭VII iv', C, 'ninths')).toEqual(['A♭9', 'B♭9', 'Fm9'])
    expect(chords('ii', A_MINOR, 'ninths')).toEqual(['Bm7'])
  })

  it('counts a flat from the major scale in a minor key, as pop writes ♭VI and ♭VII', () => {
    expect(chords('i ♭VI ♭VII i', A_MINOR, 'triads')).toEqual(['Am', 'F', 'G', 'Am'])
    expect(chords('i VI VII i', A_MINOR, 'triads')).toEqual(['Am', 'F', 'G', 'Am'])
    expect(chords('♭II7 i', A_MINOR, 'triads')).toEqual(['B♭7', 'Am'])
  })

  it('grows a minor key’s ♭III, ♭VI and ♭VII as its own chords, as III, VI and VII grow', () => {
    expect(chords('i ♭VI ♭III ♭VII', A_MINOR, 'sevenths')).toEqual(
      chords('i VI III VII', A_MINOR, 'sevenths'),
    )
    expect(chords('♭VI ♭III', A_MINOR, 'sevenths')).toEqual(['Fmaj7', 'Cmaj7'])
  })

  it('puts a minor key’s diminished vii on its leading tone, a °7 when it grows', () => {
    expect(chords('vii°', A_MINOR, 'triads')).toEqual(['G#°'])
    expect(chords('vii°', A_MINOR, 'sevenths')).toEqual(['G#°7'])
    expect(chords('vii°7', A_MINOR, 'triads')).toEqual(['G#°7'])
  })

  it('spells the leading tone as the key does, though it is a white key (E♯, B♯)', () => {
    const F_SHARP_MINOR: Key = { tonic: note('F', 1), minor: true }
    const C_SHARP_MINOR: Key = { tonic: note('C', 1), minor: true }
    expect(chords('vii°', F_SHARP_MINOR, 'triads')).toEqual(['E#°'])
    expect(chords('vii°', F_SHARP_MINOR, 'sevenths')).toEqual(['E#°7'])
    expect(chords('vii°', C_SHARP_MINOR, 'triads')).toEqual(['B#°'])
    expect(chords('vii° IV', { tonic: note('C', 1), minor: false }, 'triads')).toEqual([
      'B#°',
      'F#',
    ])
    expect(chords('IV IV7', { tonic: note('G', -1), minor: false }, 'triads')).toEqual([
      'C♭',
      'C♭7',
    ])
    expect(chords('VII', A_MINOR, 'triads')).toEqual(['G'])
  })

  it('keeps what is written', () => {
    expect(chords('I7 IV7 V7', C, 'triads')).toEqual(['C7', 'F7', 'G7'])
    expect(chords('IMaj7 vii°7', C, 'triads')).toEqual(['Cmaj7', 'B°7'])
  })

  it('keeps a written ♭9 at every size, the chord it leads to growing as ever', () => {
    expect(chords('V7♭9 I', C, 'triads')).toEqual(['G7♭9', 'C'])
    expect(chords('V7♭9 I', C, 'ninths')).toEqual(['G7♭9', 'Cmaj9'])
    expect(chords('V7♭9 i', A_MINOR, 'ninths')).toEqual(['E7♭9', 'Am9'])
  })

  it('plays a 6th as written, at every chord size', () => {
    expect(chords('ii7 V7 I6', C, 'ninths')).toEqual(['Dm7', 'G7', 'C6'])
    expect(chords('iiø7 V7 i6', A_MINOR, 'triads')).toEqual(['Bm7♭5', 'E7', 'Am6'])
  })

  it('counts a minor key from natural minor', () => {
    expect(chords('i iv V i', A_MINOR, 'triads')).toEqual(['Am', 'Dm', 'E', 'Am'])
    expect(chords('i VI III VII', A_MINOR, 'sevenths')).toEqual(['Am7', 'Fmaj7', 'Cmaj7', 'G7'])
  })
})

describe('an applied numeral', () => {
  it('reads and writes a chord of another degree’s key after a slash', () => {
    expect(texts('V/ii ii°/vi V7♭9/iii IV/IV ii/♭VI')).toEqual([
      'V/ii',
      'ii°/vi',
      'V7♭9/iii',
      'IV/IV',
      'ii/♭VI',
    ])
    expect(numeralsParam(parseNumerals('ii°/vi V/vi vi') ?? [])).toBe('ii°/vi-V/vi-vi')
    expect(parseNumerals(numeralsParam(parseNumerals('V/♭VI') ?? []))).toEqual(
      parseNumerals('V/♭VI'),
    )
    expect(texts('I6/9 i6/9')).toEqual(['I6/9', 'i6/9'])
  })

  it('reads no slash to anything but a degree', () => {
    for (const token of ['V/', 'V/x', 'V/ii/ii', 'V/IIm7'])
      expect(parseNumeral(token), token).toBeNull()
  })

  it('plays it in the key on that degree, a major key under upper case and a minor one under lower', () => {
    expect(chords('V/ii ii ii°/iii V/iii iii V/IV V/V', C, 'triads')).toEqual([
      'A',
      'Dm',
      'F#°',
      'B',
      'Em',
      'C',
      'D',
    ])
    expect(chords('ii°/ii V/ii ii ii/IV V/IV IV', C, 'sevenths')).toEqual([
      'Em7♭5',
      'A7',
      'Dm7',
      'Gm7',
      'C7',
      'Fmaj7',
    ])
    expect(chords('ii°/vi V/vi vi', C, 'ninths')).toEqual(['Bm9♭5', 'E7♭9', 'Am9'])
    expect(chords('ii°/vii V/vii vii°', C, 'sevenths')).toEqual(['C#m7♭5', 'F#7', 'Bm7♭5'])
  })

  it('keeps what is written in the other key', () => {
    expect(
      chords(
        'iiø7/iii V7♭9/iii iii7 V7/ii ii7 V7 I6',
        { tonic: note('B', -1), minor: false },
        'ninths',
      ),
    ).toEqual(['Em7♭5', 'A7♭9', 'Dm7', 'G7', 'Cm7', 'F7', 'B♭6'])
  })
})

describe('a numeral over its bass', () => {
  it('reads and writes the chord tone in the bass after a slash: its 3rd, 5th or 7th', () => {
    expect(texts('I/5 I/3 V7/7 ii7/3 V7/3/ii')).toEqual(['I/5', 'I/3', 'V7/7', 'ii7/3', 'V7/3/ii'])
    expect(parseNumeral('I/5')).toEqual({ degree: 0, shift: 0, quality: 'maj', bass: '5th' })
    expect(numeralsParam(parseNumerals('IV I/5') ?? [])).toBe('IV-I/5')
    expect(texts('I6/9')).toEqual(['I6/9'])
  })

  it('reads no bass that is no chord tone a numeral writes', () => {
    for (const token of ['I/2', 'I/1', 'I/', 'I/5/5']) expect(parseNumeral(token), token).toBeNull()
  })

  it('plays the chord over that tone, at every chord size', () => {
    expect(chords('IV I/5', C, 'triads')).toEqual(['F', 'C/G'])
    expect(chords('I/3 V7/7', C, 'triads')).toEqual(['C/E', 'G7/F'])
    expect(chords('I/5', C, 'sevenths')).toEqual(['Cmaj7/G'])
    expect(chords('V7/3/ii', C, 'triads')).toEqual(['A7/C#'])
  })

  it('plays a chord with no such tone over its root', () => {
    expect(chords('I/7', C, 'triads')).toEqual(['C'])
  })

  it('is what a slash chord over its own tone reads as, and a bass outside it is left out', () => {
    const written = (symbol: string) => {
      const numeral = numeralOf(parseChordSymbol(symbol), C)
      return numeral ? numeralText(numeral) : null
    }
    expect(['C/G', 'C/E', 'G7/F', 'Dm7/F'].map(written)).toEqual(['I/5', 'I/3', 'V7/7', 'ii7/3'])
    expect(written('C/D')).toBe('I')
  })
})

describe('numeralGrows', () => {
  it('says a plain triad grows with the chord size, and a chord written out does not', () => {
    const grows = (text: string) => (parseNumerals(text) ?? []).map(numeralGrows)
    expect(grows('I ii° III+ bVII')).toEqual([true, true, true, true])
    expect(grows('ii7 V7 IMaj7 I6 Vsus4')).toEqual([false, false, false, false, false])
  })
})

describe('numeralOf', () => {
  it('writes a chord as its numeral in the key', () => {
    const numerals = ['Am', 'F', 'C', 'G7', 'Bm7♭5', 'Bb', 'Fm'].map((symbol) =>
      numeralOf(parseChordSymbol(symbol), C),
    )
    expect(numerals.map((numeral) => (numeral ? numeralText(numeral) : null))).toEqual([
      'vi',
      'IV',
      'I',
      'V7',
      'viiø7',
      '♭VII',
      'iv',
    ])
  })

  it('writes a chord of any quality as its numeral', () => {
    const D_MINOR: Key = { tonic: note('D'), minor: true }
    const written = (symbols: string[], key: Key) =>
      symbols.map((symbol) => {
        const numeral = numeralOf(parseChordSymbol(symbol), key)
        return numeral ? numeralText(numeral) : null
      })
    expect(written(['Dm7', 'G7', 'C6'], C)).toEqual(['ii7', 'V7', 'I6'])
    expect(written(['Dm9', 'G9', 'CMaj9'], C)).toEqual(['ii9', 'V9', 'Imaj9'])
    expect(written(['Dm7', 'Gm9', 'Asus4'], D_MINOR)).toEqual(['i7', 'iv9', 'Vsus4'])
  })

  it('writes a minor key’s chords on its raised 6th and 7th as its own degrees', () => {
    const written = (symbols: string[]) =>
      symbols.map((symbol) => {
        const numeral = numeralOf(parseChordSymbol(symbol), A_MINOR)
        return numeral ? numeralText(numeral) : null
      })
    expect(written(['G#°', 'G#°7', 'G#m7♭5', 'F#°', 'F#m7♭5'])).toEqual([
      'vii°',
      'vii°7',
      'viiø7',
      'vi°',
      'viø7',
    ])
    expect(written(['G', 'F', 'G#'])).toEqual(['VII', 'VI', '♯VII'])
    expect(chords('vii° vi° viø7', A_MINOR, 'triads')).toEqual(['G#°', 'F#°', 'F#m7♭5'])
    expect(chords('vii° vi°', A_MINOR, 'sevenths')).toEqual(['G#°7', 'F#m7♭5'])
  })

  it('writes none for a chord whose root is no degree’s, sharpened or flattened', () => {
    expect(numeralOf(parseChordSymbol('F##'), C)).toBeNull()
  })
})

describe('readDegree', () => {
  it('reads a Roman degree in either case, with a flat or sharp before it', () => {
    expect(readDegree('', 'I')).toEqual({ degree: 0, shift: 0 })
    expect(readDegree('♭', 'VII')).toEqual({ degree: 6, shift: -1 })
    expect(readDegree('b', 'iii')).toEqual({ degree: 2, shift: -1 })
    expect(readDegree('#', 'iv')).toEqual({ degree: 3, shift: 1 })
  })

  it('reads nothing that is not a degree', () => {
    expect(readDegree('', 'VIII')).toBeNull()
    expect(readDegree('x', 'I')).toBeNull()
  })
})
