import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { renderHook } from 'vitest-browser-react'
import { useSongPlayerBarForm } from './use-song-player-bar-form'

afterEach(() => page.viewport(1280, 800))

it.each([
  [390, 844, 'phone'],
  [844, 390, 'phone'],
  [820, 1180, 'tablet'],
  [1180, 820, 'laptop'],
] as const)('at %i by %i the song’s bar is the %s one', async (width, height, form) => {
  await page.viewport(width, height)
  const { result } = await renderHook(() => useSongPlayerBarForm())
  expect(result.current).toBe(form)
})
