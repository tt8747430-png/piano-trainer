import { describe, expect, it } from 'vitest'
import { pedalLine } from './pedal'

describe('pedalLine', () => {
  it('sorts the events by tick', () => {
    expect(
      pedalLine([
        { tick: 8, kind: 'up' },
        { tick: 0, kind: 'down' },
      ]),
    ).toEqual([
      { tick: 0, kind: 'down' },
      { tick: 8, kind: 'up' },
    ])
  })

  it('makes a change where an up and a down meet, in either order', () => {
    expect(
      pedalLine([
        { tick: 0, kind: 'down' },
        { tick: 4, kind: 'up' },
        { tick: 4, kind: 'down' },
        { tick: 9, kind: 'down' },
        { tick: 9, kind: 'up' },
      ]),
    ).toEqual([
      { tick: 0, kind: 'down' },
      { tick: 4, kind: 'change' },
      { tick: 9, kind: 'change' },
    ])
  })

  it('keeps one event of a kind at a tick, and a change over anything else there', () => {
    expect(
      pedalLine([
        { tick: 2, kind: 'down' },
        { tick: 2, kind: 'down' },
        { tick: 5, kind: 'change' },
        { tick: 5, kind: 'up' },
      ]),
    ).toEqual([
      { tick: 2, kind: 'down' },
      { tick: 5, kind: 'change' },
    ])
  })

  it('makes one change of a lift a hair before the next press, as an import writes it apart', () => {
    expect(
      pedalLine([
        { tick: 0, kind: 'down' },
        { tick: 5040 - 300, kind: 'up' },
        { tick: 5040, kind: 'down' },
      ]),
    ).toEqual([
      { tick: 0, kind: 'down' },
      { tick: 5040, kind: 'change' },
    ])
    expect(
      pedalLine([
        { tick: 0, kind: 'down' },
        { tick: 5040, kind: 'up' },
        { tick: 10080, kind: 'down' },
      ]),
    ).toHaveLength(3)
  })

  it('keeps a press’s level, and a retake’s where an up meets a half press', () => {
    expect(
      pedalLine([
        { tick: 0, kind: 'down', level: 0.5 },
        { tick: 4, kind: 'up' },
        { tick: 4, kind: 'down', level: 0.25 },
        { tick: 8, kind: 'up' },
      ]),
    ).toEqual([
      { tick: 0, kind: 'down', level: 0.5 },
      { tick: 4, kind: 'change', level: 0.25 },
      { tick: 8, kind: 'up' },
    ])
  })
})
