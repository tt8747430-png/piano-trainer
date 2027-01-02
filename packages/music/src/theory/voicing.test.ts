import { describe, expect, it } from 'vitest'
import { spellChord } from './chord'
import { nameChords } from './chord-finder'
import { noteName, writtenName } from './note'
import { midi } from './pitch'
import { chordsNamed } from './testing'
import { voiceChord, voicingBar, voicingTakesInversion, type Voicing } from './voicing'
import { voicingKind } from './voicing-kind'

const tonesOf = (symbol: string) => {
  const [chord] = chordsNamed(symbol)
  if (!chord) throw new Error(`no chord ${symbol}`)
  return spellChord(chord.root, chord.quality)
}

const keys = (placed: readonly { readonly midi: number }[]) => placed.map((each) => each.midi)

const written = (symbol: string, voicing: Voicing, inversion = 0) => {
  const { lh, rh } = voiceChord(tonesOf(symbol), voicing, inversion)
  const names = (hand: typeof lh) =>
    hand.map((each) => writtenName(each.midi, each.tone.note)).join(' ')
  return `${names(lh)} | ${names(rh)}`.trim()
}

describe('a four-note chord in each of its positions', () => {
  it.each<[Voicing, string, string[]]>([
    [
      'close',
      'puts its notes within an octave in the right hand',
      ['| C4 E♭4 G4 B♭4', '| E♭4 G4 B♭4 C5', '| G4 B♭4 C5 E♭5', '| B♭4 C5 E♭5 G5'],
    ],
    [
      'drop2',
      'drops the second voice from the top an octave',
      ['C4 | G4 B♭4 E♭5', 'E♭4 | B♭4 C5 G5', 'G3 | C4 E♭4 B♭4', 'B♭3 | E♭4 G4 C5'],
    ],
    [
      'drop3',
      'drops the third voice from the top an octave',
      ['C4 | B♭4 E♭5 G5', 'E♭3 | C4 G4 B♭4', 'G3 | E♭4 B♭4 C5', 'B♭3 | G4 C5 E♭5'],
    ],
    [
      'drop24',
      'drops the second and fourth voices, both into the left hand',
      ['C3 G3 | E♭4 B♭4', 'E♭3 B♭3 | G4 C5', 'G3 C4 | B♭4 E♭5', 'B♭3 E♭4 | C5 G5'],
    ],
    [
      'locked',
      'doubles the top note an octave lower in the left hand',
      ['C4 | E♭4 G4 B♭4 C5', 'E♭4 | G4 B♭4 C5 E♭5', 'G4 | B♭4 C5 E♭5 G5', 'B♭3 | C4 E♭4 G4 B♭4'],
    ],
  ])('%s %s', (voicing, _, positions) => {
    expect(voicingTakesInversion(voicing)).toBe(true)
    expect(positions.map((_position, at) => written('Cm7', voicing, at))).toEqual(positions)
  })

  it.each([
    ['Gb7', '| G♭4 B♭4 D♭5 F♭5'],
    ['C#m7', '| C#4 E4 G#4 B4'],
    ['Ab7#5', '| A♭4 C5 E5 G♭5'],
    ['Cdim7', '| C4 E♭4 G♭4 B𝄫4'],
  ])('keeps each note on its own letter: %s', (symbol, notes) => {
    expect(written(symbol, 'close')).toBe(notes)
  })

  it.each(['close', 'drop2', 'drop3', 'drop24', 'locked', 'borrowed', 'borrowedDrop2'] as const)(
    'is named by its lowest note: %s',
    (voicing) => {
      const tones = tonesOf('C6')
      const lowest = tones.map((_, inversion) => {
        const { lh, rh } = voiceChord(tones, voicing, inversion)
        return [...lh, ...rh][0]?.tone.degree
      })
      expect(lowest).toEqual(tones.map((tone) => tone.degree))
    },
  )

  it.each<Voicing>(['close', 'drop2', 'drop3', 'drop24'])(
    'is known from its keys: %s',
    (voicing) => {
      for (const inversion of [0, 1, 2, 3]) {
        const { lh, rh } = voiceChord(tonesOf('Cmaj7'), voicing, inversion)
        expect(voicingKind([...lh, ...rh].map((each) => each.midi))).toBe(voicing)
      }
    },
  )

  it.each<[Voicing, string, string]>([
    ['drop3', 'C', 'fourNotes'],
    ['drop24', 'C9', 'fourNotes'],
    ['locked', 'C', 'fourNotes'],
  ])('%s does not voice %s', (voicing, symbol, bar) => {
    expect(voicingBar(tonesOf(symbol), voicing)).toBe(bar)
  })
})

describe('left-hand voicings of a jazz pianist', () => {
  it.each([
    ['C7', 'C3 E3 B♭3 |'],
    ['Cm7', 'C3 E♭3 B♭3 |'],
    ['Cmaj9', 'C3 E3 B3 |'],
    ['Bm7b5', 'B3 D4 A4 |'],
  ])('a shell is the root, 3rd and 7th: %s', (symbol, notes) => {
    expect(written(symbol, 'shell')).toBe(notes)
  })

  it.each([
    ['Dm7', 'F3 A3 C4 E4 |', 'C4 E4 F4 A4 |'],
    ['G7', 'F3 A3 B3 E4 |', 'B3 E4 F4 A4 |'],
    ['Cmaj7', 'E3 G3 B3 D4 |', 'B3 D4 E4 G4 |'],
  ])('rootless A and B of ii V I start on the 3rd or 7th and lead by step: %s', (symbol, a, b) => {
    expect(written(symbol, 'rootlessA')).toBe(a)
    expect(written(symbol, 'rootlessB')).toBe(b)
  })

  it.each([
    ['C7#11', 'E3 F#3 B♭3 D4 |'],
    ['C9#11', 'E3 F#3 B♭3 D4 |'],
    ['C13#11', 'E3 F#3 B♭3 D4 |'],
    ['Cmaj7#11', 'B3 D4 E4 F#4 |'],
    ['C13', 'E3 A3 B♭3 D4 |'],
    ['C7#5', 'E3 G#3 B♭3 D4 |'],
  ])('a rootless chord keeps the altered note its symbol asks for: %s', (symbol, notes) => {
    expect(written(symbol, 'rootlessB')).toBe(notes)
  })

  it.each<[Voicing, string, string]>([
    ['shell', 'C', 'noSeventh'],
    ['shell', 'C7sus4', 'noThird'],
    ['rootlessA', 'C6', 'noSeventh'],
    ['rootlessB', 'Csus4', 'noThird'],
  ])('%s does not voice %s', (voicing, symbol, bar) => {
    expect(voicingBar(tonesOf(symbol), voicing)).toBe(bar)
  })
})

describe('the So What voicing, as Bill Evans plays it', () => {
  it('is three fourths and a major 3rd on top, for a minor chord', () => {
    expect(written('Dm7', 'soWhat')).toBe('E3 A3 | D4 G4 B4')
    expect(voicingBar(tonesOf('D7'), 'soWhat')).toBe('notDorian')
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

  it.each(['C7b9', 'C7#9', 'C7b13', 'C7#9b13', 'C13b9', 'Cm6', 'Cm69'])(
    'does not voice %s, whose 9th or 6th is not in the stack',
    (symbol) => {
      expect(voicingBar(tonesOf(symbol), 'quartal')).toBe('notQuartal')
    },
  )

  it.each(['C9', 'C13', 'C69', 'Cm9', 'Cm11', 'Cm13'])('voices %s', (symbol) => {
    expect(voicingBar(tonesOf(symbol), 'quartal')).toBeUndefined()
  })
})

describe('drop 2 of a triad, as gospel pianists play it', () => {
  it('drops the middle note into the left hand', () => {
    const chord = voiceChord(tonesOf('F'), 'drop2', 0)
    expect(keys(chord.lh)).toEqual([53])
    expect(keys(chord.rh)).toEqual([60, 69])
  })

  it('takes three or four notes, no fewer and no more', () => {
    expect(voicingBar(tonesOf('C5'), 'drop2')).toBe('upToFourNotes')
    expect(voicingBar(tonesOf('C9'), 'drop2')).toBe('upToFourNotes')
  })
})

describe('gospel voicings, as Hear and Play teaches them', () => {
  const hands = (symbol: string, voicing: 'gospel9' | 'gospel11') => {
    const { lh, rh } = voiceChord(tonesOf(symbol), voicing, 0)
    const names = (side: typeof lh) => side.map((each) => noteName(each.tone.note)).join(' ')
    return `${names(lh)} | ${names(rh)}`
  }

  it.each([
    ['Ebmaj9', 'E♭ | D F G B♭'],
    ['Fm9', 'F | E♭ G A♭ C'],
    ['Cm9', 'C | B♭ D E♭ G'],
    ['F13', 'F | E♭ G A D'],
    ['G7b9', 'G | F A♭ B D'],
  ])('puts the 7th, 9th, 3rd and 5th or 13th of %s over its root', (symbol, written) => {
    expect(hands(symbol, 'gospel9')).toBe(written)
  })

  it.each([
    ['Fm7', 'F C G | A♭ E♭ G B♭'],
    ['Gm11', 'G D A | B♭ F A C'],
    ['Cm11', 'C G D | E♭ B♭ D F'],
  ])('opens %s as root, 5th, 9th under ♭3rd, ♭7th, 9th, 11th', (symbol, written) => {
    expect(hands(symbol, 'gospel11')).toBe(written)
  })

  it('leaves out the chords they do not fit', () => {
    expect(voicingBar(tonesOf('C'), 'gospel9')).toBe('noSeventh')
    expect(voicingBar(tonesOf('C7sus4'), 'gospel9')).toBe('noThird')
    expect(voicingBar(tonesOf('Cmaj7'), 'gospel11')).toBe('notDorian')
  })

  it.each([
    ['Cm9', 'gospel9'],
    ['F13', 'gospel9'],
    ['Fm11', 'gospel11'],
  ] as const)('is named from the keys of %s', (symbol, voicing) => {
    const { lh, rh } = voiceChord(tonesOf(symbol), voicing, 0)
    const played = [...lh, ...rh].map((each) => each.midi)
    expect(voicingKind(played, nameChords(played)[0])).toBe(voicing)
  })
})

it.each([
  ['C/F', [53, 60, 64, 67], 'close'],
  ['C/F', [41, 55, 64, 72], 'open'],
  ['Cmaj7/G', [55, 60, 64, 71], 'drop2'],
])('judges %s on %j without a bass from outside the chord', (symbol, keys, kind) => {
  const played = keys.map(midi)
  const [found] = nameChords(played)
  expect([found?.symbol, voicingKind(played, found)]).toEqual([symbol, kind])
})

describe('a sixth chord with a note borrowed from its diminished, as Barry Harris taught', () => {
  const turned = (symbol: string, voicing: 'borrowed' | 'borrowedDrop2') =>
    [0, 1, 2, 3].map((inversion) => {
      const { lh, rh } = voiceChord(tonesOf(symbol), voicing, inversion)
      return [...lh, ...rh].map((each) => noteName(each.tone.note)).join(' ')
    })

  it('lifts the top note of each position a step up the 6th-diminished scale', () => {
    expect(turned('C6', 'borrowed')).toEqual(['C E G B', 'E G A D', 'G A C F', 'A C E A♭'])
    expect(turned('Cm6', 'borrowed')).toEqual(['C E♭ G B', 'E♭ G A D', 'G A C F', 'A C E♭ A♭'])
  })

  it('drops the second voice of it for drop 2', () => {
    expect(turned('C6', 'borrowedDrop2')).toEqual(['C G A F', 'E A C A♭', 'G C E B', 'A E G D'])
  })

  it('is for sixth chords only', () => {
    expect(voicingBar(tonesOf('C6'), 'borrowed')).toBeUndefined()
    expect(voicingBar(tonesOf('Cmaj7'), 'borrowed')).toBe('notSixth')
    expect(voicingBar(tonesOf('Cdim7'), 'borrowed')).toBe('notSixth')
  })
})
