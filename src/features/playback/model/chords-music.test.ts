import { expect, it } from 'vitest'
import { midi, note, parseChordSymbol, voiceProgression } from '@piano/music'
import { chordsMusic } from './chords-music'

const D = [
  {
    chord: parseChordSymbol('D'),
    symbol: 'D',
    hands: { lh: [], rh: [midi(62), midi(66), midi(69)] },
  },
]
const C_MAJOR = { tonic: note('C'), minor: false }

it('writes a row of chords in the key it is in', () => {
  const G_MAJOR = { tonic: note('G'), minor: false }
  expect(chordsMusic(D, { key: G_MAJOR }).key).toEqual(G_MAJOR)
})

it('writes chords of no key, or of one too far for a signature, without a signature', () => {
  expect(chordsMusic(D).key).toEqual(C_MAJOR)
  expect(chordsMusic(D, { key: { tonic: note('G', 1), minor: false } }).key).toEqual(C_MAJOR)
})

it('writes every note on the staff of the hand that plays it, below middle C too', () => {
  const symbols = ['C', 'G']
  const chords = symbols.map(parseChordSymbol)
  const hands = voiceProgression(chords)
  const { notes } = chordsMusic(
    chords.map((chord, i) => ({
      chord,
      symbol: symbols[i] ?? '',
      hands: hands[i] ?? { lh: [], rh: [] },
    })),
  )
  expect(notes.map((n) => `${n.midi} ${n.hand}`)).toEqual([
    '48 lh',
    '60 rh',
    '64 rh',
    '67 rh',
    '55 lh',
    '59 rh',
    '62 rh',
    '67 rh',
  ])
})
