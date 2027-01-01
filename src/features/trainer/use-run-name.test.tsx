import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { useRunName } from './use-level-name'

it.each([
  ['build-scale:all', 'All scales'],
  ['chords:quiz:c-main', 'The main chords of C'],
  ['intervals:all', null],
])('names the level of the run %s', async (key, level) => {
  const { result } = await renderHook(() => useRunName())
  expect(result.current(key)?.level).toBe(level)
})
