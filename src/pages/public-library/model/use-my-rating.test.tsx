import { expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import type { PublicLibrary } from '@/shared/api/public-library'
import { useMyRating } from './use-my-rating'

const OFFLINE = { ok: false, reason: 'offline' } as const
const RATED = { ok: true, value: { average: 4, count: 3 } } as const

function answersLater() {
  const reads: ((stars: number) => void)[] = []
  const rates: ((answer: typeof OFFLINE | typeof RATED) => void)[] = []
  const library: Pick<PublicLibrary, 'myRating' | 'rate'> = {
    myRating: () =>
      new Promise((done) => {
        reads.push((value) => done({ ok: true, value }))
      }),
    rate: () =>
      new Promise((done) => {
        rates.push(done)
      }),
  }
  const onFailed = vi.fn()
  const onRated = vi.fn()
  const shown = () =>
    renderHook(() => useMyRating(library, { itemId: 'a', signedIn: true, onRated, onFailed }))
  return { reads, rates, shown, onFailed, onRated }
}

it('keeps the stars just given when the older rating arrives after them', async () => {
  const { reads, rates, shown } = answersLater()
  const { result, act } = await shown()
  await act(() => result.current.rate(5))
  await act(() => reads[0]?.(2))
  expect(result.current.mine).toBe(5)
  await act(() => rates[0]?.(OFFLINE))
  expect(result.current.mine).toBe(2)
})

it('ignores the failure of a rating that was changed since', async () => {
  const { rates, shown, onFailed } = answersLater()
  const { result, act } = await shown()
  await act(() => result.current.rate(3))
  await act(() => result.current.rate(4))
  await act(() => rates[1]?.(RATED))
  await act(() => rates[0]?.(OFFLINE))
  expect(result.current.mine).toBe(4)
  expect(onFailed).not.toHaveBeenCalled()
})

it('tells the page of a saved rating though a later one fails', async () => {
  const { rates, shown, onRated } = answersLater()
  const { result, act } = await shown()
  await act(() => result.current.rate(4))
  await act(() => result.current.rate(5))
  await act(() => rates[0]?.(RATED))
  await act(() => rates[1]?.(OFFLINE))
  expect(onRated).toHaveBeenCalledExactlyOnceWith(RATED.value)
  expect(result.current.mine).toBe(4)
})

it('shows the saved rating once it can be read, though a new one could not be sent', async () => {
  const answers = [OFFLINE, { ok: true, value: 5 } as const]
  const library: Pick<PublicLibrary, 'myRating' | 'rate'> = {
    myRating: () => Promise.resolve(answers.shift() ?? OFFLINE),
    rate: () => Promise.resolve(OFFLINE),
  }
  const { result, act } = await renderHook(() =>
    useMyRating(library, {
      itemId: 'a',
      signedIn: true,
      onRated: () => undefined,
      onFailed: () => undefined,
    }),
  )
  await act(() => result.current.rate(3))
  await expect.poll(() => result.current.mine).toBeNull()
  await act(() => void window.dispatchEvent(new Event('online')))
  await expect.poll(() => result.current.mine).toBe(5)
})
