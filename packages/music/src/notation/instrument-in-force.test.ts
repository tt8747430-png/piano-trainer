import { describe, expect, it } from 'vitest'
import { instrumentsInForce } from './instrument-in-force'

const bars = [
  { startTick: 0 },
  {
    startTick: 1920,
    labels: [{ staff: 'treble', tick: 1920, text: 'Piccolo', kind: 'instrument' }],
  },
  { startTick: 3840, labels: [{ staff: 'treble', tick: 4800, text: 'Flute', kind: 'instrument' }] },
  { startTick: 5760 },
] as const

describe('instrumentsInForce', () => {
  it('names no change before the first one', () => {
    expect(instrumentsInForce({ measures: bars }, 0).size).toBe(0)
  })

  it('names the instrument a staff changed to at or before the bar starts', () => {
    expect(instrumentsInForce({ measures: bars }, 1).get('treble')).toBe('Piccolo')
    expect(instrumentsInForce({ measures: bars }, 2).get('treble')).toBe('Piccolo')
    expect(instrumentsInForce({ measures: bars }, 3).get('treble')).toBe('Flute')
  })
})
