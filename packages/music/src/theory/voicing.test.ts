import { describe, expect, it } from 'vitest'
import { spellChord } from './chord'
import { nameChords } from './chord-finder'
import { noteName } from './note'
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

describe('drop 2 of a triad, as gospel pianists play it', () => {
  it('drops the middle note into the left hand', () => {
    const chord = voiceChord(tonesOf('F'), 'drop2', 0)
    expect(keys(chord.lh)).toEqual([57])
    expect(keys(chord.rh)).toEqual([65, 72])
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
    expect(turned('C6', 'borrowedDrop2')).toEqual(['G C E B', 'A E G D', 'C G A F', 'E A C A♭'])
  })

  it('is for sixth chords only', () => {
    expect(voicingBar(tonesOf('C6'), 'borrowed')).toBeUndefined()
    expect(voicingBar(tonesOf('Cmaj7'), 'borrowed')).toBe('notSixth')
    expect(voicingBar(tonesOf('Cdim7'), 'borrowed')).toBe('notSixth')
  })
})
