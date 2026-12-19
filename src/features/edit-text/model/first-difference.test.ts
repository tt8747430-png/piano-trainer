import { describe, expect, it } from 'vitest'
import { firstDifference } from './first-difference'

describe('firstDifference', () => {
  it('finds nothing between equal values', () => {
    expect(firstDifference({ a: [1, { b: 'x' }] }, { a: [1, { b: 'x' }] })).toBeNull()
  })

  it('names the first changed value by its path', () => {
    expect(firstDifference({ a: [1, { b: 'x' }] }, { a: [1, { b: 'y' }] })).toStrictEqual({
      at: 'body.a[1].b',
      was: 'x',
      now: 'y',
    })
  })

  it('tells a missing key and a missing item from an undefined one', () => {
    expect(firstDifference({ a: 1 }, { a: 1, b: undefined })).toStrictEqual({
      at: 'body.b',
      was: '(absent)',
      now: undefined,
    })
    expect(firstDifference([1, 2], [1])).toStrictEqual({ at: 'body[1]', was: 2, now: '(absent)' })
  })

  it('quotes keys that are not plain names', () => {
    expect(firstDifference({ 'a-b': 1 }, { 'a-b': 2 })?.at).toBe('body["a-b"]')
  })
})
