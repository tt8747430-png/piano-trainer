import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { useSectionHeading } from './use-section-heading'

it.each([
  ['A', 'Part A'],
  ['B2', 'Part B2'],
  ['12', 'Part 12'],
  ['Breakdown', 'Breakdown'],
  ['A & B', 'A & B'],
  ['B side', 'B side'],
])('heads a part labelled %s with “%s”', async (label, heading) => {
  const { result } = await renderHook(() => useSectionHeading())
  expect(result.current({ kind: 'part', label })).toBe(heading)
})
