import { expect, it } from 'vitest'
import { selectIsReadThrough } from './selectors'
import { EMPTY_PROGRESS } from './types'

it.each([
  { read: undefined, through: false },
  { read: [0], through: false },
  { read: [0, 2], through: false },
  { read: [0, 1, 2], through: true },
])(
  'counts a lesson of 3 sections with $read read as read through: $through',
  ({ read, through }) => {
    const id = 'lesson:tensions' as const
    const state = { ...EMPTY_PROGRESS, read: read ? { [id]: read } : {} }
    expect(selectIsReadThrough(id, 3)(state)).toBe(through)
  },
)

it('does not count a lesson nothing is written in yet as read through', () => {
  expect(selectIsReadThrough('lesson:lesson-5', 0)(EMPTY_PROGRESS)).toBe(false)
})
