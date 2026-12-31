import { expect, it } from 'vitest'
import { pedalLine } from './pedal'

it('retakes the sustain pedal where two lines meet, and carries una corda on', () => {
  const meeting = (pedal?: 'una-corda') =>
    pedalLine(
      (['down', 'up', 'down', 'up'] as const).map((kind, i) => ({
        tick: [0, 960, 960, 1920][i] ?? 0,
        kind,
        ...(pedal ? { pedal } : {}),
      })),
    ).map(({ tick, kind }) => `${kind} ${tick}`)
  expect(meeting()).toEqual(['down 0', 'change 960', 'up 1920'])
  expect(meeting('una-corda')).toEqual(['down 0', 'up 1920'])
})
