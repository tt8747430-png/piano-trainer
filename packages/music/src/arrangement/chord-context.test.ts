import { describe, expect, it } from 'vitest'
import { noteName, parseChordSymbol, parseKey, spellChord, signatureKey } from '@piano/music'
import { chordContext, tokenNotes } from './chord-context'
import { parseFigure } from './figure'

function played(symbol: string, keyText: string, tokens: string): string {
  const { root, quality, bass } = parseChordSymbol(symbol)
  const key = parseKey(keyText) ?? signatureKey(0, false)
  const context = chordContext(
    { root, bass: bass ?? root, tones: spellChord(root, quality) },
    null,
    key,
    null,
  )
  return tokens
    .split(' ')
    .flatMap((token) => parseFigure(`0/1 ${token}`))
    .flatMap((event) => event.tones.flatMap((tone) => tokenNotes(tone.token, context)))
    .map((each) => noteName(each.spelled))
    .join(' ')
}

describe('the chord tones of a figure are found by their role', () => {
  it.each([
    ['Csus4', '1 3 5 8', 'C F G C'],
    ['C7sus4', '1 3 5 7', 'C F G B♭'],
    ['G7sus4', '9 7 5 3', 'A F D C'],
    ['Csus2', '1 3 5 8', 'C D G C'],
    ['Csus2sus4', '1 3 5 8', 'C F G C'],
    ['C5', '1 3 5 8', 'C G G C'],
    ['C7omit3', '1 3 5 7', 'C G G B♭'],
    ['C7omit5', '1 3 5 8', 'C E B♭ C'],
    ['C(omit5)', '1 3 5', 'C E C'],
    ['C7omit3', 'L1 L3 L5', 'C G G'],
    ['C7omit5', 'L1 L3 L5', 'C E B♭'],
    ['C/E', 'L1 L3 L5 L8', 'E G C E'],
    ['C7/E', 'L1 L3 L5 L7', 'E G B♭ C'],
    ['C/D', 'L1 L3 L5', 'D E G'],
    ['Gsus4/D', 'L1 L3 L5', 'D G C'],
    ['C5/G', 'L1 L3 L5', 'G C G'],
  ])('%s: %s is %s', (symbol, tokens, notes) => {
    expect(played(symbol, 'C', tokens)).toBe(notes)
  })
})

describe('the added notes of a figure are the chord’s own where it has them', () => {
  it.each([
    ['C7b9', '2 3 9', 'D♭ E D♭'],
    ['C7#9', '9 3', 'D# E'],
    ['C7b9', 'L1 L2', 'C D♭'],
    ['C7b13', 'L5 L6', 'G A♭'],
    ['C', '2 9 L6', 'D D A'],
    ['Em', '2 L2', 'F# F#'],
  ])('%s: %s is %s', (symbol, tokens, notes) => {
    expect(played(symbol, 'C', tokens)).toBe(notes)
  })
})

const RUN = 's0 s1 s2 s3 s4 s5 s6 s7'

describe('a run up the scale of a chord stays in the key, around the chord’s own tones', () => {
  it.each([
    ['C', 'C', 'C D E F G A B C'],
    ['G7', 'C', 'G A B C D E F G'],
    ['F', 'C', 'F G A B C D E F'],
    ['Am', 'C', 'A B C D E F G A'],
    ['Bdim', 'C', 'B C D E F G A B'],
    ['D7', 'C', 'D E F# G A B C D'],
    ['C7b9', 'F', 'C D♭ E F G A B♭ C'],
    ['E7', 'Am', 'E F G# A B C D E'],
    ['G#dim7', 'Am', 'G# A B C D E F G#'],
    ['Cdim7', 'C', 'C D E♭ F G♭ A♭ B𝄫 C'],
    ['Caug', 'Fm', 'C D E F G# A B♭ C'],
    ['G', 'G mixolydian', 'G A B C D E F G'],
    ['Dm', 'D dorian', 'D E F G A B C D'],
  ])('%s in %s is %s', (symbol, key, notes) => {
    expect(played(symbol, key, RUN)).toBe(notes)
  })

  it.each([
    ['Fm', 'C', 'F G A♭ B♭ C D E F'],
    ['Db', 'C', 'D♭ E♭ F G♭ A♭ B♭ C D♭'],
    ['F#dim', 'C', 'F# G A B C D E F#'],
  ])('%s in %s, which the key’s scale would clash with, is %s', (symbol, key, notes) => {
    expect(played(symbol, key, RUN)).toBe(notes)
  })
})

describe('a second added to a major or minor triad is a major second, as it is held against the root', () => {
  it.each([
    ['Em', 'C', 'F# G B'],
    ['E', 'Am', 'F# G# B'],
    ['Am', 'C', 'B C E'],
    ['E7', 'Am', 'F G# B'],
    ['Bdim', 'C', 'C D F'],
  ])('%s in %s is %s', (symbol, key, notes) => {
    expect(played(symbol, key, 's1+3+5')).toBe(notes)
  })

  it.each([
    ['Em', 'C', 'E F# G A B C D E'],
    ['E', 'Am', 'E F# G# A B C D E'],
  ])('%s in %s runs through it too: %s', (symbol, key, notes) => {
    expect(played(symbol, key, RUN)).toBe(notes)
  })
})

describe('the seventh over a triad is the key’s, modes included', () => {
  it.each([
    ['C', 'C', 'B'],
    ['G', 'C', 'F'],
    ['C', 'C mixolydian', 'B♭'],
    ['G', 'C lydian', 'F#'],
    ['G', 'D dorian', 'F'],
    ['Am', 'Am', 'G'],
  ])('%s in %s: %s', (symbol, key, seventh) => {
    expect(played(symbol, key, '7')).toBe(seventh)
  })
})
