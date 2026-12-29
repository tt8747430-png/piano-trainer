import { expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT } from '@piano/music'
import { notate } from '@piano/music/notation'
import { drawScore } from './draw'

const LINE = 780

const score = notate({
  key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
  meter: '4/4',
  bars: [{ startTick: 0, beats: 4 }],
  notes: [
    {
      midi: midi(72),
      spelled: { letter: 'C', accidental: 0 },
      hand: 'rh',
      startTick: 0,
      durationTicks: 4 * TICKS_PER_BEAT,
    },
  ],
  chords: [],
})
const [bar] = score.measures

it.each([
  { name: 'a short last line keeps its own width', past: 0.5, next: undefined, full: false },
  { name: 'a last line that always stretches fills', past: 0, next: undefined, full: true },
  { name: 'a line with music after it fills', past: 0.5, next: bar, full: true },
])('$name', async ({ past, next, full }) => {
  const layout = await drawScore(
    score,
    document.createElement('div'),
    {
      scale: 1,
      fingers: false,
      names: false,
      spell: () => '',
      staves: ['treble'],
      fill: LINE,
      stretchLastPast: past,
      next,
    },
    new AbortController().signal,
  )
  expect(layout.width > LINE / 2).toBe(full)
})
