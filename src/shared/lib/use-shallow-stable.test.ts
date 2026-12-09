// @vitest-environment jsdom
import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { sameFields, useShallowStable } from './use-shallow-stable'

describe('sameFields', () => {
  it('compares each field by identity', () => {
    expect(sameFields({ a: 1, b: 'x' }, { a: 1, b: 'x' })).toBe(true)
    expect(sameFields({ a: 1 }, { a: 2 })).toBe(false)
    expect(sameFields({ a: 1 }, { a: 1, b: 2 })).toBe(false)
    expect(sameFields({ a: [] }, { a: [] })).toBe(false)
  })
})

describe('useShallowStable', () => {
  it('keeps the first object while its fields stay the same', () => {
    const { result, rerender } = renderHook(({ n }) => useShallowStable({ n }), {
      initialProps: { n: 1 },
    })
    const first = result.current
    rerender({ n: 1 })
    expect(result.current).toBe(first)
    rerender({ n: 2 })
    expect(result.current).toEqual({ n: 2 })
    expect(result.current).not.toBe(first)
  })
})
