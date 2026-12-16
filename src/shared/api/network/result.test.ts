import { describe, expect, it } from 'vitest'
import { netResult, serverError, statusError } from './result'

const online = () => true

describe('netResult', () => {
  it('keeps the server code of a refusal and not its message', async () => {
    const failed = await netResult(
      () =>
        Promise.reject(serverError({ message: 'publishing limit reached', code: 'P0429' }, 400)),
      { online },
    )
    expect(failed).toEqual({ ok: false, reason: 'refused', code: 'P0429' })
  })

  it('reads a refusal raised on the device as refused with no code', async () => {
    const failed = await netResult(() => Promise.reject(statusError('Not signed in', 401)), {
      online,
    })
    expect(failed).toEqual({ ok: false, reason: 'refused' })
  })

  it('reads a server fault as failed', async () => {
    const failed = await netResult(
      () => Promise.reject(serverError({ message: 'boom', code: 'XX000' }, 500)),
      { online },
    )
    expect(failed).toEqual({ ok: false, reason: 'failed', code: 'XX000' })
  })

  it('reads any failure while offline as offline', async () => {
    const failed = await netResult(() => Promise.reject(new Error('fetch failed')), {
      online: () => false,
    })
    expect(failed).toEqual({ ok: false, reason: 'offline' })
  })
})

describe('serverError', () => {
  it('keeps what the server said as its cause', () => {
    const said = { message: 'editors only', code: '42501' }
    const error = serverError(said, 403)
    expect(error.cause).toBe(said)
    expect(error.status).toBe(403)
    expect(error.code).toBe('42501')
  })
})
