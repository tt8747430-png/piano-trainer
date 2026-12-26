import { expect, it } from 'vitest'
import { midi, note, parseChordSymbol } from '@/shared/lib/music'
import { chordsMusic } from './chords-music'

const D = [{ chord: parseChordSymbol('D'), symbol: 'D', keys: [midi(62), midi(66), midi(69)] }]
const C_MAJOR = { tonic: note('C'), minor: false }

it('writes a row of chords in the key it is in', () => {
  const G_MAJOR = { tonic: note('G'), minor: false }
  expect(chordsMusic(D, { key: G_MAJOR }).key).toEqual(G_MAJOR)
})

it('writes chords of no key, or of one too far for a signature, without a signature', () => {
  expect(chordsMusic(D).key).toEqual(C_MAJOR)
  expect(chordsMusic(D, { key: { tonic: note('G', 1), minor: false } }).key).toEqual(C_MAJOR)
})
