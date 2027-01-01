import { describe, expect, it } from 'vitest'
import { timeSignature, timeSignatureText } from './time'

describe('the time signature that writes an irregular bar', () => {
  it('writes a bar of 31 thirty-second notes as 31/32, as Dorico does', () => {
    expect(timeSignature(3.875, '3/4')).toEqual({ count: 31, unit: 32 })
  })

  it('keeps quarters and eighths where they suffice', () => {
    expect(timeSignature(5, '4/4')).toEqual({ count: 5, unit: 4 })
    expect(timeSignature(2.5, '4/4')).toEqual({ count: 5, unit: 8 })
  })

  it('rounds a bar no time signature can write to its nearest thirty-second, never failing', () => {
    expect(timeSignature(3.96875, '3/4')).toEqual({ count: 4, unit: 4 })
    expect(timeSignature(1 / 7, '4/4')).toEqual({ count: 1, unit: 32 })
  })
})

it('names a bar that fits no value by the nearest, in dotted beats too', () => {
  expect(timeSignatureText(timeSignature(3.1 / 3, '6/8'))).toBe('3/8')
})
