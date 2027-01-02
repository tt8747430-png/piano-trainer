import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { keptSoon } from './kept-soon'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

it('keeps only the last of a run of changes, once the hand is still', () => {
  const keep = vi.fn()
  const soon = keptSoon(keep)
  for (const step of [1, 2, 3]) {
    soon.later(step)
    vi.advanceTimersByTime(100)
  }
  expect(keep).not.toHaveBeenCalled()
  vi.advanceTimersByTime(100)
  expect(keep.mock.calls).toEqual([[3]])
})

it('keeps what waits at once when asked, and never twice', () => {
  const keep = vi.fn()
  const soon = keptSoon(keep)
  soon.later('a note')
  expect(soon.waits()).toBe(true)
  soon.now()
  soon.now()
  vi.runAllTimers()
  expect(keep.mock.calls).toEqual([['a note']])
  expect(soon.waits()).toBe(false)
})

it('keeps nothing while something is held, and the last of it after', () => {
  const keep = vi.fn()
  let held = true
  const soon = keptSoon(keep, () => held)
  soon.later('on its way')
  vi.advanceTimersByTime(2000)
  expect(keep).not.toHaveBeenCalled()
  held = false
  vi.advanceTimersByTime(200)
  expect(keep.mock.calls).toEqual([['on its way']])
})
