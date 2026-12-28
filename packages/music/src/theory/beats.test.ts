import { describe, expect, it } from 'vitest'
import {
  barTicks,
  feltBeats,
  feltBeatUnit,
  meterBeats,
  TICKS_PER_BEAT,
  tempoUnitsFor,
  type Meter,
} from './time'

const inBeats = (ticks: readonly number[]) => ticks.map((each) => each / TICKS_PER_BEAT)

describe('the beats a bar is felt in', () => {
  it.each<[Meter, readonly number[] | undefined, readonly number[]]>([
    ['4/4', undefined, [1, 1, 1, 1]],
    ['3/4', undefined, [1, 1, 1]],
    ['2/2', undefined, [2, 2]],
    ['6/4', undefined, [3, 3]],
    ['9/4', undefined, [3, 3, 3]],
    ['3+3/4', undefined, [3, 3]],
    ['3+2/4', undefined, [1, 1, 1, 1, 1]],
    ['6/2', undefined, [6, 6]],
    ['6/8', undefined, [1, 1]],
    ['6/16', undefined, [0.75, 0.75]],
    ['5/8', undefined, [1.5, 1]],
    ['5/8', [2, 3], [1, 1.5]],
    ['7/8', [3, 2, 2], [1.5, 1, 1]],
  ])('%s grouped %o is %o', (meter, grouping, beats) => {
    expect(inBeats(feltBeats(meter, grouping))).toEqual(beats)
  })

  it.each<[Meter, readonly number[]]>([
    ['6/8', [2, 2, 2]],
    ['9/8', [2, 2, 2, 3]],
    ['7/8', [3, 2, 2]],
  ])('fill the bar of %s when it is grouped %o', (meter, grouping) => {
    const filled = meterBeats(meter, grouping).reduce((sum, each) => sum + each, 0)
    expect(filled).toBe(barTicks(meter))
  })
})

describe('the note a tempo counts', () => {
  it.each([
    ['4/4', '4'],
    ['2/2', '2'],
    ['3/4', '4'],
    ['6/8', '4.'],
    ['6/4', '2.'],
    ['12/4', '2.'],
    ['6/16', '8.'],
    ['5/8', '4'],
  ] as const)('in %s is %s, and is offered', (meter, unit) => {
    expect(feltBeatUnit(meter)).toBe(unit)
    expect(tempoUnitsFor(meter)).toContain(unit)
  })
})
