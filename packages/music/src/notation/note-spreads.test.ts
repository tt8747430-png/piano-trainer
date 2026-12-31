import { expect, it } from 'vitest'
import { noteSpreads } from './note-spreads'

it('keeps a spacing until the next change, and goes back to the layout where asked', () => {
  const bars = [
    {},
    { noteSpacing: 100 },
    {},
    { noteSpacing: 0 },
    { noteSpacing: 'layout' },
    {},
  ] as const
  expect(noteSpreads(bars, 50)).toEqual([1, 1.5, 1.5, 0.5, 1, 1])
})
