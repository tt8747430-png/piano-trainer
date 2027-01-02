import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createSupabaseAuth } from './supabase-auth'
import { savedAccount } from './saved-account'

beforeEach(() => void vi.useFakeTimers({ now: 1_000_000_000 }))
afterEach(() => void vi.useRealTimers())

const session = (lastsSeconds: number, user: unknown) =>
  JSON.stringify({
    access_token: 'token',
    refresh_token: 'token',
    expires_at: 1_000_000 + lastsSeconds,
    user,
  })

const clara = {
  id: 'clara',
  email: 'clara@example.test',
  app_metadata: { role: 'editor' },
  user_metadata: { name: 'Clara', role: 'admin' },
}

it.each([
  ['nobody, where no session is saved', null, null],
  [
    'the account of a session that lasts, its role from the server’s side alone',
    session(3600, clara),
    { id: 'clara', email: 'clara@example.test', name: 'Clara', role: 'editor' },
  ],
  ['asks when the session is about to end', session(60, clara), 'ask'],
  ['asks when the session has ended', session(-60, clara), 'ask'],
  ['asks when what is saved cannot be read', '{', 'ask'],
  ['asks when the session names no user', session(3600, null), 'ask'],
])('%s', (_, saved, account) => {
  expect(savedAccount(() => saved)).toEqual(account)
})

it('asks where the browser refuses its storage', () => {
  expect(
    savedAccount(() => {
      throw new DOMException('refused', 'SecurityError')
    }),
  ).toBe('ask')
})

it('knows who is signed in without loading the account code', async () => {
  const backend = vi.fn(() => new Promise<never>(() => undefined))
  const auth = createSupabaseAuth(backend, { callback: 'http://app.test/', saved: () => null })
  expect(await auth.current()).toBeNull()
  expect(backend).not.toHaveBeenCalled()
})
