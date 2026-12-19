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
