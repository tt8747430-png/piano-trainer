import { expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { midi } from '@piano/music'
import { useHeardChord } from './use-heard-chord'

const voice = vi.hoisted(() => ({ down: vi.fn(), up: vi.fn() }))
vi.mock('@/shared/lib/services', () => ({ useLiveVoice: () => voice }))

it('lets each chord sound its full time when one is pressed twice, and none after the page is left', async () => {
  vi.useFakeTimers()
  const keys = [midi(60), midi(64), midi(67)]
  const { result, unmount } = await renderHook(() => useHeardChord())
  result.current(keys)
  vi.advanceTimersByTime(500)
  result.current(keys)
  expect(voice.up).toHaveBeenCalledTimes(1)
  vi.advanceTimersByTime(500)
  expect(voice.up).toHaveBeenCalledTimes(1)
  vi.advanceTimersByTime(250)
  expect(voice.up).toHaveBeenCalledTimes(2)
  result.current(keys)
  await unmount()
  expect(voice.up).toHaveBeenCalledTimes(3)
  vi.advanceTimersByTime(1000)
  expect(voice.up).toHaveBeenCalledTimes(3)
  vi.useRealTimers()
})
