import { describe, expect, it } from 'vitest'
import { signedMs, timingLean } from './timing-lean'

describe('timingLean', () => {
  it('says the learner rushes or drags only past 20 ms on average', () => {
    expect(timingLean(-21)).toBe('rush')
    expect(timingLean(-20)).toBe('steady')
    expect(timingLean(20)).toBe('steady')
    expect(timingLean(35)).toBe('drag')
    expect(timingLean(null)).toBeNull()
  })

  it('signs an offset with a true minus', () => {
    expect(signedMs(35)).toBe('+35')
    expect(signedMs(-12)).toBe('−12')
    expect(signedMs(0)).toBe('0')
  })
})
