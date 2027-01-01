import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { Account } from '@/shared/api/auth'
import { ASK_AGAIN_MS, followAccount } from './follow-account'

const CLARA: Account = { id: 'clara', email: 'clara@example.com', name: 'Clara', role: 'learner' }

beforeEach(() => void vi.useFakeTimers())
afterEach(() => void vi.useRealTimers())

it('goes on as a visitor when the account cannot be read, and asks again until it can', async () => {
  const entered: [Account | null, string][] = []
  const answers = [() => Promise.reject(new Error('not loaded')), () => Promise.resolve(CLARA)]
  const followed = vi.fn(() => () => undefined)
  const stop = followAccount(
    { current: () => answers.shift()?.() ?? Promise.resolve(null), onChange: followed },
    (account, known) => entered.push([account, known]),
  )
  await vi.advanceTimersByTimeAsync(0)
  expect(entered).toEqual([[null, 'unreadable']])
  await vi.advanceTimersByTimeAsync(ASK_AGAIN_MS)
  expect(entered).toEqual([
    [null, 'unreadable'],
    [CLARA, 'read'],
  ])
  expect(followed).toHaveBeenCalledTimes(2)
  stop()
})
