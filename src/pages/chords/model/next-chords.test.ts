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
} from '@piano/music'
import { addedChord, stepOf, type ChordView } from './chord-view'
import { nextChords, type NextWay } from './next-chords'

const view = (letter: Letter, accidental: Accidental, quality: ChordQuality): ChordView => ({
  root: noteParam({ letter, accidental }),
  ...partsParams(partsOf(quality)),
  voicing: 'close',
  inversion: 0,
  hands: 'rh',
})

const offered = (from: ChordView, way: NextWay, editing: number | null = null): string =>
  nextChords(from, way, editing)
    .map(({ step, numeral }) => {
      const chord = buildChord(noteFromParam(step.root), partsFromParams(step))
      return `${numeral ?? ''}=${chord.root.letter}${'♯'.repeat(Math.max(0, chord.root.accidental))}${'♭'.repeat(Math.max(0, -chord.root.accidental))}${chord.suffix}/${step.inversion}`
    })
    .join(' ')

const OFFERED: readonly [string, NextWay, ChordView, string][] = [
  ['C major', 'diatonic', view('C', 0, 'maj'), 'ii=Dm/0 iii=Em/0 IV=F/0 V=G/0 vi=Am/0 vii°=B°/0'],
  [
    'C major seventh',
    'diatonic',
    view('C', 0, 'maj7'),
    'ii7=Dm7/0 iii7=Em7/0 IVmaj7=Fmaj7/0 V7=G7/0 vi7=Am7/0 viiø7=Bm7♭5/0',
  ],
  [
    'C major',
    'borrowed',
    view('C', 0, 'maj'),
    'i=Cm/0 ii°=D°/0 ♭III=E♭/0 iv=Fm/0 v=Gm/0 ♭VI=A♭/0 ♭VII=B♭/0',
  ],
  [
    'C major seventh',
    'borrowed',
    view('C', 0, 'maj7'),
    'i7=Cm7/0 iiø7=Dm7♭5/0 ♭IIImaj7=E♭maj7/0 iv7=Fm7/0 v7=Gm7/0 ♭VImaj7=A♭maj7/0 ♭VII7=B♭7/0',
  ],
  [
    'F♯ major',
    'diatonic',
    view('F', 1, 'maj'),
    'ii=G♯m/0 iii=A♯m/0 IV=B/0 V=C♯/1 vi=D♯m/1 vii°=E♯°/0',
  ],
  [
    'F♯ major seventh',
    'diatonic',
    view('F', 1, 'maj7'),
    'ii7=G♯m7/0 iii7=A♯m7/0 IVmaj7=Bmaj7/0 V7=C♯7/2 vi7=D♯m7/1 viiø7=E♯m7♭5/1',
  ],
  [
    'F♯ major',
    'borrowed',
    view('F', 1, 'maj'),
    'i=F♯m/0 ii°=G♯°/0 ♭III=A/0 iv=Bm/0 v=C♯m/1 ♭VI=D/1 ♭VII=E/0',
  ],
  [
    'F♯ major seventh',
    'borrowed',
    view('F', 1, 'maj7'),
    'i7=F♯m7/0 iiø7=G♯m7♭5/0 ♭IIImaj7=Amaj7/0 iv7=Bm7/0 v7=C♯m7/2 ♭VImaj7=Dmaj7/1 ♭VII7=E7/1',
  ],
  [
    'E♭ major',
    'diatonic',
    view('E', -1, 'maj'),
    'ii=Fm/0 iii=Gm/0 IV=A♭/0 V=B♭/0 vi=Cm/1 vii°=D°/0',
  ],
  [
    'E♭ major seventh',
    'diatonic',
    view('E', -1, 'maj7'),
    'ii7=Fm7/0 iii7=Gm7/0 IVmaj7=A♭maj7/0 V7=B♭7/0 vi7=Cm7/1 viiø7=Dm7♭5/1',
  ],
  [
    'E♭ major',
    'borrowed',
    view('E', -1, 'maj'),
    'i=E♭m/0 ii°=F°/0 ♭III=G♭/0 iv=A♭m/0 v=B♭m/0 ♭VI=C♭/0 ♭VII=D♭/0',
  ],
  [
    'E♭ major seventh',
    'borrowed',
    view('E', -1, 'maj7'),
    'i7=E♭m7/0 iiø7=Fm7♭5/0 ♭IIImaj7=G♭maj7/0 iv7=A♭m7/0 v7=B♭m7/0 ♭VImaj7=C♭maj7/0 ♭VII7=D♭7/1',
  ],
  [
    'B♭ minor',
    'diatonic',
    view('B', -1, 'min'),
    'ii°=C°/2 III=D♭/2 iv=E♭m/2 V=F/1 VI=G♭/1 VII=A♭/0',
  ],
  [
    'B♭ minor seventh',
    'diatonic',
    view('B', -1, 'm7'),
    'iiø7=Cm7♭5/3 IIImaj7=D♭maj7/3 iv7=E♭m7/2 V7=F7/1 VImaj7=G♭maj7/1 VII7=A♭7/1',
  ],
  [
    'B♭ minor',
    'borrowed',
    view('B', -1, 'min'),
    'I=B♭/0 ii=Cm/2 ♯iii=Dm/2 IV=E♭/2 ♯vi=Gm/1 vii°=A°/0',
  ],
  [
    'B♭ minor seventh',
    'borrowed',
    view('B', -1, 'm7'),
    'Imaj7=B♭maj7/0 ii7=Cm7/3 ♯iii7=Dm7/2 IVmaj7=E♭maj7/2 ♯vi7=Gm7/1 viiø7=Am7♭5/0',
  ],
  ['A minor', 'diatonic', view('A', 0, 'min'), 'ii°=B°/0 III=C/2 iv=Dm/2 V=E/1 VI=F/1 VII=G/0'],
  [
    'A minor seventh',
    'diatonic',
    view('A', 0, 'm7'),
    'iiø7=Bm7♭5/0 IIImaj7=Cmaj7/3 iv7=Dm7/2 V7=E7/1 VImaj7=Fmaj7/1 VII7=G7/1',
  ],
  [
    'A minor',
    'borrowed',
    view('A', 0, 'min'),
    'I=A/0 ii=Bm/0 ♯iii=C♯m/2 IV=D/2 ♯vi=F♯m/1 vii°=G♯°/0',
  ],
  [
    'A minor seventh',
    'borrowed',
    view('A', 0, 'm7'),
    'Imaj7=Amaj7/0 ii7=Bm7/0 ♯iii7=C♯m7/2 IVmaj7=Dmaj7/2 ♯vi7=F♯m7/1 viiø7=G♯m7♭5/0',
  ],
]

describe('the chords offered next, each with its numeral and nearest inversion', () => {
  it.each(OFFERED)('after %s, %s', (_, way, from, chords) => {
    expect(offered(from, way)).toBe(chords)
  })
})

it('places a change nearest to the chord before it, not to the last of the line', () => {
  const start = view('C', 0, 'maj')
  const line = [
    { ...view('F', 0, 'maj'), inversion: 2 },
    { ...view('A', 0, 'min'), inversion: 2 },
  ].reduce((all, next) => addedChord(all, stepOf(next)), start)
  expect(offered(line, 'borrowed', 1)).toBe(offered(start, 'borrowed'))
  expect(offered(line, 'borrowed', null)).not.toBe(offered(start, 'borrowed'))
})
