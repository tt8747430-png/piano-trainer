import { describe, expect, it } from 'vitest'
import { judgeTaps } from './rhythm-judge'

const verdicts = (onsets: number[], taps: number[]) =>
  judgeTaps(onsets, taps).onsets.map((each) => each.verdict)

describe('judgeTaps', () => {
  it('sorts each tap by how far it falls from its note', () => {
    expect(verdicts([1, 2, 3, 4, 5], [1.02, 2.08, 2.85, 4.2, 9])).toEqual([
      'onTime',
      'close',
      'early',
      'late',
      'missed',
    ])
  })

  it('gives each note at most one tap and counts the rest as extra', () => {
    const judged = judgeTaps([1, 2], [0.99, 1.01, 2, 2.5])
    expect(judged.onsets.map((each) => each.verdict)).toEqual(['onTime', 'onTime'])
    expect(judged.extra).toBe(2)
  })

  it('reaches no further than half the way to the next note, so fast notes are not confused', () => {
    expect(verdicts([1, 1.2], [1.12])).toEqual(['missed', 'close'])
  })

  it('takes extra taps off the accuracy, so tapping without a stop is no perfect run', () => {
    expect(judgeTaps([1, 2], [1, 1.5, 2, 2.5]).accuracy).toBe(50)
    expect(judgeTaps([1, 2], [1, 2]).accuracy).toBe(100)
  })

  it('scores on time and close as right, and says whether the learner rushes or drags', () => {
    const judged = judgeTaps([1, 2, 3, 4], [0.95, 1.94, 2.96])
    expect(judged.accuracy).toBe(75)
    expect(judged.meanOffset).toBeLessThan(0)
  })
})
