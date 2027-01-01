import { describe, expect, it } from 'vitest'
import { note, printedChord, type Chord, type Key } from '@piano/music'
import { borrowedTriads, chordsAfter, likeliestChords } from './key-chords'

const C: Key = { tonic: note('C'), minor: false }
const A_MINOR: Key = { tonic: note('A'), minor: true }
const names = (chords: readonly Chord[]) => chords.map(printedChord)

describe('chordsAfter', () => {
  it.each<[string, Key, Chord, string[]]>([
    ['V goes home first', C, { root: note('G'), quality: 'maj' }, ['C', 'Am']],
    ['a 7th moves as its triad does', C, { root: note('G'), quality: 'dom7' }, ['C', 'Am']],
    [
      'a minor key moves to its major V',
      A_MINOR,
      { root: note('D'), quality: 'min' },
      ['E', 'Am', 'G'],
    ],
    ['a root outside the key has no usual next', C, { root: note('A', -1), quality: 'maj' }, []],
  ])('%s', (_, key, before, expected) => {
    expect(names(chordsAfter(key, before))).toEqual(expected)
  })

  it('has nothing before the first chord', () => {
    expect(chordsAfter(C, undefined)).toEqual([])
  })
})

it('borrows the parallel key’s triads, leaving out those the key already has', () => {
  expect(names(borrowedTriads(C))).toEqual(['Cm', 'D°', 'E♭', 'Fm', 'Gm', 'A♭', 'B♭'])
  expect(names(borrowedTriads(A_MINOR))).not.toContain('E')
})

it('suggests the usual next chords first, each chord once', () => {
  const suggested = names(likeliestChords(C, { root: note('A'), quality: 'min' }))
  expect(suggested.slice(0, 3)).toEqual(['F', 'Dm', 'G'])
  expect(new Set(suggested).size).toBe(suggested.length)
})
