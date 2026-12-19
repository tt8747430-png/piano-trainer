import { describe, expect, it } from 'vitest'
import { partsParams } from '@/shared/lib'
import { noteParam, partsOf, type ChordQuality, type Letter } from '@/shared/lib/music'
import type { ChordView } from './chord-view'
import { nextChords } from './next-chords'

const view = (root: Letter, quality: ChordQuality): ChordView => ({
  root: noteParam({ letter: root, accidental: 0 }),
  ...partsParams(partsOf(quality)),
  voicing: 'close',
  inversion: 0,
  hands: 'rh',
})

const numerals = (chords: ReturnType<typeof nextChords>) => chords.map((each) => each.numeral)

describe('borrowed chords', () => {
  it('offers C major the chords of C minor that C major has not', () => {
    expect(numerals(nextChords(view('C', 'maj'), 'borrowed'))).toEqual([
      'i',
      'ii°',
      '♭III',
      'iv',
      'v',
      '♭VI',
      '♭VII',
    ])
  })

  it('offers A minor the chords of A major, the raised degrees marked, its leading-note chord plain vii°', () => {
    expect(numerals(nextChords(view('A', 'min'), 'borrowed'))).toEqual([
      'I',
      'ii',
      '♯iii',
      'IV',
      '♯vi',
      'vii°',
    ])
  })
})
