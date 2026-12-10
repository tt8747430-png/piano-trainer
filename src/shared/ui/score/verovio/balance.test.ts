import { describe, expect, it } from 'vitest'
import { balancedLines, justifiable } from './balance'

describe('balancedLines', () => {
  it('spreads the last lines evenly until the last is full enough', () => {
    expect(balancedLines([[25, 25, 25, 25], [25, 25, 25, 25], [25]], 100)).toEqual([3, 3, 3])
  })
  it('moves only as many lines as it needs', () => {
    expect(
      balancedLines(
        [
          [20, 20, 20, 20, 20],
          [20, 20, 20, 20, 20],
          [20, 20, 20],
        ],
        100,
      ),
    ).toEqual([5, 4, 4])
  })
  it('leaves a full enough last line', () => {
    expect(
      balancedLines(
        [
          [25, 25, 25, 25],
          [25, 25, 25, 10],
        ],
        100,
      ),
    ).toBeNull()
  })
  it('leaves a single line', () => {
    expect(balancedLines([[10]], 100)).toBeNull()
  })
})

describe('justifiable', () => {
  it('justifies a page from 60% full', () => {
    expect([0.5, 0.6, 0.9, 1].map(justifiable)).toEqual([false, true, true, false])
  })
})
