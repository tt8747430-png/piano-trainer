import { afterEach, expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { SECTION, textToSheet } from '@piano/music/arrangement'
import { useArrangerFollow } from './use-arranger-follow'

const services = vi.hoisted(() => {
  const sent: number[][] = []
  const clocks: number[] = []
  return {
    sent,
    clocks,
    arranger: {
      connect: () => Promise.resolve({ state: 'connected', device: 'Genos' }),
      disconnect: () => undefined,
      onStatus: () => () => undefined,
      onTransport: () => () => undefined,
      send: (bytes: readonly number[], at = 0) => {
        sent.push([...bytes])
        if (bytes[0] === 0xf8) clocks.push(at)
      },
    },
    audio: { now: () => performance.now() / 1000, audioTimeAt: (time: number) => time / 1000 },
  }
})
vi.mock('@/shared/lib/services', () => ({ useServices: () => services }))
afterEach(() => vi.useRealTimers())

it('lets an ending pressed on the arranger play on when the band has stopped', async () => {
  const sheet = textToSheet('C 4/4; verse: C | G')
  if (!sheet) throw new Error('not a chord sheet')
  vi.useFakeTimers()
  const { result } = await renderHook(() => useArrangerFollow(sheet, true, 120, null))
  const stops = () => services.sent.filter(([byte]) => byte === 0xfc).length
  result.current.start(performance.now() / 1000, 0, [])
  result.current.press(SECTION.ending[1])
  result.current.stop(true)
  result.current.stop(false)
  vi.advanceTimersByTime(10_000)
  expect(stops()).toBe(0)
  vi.advanceTimersByTime(8000)
  expect(stops()).toBe(1)
})

it.each([
  ['C 4/4; verse: C | G', 24],
  ['C 6/8; verse: C | G', 36],
])('sends the clocks of one beat of %s in its time', async (text, clocks) => {
  const sheet = textToSheet(text)
  if (!sheet) throw new Error('not a chord sheet')
  vi.useFakeTimers()
  const { result } = await renderHook(() => useArrangerFollow(sheet, true, 60, null))
  services.sent.length = 0
  const count = () => services.sent.filter(([byte]) => byte === 0xf8).length
  result.current.start(performance.now() / 1000, 0, [])
  vi.advanceTimersByTime(1000)
  const first = count()
  vi.advanceTimersByTime(1000)
  expect(Math.abs(count() - first - clocks)).toBeLessThanOrEqual(1)
})

it('takes a new tempo where the chords take it, and stays with them', async () => {
  const sheet = textToSheet('C 4/4; verse: C | G')
  if (!sheet) throw new Error('not a chord sheet')
  vi.useFakeTimers()
  const { result, rerender } = await renderHook(
    (tempo = 60) => useArrangerFollow(sheet, true, tempo, null),
    { initialProps: 60 },
  )
  services.clocks.length = 0
  const from = performance.now()
  result.current.start(from / 1000, 0, [])
  vi.advanceTimersByTime(300)
  await rerender(120)
  vi.advanceTimersByTime(600)
  result.current.pace((from + 1000) / 1000, 120)
  vi.advanceTimersByTime(1000)
  expect((services.clocks[24] ?? 0) - from).toBeCloseTo(1000)
  expect((services.clocks[48] ?? 0) - from).toBeCloseTo(1500)
})

it('never starts the arranger when Stop comes in the count-in', async () => {
  const sheet = textToSheet('C 4/4; verse: C | G')
  if (!sheet) throw new Error('not a chord sheet')
  vi.useFakeTimers()
  const { result } = await renderHook(() => useArrangerFollow(sheet, true, 120, null))
  services.sent.length = 0
  const starts = () => services.sent.filter(([byte]) => byte === 0xfa).length
  result.current.start(performance.now() / 1000 + 2, 0, [])
  vi.advanceTimersByTime(1000)
  result.current.stop()
  vi.advanceTimersByTime(3000)
  expect(starts()).toBe(0)
  result.current.start(performance.now() / 1000 + 2, 0, [])
  vi.advanceTimersByTime(3000)
  expect(starts()).toBe(1)
})
