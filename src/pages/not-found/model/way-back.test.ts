import { expect, it } from 'vitest'
import { wayBackFrom } from './way-back'

it.each([
  ['/profile/xyz', 'profile'],
  ['/settings/xyz', 'settings'],
  ['/practice/xyz', 'practice'],
  ['/songs/folders-old/xyz/abc', 'songs'],
  ['/courses/a/b/c/d', 'learn'],
  ['/profiles', 'learn'],
  ['/xyz', 'learn'],
])('leads from the missing page %s to %s', (path, way) => {
  expect(wayBackFrom(path)).toBe(way)
})
