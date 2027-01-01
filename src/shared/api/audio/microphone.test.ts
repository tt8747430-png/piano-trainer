import { describe, expect, it, vi } from 'vitest'
import { microphoneProblem, openBrowserMicrophone } from './microphone'

const refused = (name: string) => new DOMException('refused', name)

describe('microphoneProblem', () => {
  it('reads a refused permission as denied', () => {
    expect(microphoneProblem(refused('NotAllowedError'))).toBe('denied')
    expect(microphoneProblem(refused('SecurityError'))).toBe('denied')
  })

  it('reads no microphone found as missing, not denied', () => {
    expect(microphoneProblem(refused('NotFoundError'))).toBe('missing')
    expect(microphoneProblem(refused('OverconstrainedError'))).toBe('missing')
  })

  it('reads a microphone that would not start as failed, not denied', () => {
    expect(microphoneProblem(refused('NotReadableError'))).toBe('failed')
    expect(microphoneProblem(new TypeError('mediaDevices is undefined'))).toBe('failed')
  })
})

it('closes the sound it opened when the microphone cannot be listened to', async () => {
  const close = vi.fn(() => Promise.resolve())
  const stop = vi.fn()
  vi.stubGlobal('AudioContext', function pretendContext() {
    return {
      createMediaStreamSource: () => {
        throw refused('NotSupportedError')
      },
      close,
    }
  })
  vi.stubGlobal('navigator', {
    mediaDevices: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop }] }) },
  })
  expect(await openBrowserMicrophone()).toEqual({ ok: false, problem: 'failed' })
  expect(close).toHaveBeenCalledOnce()
  expect(stop).toHaveBeenCalledOnce()
  vi.unstubAllGlobals()
})
