import { describe, expect, it } from 'vitest'
import {
  endingLabel,
  endingList,
  endingOfNumbers,
  endingToken,
  playOrder,
  type BarMarks,
} from './bar-marks'

describe('endings that skip a pass', () => {
  it('reads "1, 3" as an ending for the first and third times only', () => {
    expect(endingOfNumbers('1, 3')).toEqual({ ending: 1, endingTo: 3, endingPasses: [1, 3] })
    expect(endingOfNumbers('1-3')).toEqual({ ending: 1, endingTo: 3 })
    expect(endingOfNumbers('3, 1')).toEqual({ ending: 1, endingTo: 3, endingPasses: [1, 3] })
    expect(endingOfNumbers('1, 1')).toBeNull()
  })

  it('labels and numbers it as written', () => {
    const bar: BarMarks = { ending: 1, endingTo: 3, endingPasses: [1, 3] }
    expect(endingLabel(bar)).toBe('1., 3.')
    expect(endingList(bar)).toBe('1, 3')
    expect(endingToken(bar)).toBe('1,3')
  })

  it('plays the 1, 3 bar on passes one and three and the 2 bar on pass two', () => {
    const bars: BarMarks[] = [
      { repeatStart: true },
      { ending: 1, endingTo: 3, endingPasses: [1, 3], barline: 'repeat', times: 3 },
      { ending: 2, barline: 'repeat' },
      {},
    ]
    expect(playOrder(bars)).toEqual([0, 1, 0, 2, 0, 1, 3])
  })
})

describe('a repeat with no start sign goes back to just after the repeat before it', () => {
  const start: BarMarks = { repeatStart: true }
  const back: BarMarks = { barline: 'repeat' }
  const first: BarMarks = { ending: 1, barline: 'repeat' }
  const oneAndThree: BarMarks = { ending: 1, endingTo: 3, endingPasses: [1, 3], barline: 'repeat' }
  const second: BarMarks = { ending: 2, barline: 'repeat' }
  it.each<[string, BarMarks[], number[]]>([
    ['a plain repeat', [{}, back, {}, back], [0, 1, 0, 1, 2, 3, 2, 3]],
    ['endings 1 and 2', [start, first, second, {}, back], [0, 1, 0, 2, 3, 4, 3, 4]],
    ['endings 1, 3 and 2', [start, oneAndThree, second, {}, back], [0, 1, 0, 2, 0, 1, 3, 4, 3, 4]],
    [
      'endings 1, 3 and 2, straight on',
      [start, oneAndThree, second, back],
      [0, 1, 0, 2, 0, 1, 3, 3],
    ],
    [
      'endings 1, 3 and 2, then endings again',
      [start, oneAndThree, second, {}, first, { ending: 2 }],
      [0, 1, 0, 2, 0, 1, 3, 4, 3, 5],
    ],
  ])('after %s', (_, bars, order) => {
    expect(playOrder(bars)).toEqual(order)
  })
})

describe('a jump back that plays the repeats again', () => {
  const start: BarMarks = { repeatStart: true }
  const back: BarMarks = { barline: 'repeat' }
  it.each<[string, BarMarks[], number[]]>([
    ['D.C. to a repeat from the top', [{}, back, { jump: 'dc' }], [0, 1, 0, 1, 2, 0, 1, 0, 1, 2]],
    [
      'the same with its start written',
      [start, back, { jump: 'dc' }],
      [0, 1, 0, 1, 2, 0, 1, 0, 1, 2],
    ],
    [
      'D.S. to a sign before a repeat',
      [{}, { segno: true }, start, back, { jump: 'ds' }],
      [0, 1, 2, 3, 2, 3, 4, 1, 2, 3, 2, 3, 4],
    ],
    [
      'D.S. to a sign inside a repeat, which goes back to the repeat’s own start',
      [{}, start, { segno: true }, back, { jump: 'ds' }],
      [0, 1, 2, 3, 1, 2, 3, 4, 2, 3, 1, 2, 3, 4],
    ],
    [
      'D.S. to a sign after an earlier repeat',
      [back, { segno: true }, back, { jump: 'ds' }],
      [0, 0, 1, 2, 1, 2, 3, 1, 2, 1, 2, 3],
    ],
  ])('%s', (_, bars, order) => {
    expect(playOrder(bars, true)).toEqual(order)
  })
})
