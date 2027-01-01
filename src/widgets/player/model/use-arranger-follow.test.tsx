import { afterEach, expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { SECTION, textToSheet } from '@piano/music/arrangement'
import { useArrangerFollow } from './use-arranger-follow'

const services = vi.hoisted(() => {
  const sent: number[][] = []
  return {
    sent,
    arranger: {
      connect: () => Promise.resolve({ state: 'connected', device: 'Genos' }),
      disconnect: () => undefined,
      current: () => null,
      onStatus: () => () => undefined,
      onTransport: () => () => undefined,
      send: (bytes: readonly number[]) => sent.push([...bytes]),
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
  const { result } = await renderHook(() => useArrangerFollow(sheet, true, 120))
  const stops = () => services.sent.filter(([byte]) => byte === 0xfc).length
  result.current.start(performance.now() / 1000, 120, [], () => undefined)
  result.current.press(SECTION.ending[1])
  result.current.stop(true)
  result.current.stop(false)
  vi.advanceTimersByTime(10_000)
  expect(stops()).toBe(0)
  vi.advanceTimersByTime(8000)
  expect(stops()).toBe(1)
})
