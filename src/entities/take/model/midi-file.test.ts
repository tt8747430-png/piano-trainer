import { expect, it } from 'vitest'
import { beatsPerBar, type Meter } from '@piano/music'
import { midiFile } from './midi-file'
import { takeId } from './types'

function signatureOf(meter: Meter) {
  const bar = (beatsPerBar(meter) * 60_000) / 90
  const bytes = midiFile({
    id: takeId(1),
    pieceId: 'my-1',
    made: 0,
    tempo: 90,
    meter,
    fromBar: 1,
    length: Math.round(2 * bar),
    bars: [0, Math.round(bar), Math.round(2 * bar)],
    notes: [],
    pedals: [],
  })
  const signatures = [...bytes].flatMap((byte, at) =>
    byte === 0xff && bytes[at + 1] === 0x58 && bytes[at + 2] === 4
      ? [`${bytes[at + 3]}/${2 ** (bytes[at + 4] ?? 0)}`]
      : [],
  )
  return signatures
}

it.each<Meter>(['4/4', '6/8', '7/8', '7/16', '5/16'])('writes a take in %s as it was', (meter) => {
  expect(signatureOf(meter)).toEqual([meter])
})
