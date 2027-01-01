import { expect, it } from 'vitest'
import { C_MAJOR, TICKS_PER_BEAT, type Meter } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'
import { audibleHands } from './schedule'
import { advanceLoop, startLoop, type LoopOptions, type RestBetween } from './loop'

const oneBar = (meter: Meter, beats: number): Performance => ({
  key: C_MAJOR,
  meter,
  totalTicks: beats * TICKS_PER_BEAT,
  bars: [{ startTick: 0, beats, section: 0, system: 0, chords: [] }],
  chords: [],
  notes: [],
  beatGroups: [],
  pedal: [],
})

function between(meter: Meter, beats: number, rest: RestBetween, change: Partial<LoopOptions>) {
  const first = startLoop(
    oneBar(meter, beats),
    {
      hands: audibleHands('both'),
      tempo: 60,
      range: { from: 0, to: beats * TICKS_PER_BEAT },
      fromTick: 0,
      rest,
      ...change,
    },
    0,
  )
  const second = advanceLoop(first, beats).passes.at(-1)
  return {
    lead: second?.musicStart,
    clicks: (second?.sounds ?? []).flatMap((sound) =>
      sound.kind === 'click' ? [`${sound.at}${sound.accent ? '!' : ''}${sound.voice ?? ''}`] : [],
    ),
  }
}

it.each<[string, Meter, number, RestBetween, Partial<LoopOptions>, number, string]>([
  ['a bar of 4/4', '4/4', 4, 'bar', {}, 4, '0! 1 2 3'],
  ['a bar of 5/8', '5/8', 2.5, 'bar', {}, 2.5, '0! 1.5'],
  ['a bar of 6/8', '6/8', 2, 'bar', {}, 2, '0! 1'],
  ['two beats', '4/4', 4, 2, {}, 2, '0! 1'],
  ['a silent bar', '5/8', 2.5, 'bar', { restSilent: true }, 2.5, ''],
  [
    'the chosen metronome sound',
    '4/4',
    4,
    2,
    { voicing: { sound: 'beep', meter: '4/4', levels: null } },
    2,
    '0!beep 1beep',
  ],
])('counts %s between repeats', (_, meter, beats, rest, change, lead, clicks) => {
  const heard = between(meter, beats, rest, change)
  expect(heard.lead).toBe(lead)
  expect(heard.clicks.join(' ')).toBe(clicks)
})
