import { expect, it, vi } from 'vitest'
import { lazyBackend } from './backend'
import { createSupabaseClient } from './client'

vi.mock('./client', () => ({ createSupabaseClient: vi.fn(() => 'client') }))

it('asks for the account code again after it failed to load, and keeps it once it has', async () => {
  const made = vi.mocked(createSupabaseClient)
  made.mockImplementationOnce(() => {
    throw new Error('not loaded')
  })
  const backend = lazyBackend('http://localhost:1', 'key')
  await expect(backend()).rejects.toThrow('not loaded')
  const client = await backend()
  expect(await backend()).toBe(client)
  expect(made).toHaveBeenCalledTimes(2)
})
