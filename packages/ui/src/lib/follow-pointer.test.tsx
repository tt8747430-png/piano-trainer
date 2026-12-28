import { expect, it, vi } from 'vitest'
import { followPointer } from './follow-pointer'

const point = (type: string, pointerId: number) =>
  window.dispatchEvent(new PointerEvent(type, { pointerId }))

it('follows only the pointer that started it, to its end', () => {
  const move = vi.fn<(event: PointerEvent) => void>()
  const end = vi.fn<(event: PointerEvent) => void>()
  followPointer({ pointerId: 1 }, move, end)
  point('pointermove', 2)
  point('pointerup', 2)
  point('pointermove', 1)
  point('pointerup', 1)
  point('pointermove', 1)
  expect(move.mock.calls.map(([{ pointerId }]) => pointerId)).toEqual([1])
  expect(end.mock.calls.map(([{ pointerId }]) => pointerId)).toEqual([1])
})
