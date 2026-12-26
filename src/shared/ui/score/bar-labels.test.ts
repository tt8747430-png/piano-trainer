import { describe, expect, it } from 'vitest'
import { acrossOneSystem, barLabels, type BarNumbering } from './bar-labels'

const TWELVE = Array.from({ length: 12 }, () => ({ section: 0 }))
const same = () => true
const numbers = (numbering: BarNumbering, from: number, to: number, bars = TWELVE) =>
  barLabels(bars, from, to, false, same, numbering).map((label) => label.number)

describe('the bar numbers of a system', () => {
  it('number its first bar, but not the first of the piece', () => {
    expect(numbers('system', 0, 3)).toEqual([undefined, undefined, undefined])
    expect(numbers('system', 3, 6)).toEqual([4, undefined, undefined])
  })

  it('number every bar after the first', () => {
    expect(numbers('every', 0, 3)).toEqual([undefined, 2, 3])
  })

  it('number each fifth or tenth bar, wherever the systems start', () => {
    expect(numbers('five', 3, 10)).toEqual([undefined, 5, ...Array(4), 10])
    expect(numbers('ten', 3, 10)).toEqual([...Array(6), 10])
  })

  it('count every bar where the whole piece is one long system, unless told otherwise', () => {
    expect(acrossOneSystem('system')).toBe('every')
    expect(acrossOneSystem('ten')).toBe('ten')
    expect(acrossOneSystem('none')).toBe('none')
  })

  it('leave them all out, a new count too', () => {
    const counted = TWELVE.map((bar, at) => (at === 4 ? { ...bar, numberFrom: 1 } : bar))
    expect(numbers('none', 3, 6, counted)).toEqual([undefined, undefined, undefined])
    expect(numbers('system', 3, 6, counted)).toEqual([4, 1, undefined])
  })
})
