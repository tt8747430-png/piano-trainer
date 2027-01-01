import { createClient } from '@supabase/supabase-js'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { Database } from '../supabase/database.types'
import { createSupabaseAuth } from './supabase-auth'

beforeEach(() => void vi.useFakeTimers())
afterEach(() => void vi.useRealTimers())

const expired = JSON.stringify({
  access_token: 'token',
  refresh_token: 'token',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: 1,
  user: { id: 'clara', app_metadata: {}, user_metadata: {}, aud: '', created_at: '' },
})

function authOf(saved: string | null) {
  const client = createClient<Database>('http://auth.test', 'key', {
    auth: {
      autoRefreshToken: false,
      storage: {
        getItem: (key) => (key.endsWith('-auth-token') ? saved : null),
        setItem: () => undefined,
        removeItem: () => undefined,
      },
    },
    global: { fetch: () => Promise.reject(new TypeError('Failed to fetch')) },
  })
  return createSupabaseAuth(() => Promise.resolve(client), { callback: 'http://app.test/' })
}

it('does not take an account it cannot refresh offline for a sign-out', async () => {
  const auth = authOf(expired)
  const told = vi.fn()
  const stop = auth.onChange(told)
  const asked = auth.current().then(
    () => 'answered',
    () => 'unreadable',
  )
  await vi.advanceTimersByTimeAsync(120_000)
  expect(await asked).toBe('unreadable')
  expect(told).not.toHaveBeenCalled()
  stop()
})

it('says nobody is signed in where no session is saved', async () => {
  const asked = authOf(null).current()
  await vi.advanceTimersByTimeAsync(1000)
  expect(await asked).toBeNull()
})
