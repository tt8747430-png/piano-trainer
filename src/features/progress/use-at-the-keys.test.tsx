import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { useAtTheKeys } from './use-at-the-keys'

beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }))
afterEach(() => vi.useRealTimers())

it('counts a passage waited at again, after a silence at the same note', async () => {
  const { result, rerender, act } = await renderHook((waiting?: boolean) =>
    useAtTheKeys(false, waiting !== false, 'first note'),
  )
  expect(result.current).toBe(true)
  await act(() => vi.advanceTimersByTime(31_000))
  expect(result.current).toBe(false)
  await rerender(false)
  await rerender(true)
  expect(result.current).toBe(true)
  await act(() => vi.advanceTimersByTime(31_000))
  expect(result.current).toBe(false)
})
