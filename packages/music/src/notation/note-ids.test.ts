import { expect, it } from 'vitest'
import { C_MAJOR, midi, TICKS_PER_BEAT } from '@piano/music'
import { notate } from './notate'
import { noteIds } from './note-ids'

it('finds a note doubled by one another voice holds, and never the held half', () => {
  const doubled = { midi: midi(60), spelled: C_MAJOR.tonic, hand: 'rh' } as const
  const score = notate({
    key: C_MAJOR,
    meter: '4/4',
    bars: [0, 1].map((bar) => ({ startTick: bar * 4 * TICKS_PER_BEAT, beats: 4 })),
    notes: [
      { ...doubled, startTick: 0, durationTicks: 5 * TICKS_PER_BEAT },
      { ...doubled, startTick: 2 * TICKS_PER_BEAT, durationTicks: TICKS_PER_BEAT, voice: 2 },
    ],
    chords: [],
  })
  expect([...noteIds(score).keys()]).toEqual(['0:60', `${2 * TICKS_PER_BEAT}:60`])
})
