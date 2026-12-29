import { expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT, type Hand } from '@piano/music'
import { patternRoll } from './pattern-roll'

const beatNote = (beat: number, hand: Hand | 'staff') => ({
  midi: midi(60),
  startTick: beat * TICKS_PER_BEAT,
  durationTicks: TICKS_PER_BEAT,
  hand,
})

it('gives every beat of the bar the same room, whether or not a note sounds to its end', () => {
  const roll = patternRoll({
    bars: [
      { startTick: 0, beats: 4 },
      { startTick: 4 * TICKS_PER_BEAT, beats: 4 },
    ],
    notes: [beatNote(0, 'lh'), beatNote(6, 'rh'), beatNote(6, 'staff')],
  })
  expect(roll.length).toBe(8 * TICKS_PER_BEAT)
  expect(roll.bars.map((bar) => bar.at / roll.length)).toEqual([0, 0.5])
  expect(roll.notes.map((note) => [note.at / roll.length, note.hand])).toEqual([
    [0, 'lh'],
    [0.75, 'rh'],
  ])
})
