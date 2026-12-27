import { describe, expect, it } from 'vitest'
import { scrollToReveal } from './keyboard-view'

describe('keys that exactly fill the view', () => {
  it('are shown whole, with no margin at the right', () => {
    const metrics = { scrollLeft: 0, clientWidth: 370, scrollWidth: 1200 }
    const left = 40
    const right = left + (370 / 1200) * 100
    expect(scrollToReveal(metrics, { left, right })).toBeCloseTo(480)
  })
})
