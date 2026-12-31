import { expect, it } from 'vitest'
import { C_MAJOR, midi, TICKS_PER_BEAT, type Articulation } from '@piano/music'
import { scoreToMei } from './mei'
import { notate } from './notate'

const BAR = 4 * TICKS_PER_BEAT

const drawn = (beats: number, articulations: readonly Articulation[]) => {
  const mei = scoreToMei(
    notate({
      key: C_MAJOR,
      meter: '4/4',
      bars: [0, 1].map((bar) => ({ startTick: bar * BAR, beats: 4 })),
      notes: [
        {
          midi: midi(74),
          spelled: { letter: 'D', accidental: 0 },
          startTick: BAR - TICKS_PER_BEAT,
          durationTicks: beats * TICKS_PER_BEAT,
          hand: 'rh',
          marks: { articulations },
        },
      ],
      chords: [],
    }),
  )
  return [...mei.matchAll(/<note xml:id="n-treble-(\d+)-1-0"[^>]*>(.*?)<\/note>/g)].map(
    ([, tick, inside]) => [
      Number(tick) / TICKS_PER_BEAT,
      [...(inside ?? '').matchAll(/<artic xml:id="([^"]*)" artic="(\w+)"/g)].map(
        ([, id, artic]) => `${artic} ${id?.includes(`-${BAR - TICKS_PER_BEAT}-`)}`,
      ),
    ],
  )
}

it('draws an accent at the start of a tied note and a staccato at its end, both the same note’s', () => {
  expect(drawn(2, ['accent', 'staccato', 'tenuto'])).toEqual([
    [3, ['acc true']],
    [4, ['stacc true', 'ten true']],
  ])
})

it('keeps them all on a note written as one', () => {
  expect(drawn(1, ['accent', 'staccato'])).toEqual([[3, ['acc true', 'stacc true']]])
})
