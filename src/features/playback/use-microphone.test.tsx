import { afterEach, expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import type { OpenMicrophone } from '@/shared/api/audio'
import { useMicrophone } from './use-microphone'

const READING = { frames: 32, everyMs: 10, nothing: 0 }

afterEach(() => vi.restoreAllMocks())

const see = (state: DocumentVisibilityState) => {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state)
  document.dispatchEvent(new Event('visibilitychange'))
}

it('stops listening while the app is in the background and listens again when it is back', async () => {
  let open = 0
  const microphone: OpenMicrophone = () => {
    open += 1
    return Promise.resolve({
      ok: true,
      microphone: { sampleRate: 48000, read: () => undefined, close: () => void (open -= 1) },
    })
  }
  const { result, act } = await renderHook(() =>
    useMicrophone(true, READING, (heard) => heard, microphone),
  )
  await act(() => result.current.turn(true))
  await expect.poll(() => open).toBe(1)
  await act(() => see('hidden'))
  await expect.poll(() => open).toBe(0)
  expect(result.current.listening.kind).toBe('on')
  await act(() => see('visible'))
  await expect.poll(() => open).toBe(1)
})

it('says the microphone is gone when it is unplugged while listening', async () => {
  let lose = () => {}
  const microphone: OpenMicrophone = ({ onLost } = {}) => {
    lose = () => onLost?.()
    return Promise.resolve({
      ok: true,
      microphone: { sampleRate: 48000, read: () => undefined, close: () => undefined },
    })
  }
  const { result, act } = await renderHook(() =>
    useMicrophone(true, READING, (heard) => heard, microphone),
  )
  await act(() => result.current.turn(true))
  await act(() => lose())
  expect(result.current.listening).toEqual({ kind: 'refused', problem: 'missing' })
})
