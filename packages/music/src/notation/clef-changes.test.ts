import { expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT } from '@piano/music'
import { scoreToMei } from './mei'
import { notate } from './notate'
import type { Score } from './types'

const BAR = 4 * TICKS_PER_BEAT

const threeBars = (): Score => {
  const score = notate({
    key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
    meter: '4/4',
    bars: [0, 1, 2].map((bar) => ({ startTick: bar * BAR, beats: 4 })),
    notes: [],
    chords: [],
  })
  return {
    ...score,
    measures: score.measures.map((measure, bar) =>
      bar > 0 ? { ...measure, clefs: { bass: 'treble' as const } } : measure,
    ),
  }
}

const barOf = (mei: string, bar: number) =>
  new RegExp(`<measure xml:id="m-${bar}".*?</measure>`, 's').exec(mei)?.[0] ?? ''

it('writes a clef change at the end of the bar before it, so a new line opens in the new clef', () => {
  const mei = scoreToMei(threeBars(), { systemStarts: [1] })
  expect(barOf(mei, 0)).toMatch(/<clef xml:id="clef-1-2"[^>]*\/><\/layer>/)
  expect(barOf(mei, 1)).not.toContain('<clef')
})

it('leaves out a change that comes after the last bar drawn', () => {
  expect(scoreToMei(threeBars(), { bars: { from: 0, to: 1 } })).not.toContain('<clef ')
})

it('writes the clef of the line after it before the closing bar line, not after it', () => {
  const score = threeBars()
  const mei = scoreToMei(score, { bars: { from: 0, to: 1 }, next: score.measures[1] })
  expect(barOf(mei, 0)).toMatch(/<clef xml:id="clef-1-2"[^>]*\/><\/layer>/)
  expect(mei).not.toContain('m-next')
})

it('sets the notes under a percussion clef where the treble clef has them', () => {
  const score = notate({
    key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
    meter: '4/4',
    bars: [{ startTick: 0, beats: 4 }],
    notes: [
      {
        midi: midi(71),
        startTick: 0,
        durationTicks: BAR,
        hand: 'rh',
        spelled: { letter: 'B', accidental: 0 },
      },
    ],
    chords: [],
  })
  const measures = score.measures.map((measure) => ({
    ...measure,
    clefs: { treble: 'percussion' as const },
  }))
  expect(scoreToMei({ ...score, measures })).toMatch(/pname="b" oct="4"[^>]*loc="4"/)
})
