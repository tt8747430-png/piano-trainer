import { describe, expect, it } from 'vitest'
import { around, reaching } from './target-box'

describe('a target box on the score', () => {
  it('reaches past a sign’s edges on every side', () => {
    expect(around({ left: 10, top: 20, right: 30, bottom: 25 }, 4)).toEqual({
      left: 6,
      top: 16,
      width: 28,
      height: 13,
    })
  })

  it('grows a small box to the least size a finger can hit, about its own middle', () => {
    expect(reaching({ left: 10, top: 10, width: 4, height: 44 }, 24)).toEqual({
      left: 0,
      top: 10,
      width: 24,
      height: 44,
    })
  })
})
