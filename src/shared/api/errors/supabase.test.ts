import { afterEach, expect, it, vi } from 'vitest'
import { lazyBackend } from '../supabase'
import { createSupabaseErrorReporter } from './supabase'

afterEach(() => vi.unstubAllGlobals())

async function sentBy(anonymous: boolean): Promise<unknown> {
  const sent: unknown[] = []
  vi.stubGlobal('navigator', { onLine: true, userAgent: 'Test' })
  vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
    sent.push(await new Request(input, init).json())
    return new Response(null, { status: 201 })
  })
  const reporter = createSupabaseErrorReporter(lazyBackend('http://localhost:1', 'key'))
  await reporter.report({ message: 'It stopped', stack: '', path: '/', anonymous })
  return sent[0]
}

it('names no account on an anonymous report', async () => {
  expect(await sentBy(true)).toMatchObject({ message: 'It stopped', user_id: null })
})

it('leaves the account to the database on any other', async () => {
  const sent = await sentBy(false)
  expect(sent).toMatchObject({ message: 'It stopped' })
  expect(sent).not.toHaveProperty('user_id')
})
