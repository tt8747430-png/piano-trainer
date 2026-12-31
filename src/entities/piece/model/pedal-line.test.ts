import { expect, it } from 'vitest'
import type { PedalEvent } from '@piano/music'
import { readPedalLine, writePedalLine } from './pedal-line'

it('keeps three pedals pressed at the same moment apart in the saved song', () => {
  const pedal: PedalEvent[] = [
    { tick: 0, kind: 'down', level: 0.5 },
    { tick: 0, pedal: 'sostenuto', kind: 'down' },
    { tick: 0, pedal: 'una-corda', kind: 'down' },
    { tick: 960, kind: 'up' },
    { tick: 960, pedal: 'una-corda', kind: 'up' },
  ]
  expect(readPedalLine(writePedalLine(pedal), 'song')).toEqual(pedal)
})
