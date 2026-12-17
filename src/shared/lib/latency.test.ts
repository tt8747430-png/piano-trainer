import { describe, expect, it } from 'vitest'
import { calibrationOf, COMPUTER_KEYBOARD, lessLatency, tapOffset } from './latency'

describe('latency: a played note’s time', () => {
  it('takes the keyboard’s offset off the time it was heard', () => {
    expect(lessLatency(10, 'Roland FP-30X', { 'Roland FP-30X': 40 })).toBeCloseTo(9.96)
  })

  it('moves a keyboard that heard early later', () => {
    expect(lessLatency(10, 'Roland FP-30X', { 'Roland FP-30X': -20 })).toBeCloseTo(10.02)
  })

  it('keeps the time of a keyboard with no offset', () => {
    expect(lessLatency(10, 'Yamaha P-125', { 'Roland FP-30X': 40 })).toBe(10)
  })

  it('keys the computer keyboard by its own name', () => {
    expect(lessLatency(2, COMPUTER_KEYBOARD, { [COMPUTER_KEYBOARD]: 100 })).toBeCloseTo(1.9)
  })
})

describe('latency: a tap against the click', () => {
  it('measures a late tap from the click before it', () => {
    expect(tapOffset(1.79, 1, 0.75)).toBe(40)
  })

  it('measures an early tap from the click after it', () => {
    expect(tapOffset(1.72, 1, 0.75)).toBe(-30)
  })

  it('measures a tap before the first click from the first click', () => {
    expect(tapOffset(0.95, 1, 0.75)).toBe(-50)
  })
})

describe('latency: a calibration', () => {
  it('takes the median of the taps and their range', () => {
    expect(calibrationOf([31, 44, 38, 24, 52, 36, 61, 40])).toEqual({
      offset: 39,
      low: 24,
      high: 61,
      wide: false,
    })
  })

  it('calls taps more than 120 ms apart wide', () => {
    expect(calibrationOf([12, 95, 40, 150, 28, 70, 33, 110])?.wide).toBe(true)
  })

  it('takes the middle tap of an odd count', () => {
    expect(calibrationOf([5, 80, 20])?.offset).toBe(20)
  })

  it('keeps the offset within half a second', () => {
    expect(calibrationOf([900, 900])?.offset).toBe(500)
  })

  it('has none without taps', () => {
    expect(calibrationOf([])).toBeNull()
  })
})
