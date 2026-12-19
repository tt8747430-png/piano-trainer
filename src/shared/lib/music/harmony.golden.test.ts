import { describe, expect, it } from 'vitest'
import { noteName } from './note'
import { numeralsLine } from './numerals'
import { placeMinorKeyChords } from './place'
import { randomProgression } from './progression-random'
import { parseKey } from './key'
import { spellChord } from './chord'
import { chordsNamed } from './testing'
import { VOICINGS, voiceChord, voicingBar, voicingTakesInversion } from './voicing'
import { voicingKind } from './voicing-kind'

const seeded = (seed: number) => {
  let state = seed
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648
    return state / 2147483648
  }
}

const keyOf = (text: string) => {
  const key = parseKey(text)
  if (!key) throw new Error(`no key ${text}`)
  return key
}

describe('random progressions, as drawn before harmony was computed by rule', () => {
  it.each(['C', 'F#', 'Eb', 'Bbm', 'Am'])('in %s', (text) => {
    const key = keyOf(text)
    const lines = [1, 2, 3, 4].flatMap((seed) =>
      [2, 4, 8].map((bars) => numeralsLine(randomProgression(key, bars, seeded(seed)))),
    )
    expect(lines).toMatchSnapshot()
  })
})

describe('minor-key chords, placed before harmony was computed by rule', () => {
  it.each(['Am', 'Bbm', 'F#m', 'Ebm'])('in %s', (text) => {
    const { tonic } = keyOf(text)
    const line = (notes: 3 | 4) =>
      placeMinorKeyChords(tonic, notes, 0)
        .map((each) => `${each.numeral}=${each.symbol}`)
        .join(' ')
    expect({ triads: line(3), sevenths: line(4) }).toMatchSnapshot()
  })
})

const CHORDS = [
  'C',
  'Am',
  'Cmaj7',
  'Cm7',
  'G7',
  'Dm7',
  'Bm7b5',
  'Cdim7',
  'C6',
  'Cm6',
  'CmMaj7',
  'Csus4',
  'F#m7',
  'Bb7b9',
  'Ebmaj9',
  'G13',
  'E7#9',
  'Dm9',
  'Cm11',
  'Ab7#5',
  'C7sus4',
  'Gb7',
  'C#m7',
]

describe('voicings, as built before they became data', () => {
  it.each(CHORDS)('of %s', (symbol) => {
    const [chord] = chordsNamed(symbol)
    if (!chord) throw new Error(`no chord ${symbol}`)
    const tones = spellChord(chord.root, chord.quality)
    const built = Object.fromEntries(
      VOICINGS.map((voicing) => {
        const bar = voicingBar(tones, voicing)
        if (bar) return [voicing, bar]
        const inversions = voicingTakesInversion(voicing) ? Math.min(tones.length, 4) : 1
        return [
          voicing,
          Array.from({ length: inversions }, (_, inversion) => {
            const placed = voiceChord(tones, voicing, inversion)
            const hand = (keys: typeof placed.lh) =>
              keys.map((each) => `${noteName(each.tone.note)}${each.midi}`).join(',')
            const all = [...placed.lh, ...placed.rh].map((each) => each.midi)
            return `${hand(placed.lh)} | ${hand(placed.rh)} : ${voicingKind(all) ?? '-'}`
          }),
        ]
      }),
    )
    expect(built).toMatchSnapshot()
  })
})
