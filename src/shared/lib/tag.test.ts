import { expect, it } from 'vitest'
import { TAG_MAX, tagOf, tagsOf } from './tag'

it.each([
  ['  Left   hand ', 'Left hand'],
  ['   ', null],
  ['a'.repeat(TAG_MAX + 1), 'a'.repeat(TAG_MAX)],
])('keeps the tag %j as %j', (typed, kept) => {
  expect(tagOf(typed)).toBe(kept)
})

it('keeps a tag as it was first written, once, and no more than fit', () => {
  expect(tagsOf(['jazz', 'Jazz', 7, '', 'Hymn', 'Choir'], 2)).toEqual(['jazz', 'Hymn'])
})
