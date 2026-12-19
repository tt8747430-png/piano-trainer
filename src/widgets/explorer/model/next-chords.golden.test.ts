import { describe, expect, it } from 'vitest'
import { partsFromParams, partsParams } from '@/shared/lib'
import {
  buildChord,
  noteFromParam,
  noteParam,
  partsOf,
  type Accidental,
  type ChordQuality,
  type Letter,
} from '@/shared/lib/music'
import type { ChordView } from './chord-view'
import { nextChords, type NextWay } from './next-chords'

const view = (letter: Letter, accidental: Accidental, quality: ChordQuality): ChordView => ({
  root: noteParam({ letter, accidental }),
  ...partsParams(partsOf(quality)),
  voicing: 'close',
  inversion: 0,
  hands: 'rh',
})

const offered = (from: ChordView, way: NextWay): string =>
  nextChords(from, way)
    .map(({ step, numeral }) => {
      const chord = buildChord(noteFromParam(step.root), partsFromParams(step))
      return `${numeral ?? ''}=${chord.root.letter}${'♯'.repeat(Math.max(0, chord.root.accidental))}${'♭'.repeat(Math.max(0, -chord.root.accidental))}${chord.suffix}/${step.inversion}`
    })
    .join(' ')

const KEYS = [
  ['C major', view('C', 0, 'maj'), view('C', 0, 'maj7')],
  ['F♯ major', view('F', 1, 'maj'), view('F', 1, 'maj7')],
  ['E♭ major', view('E', -1, 'maj'), view('E', -1, 'maj7')],
  ['B♭ minor', view('B', -1, 'min'), view('B', -1, 'm7')],
  ['A minor', view('A', 0, 'min'), view('A', 0, 'm7')],
] as const

describe('next chords, as offered before harmony was computed by rule', () => {
  it.each(KEYS)('%s', (_, triad, seventh) => {
    expect({
      diatonicTriads: offered(triad, 'diatonic'),
      diatonicSevenths: offered(seventh, 'diatonic'),
      borrowedTriads: offered(triad, 'borrowed'),
      borrowedSevenths: offered(seventh, 'borrowed'),
    }).toMatchSnapshot()
  })
})
