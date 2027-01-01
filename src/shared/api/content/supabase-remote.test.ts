import { createClient } from '@supabase/supabase-js'
import { expect, test } from 'vitest'
import type { Database } from '../supabase/database.types'
import { createSupabaseContentRemote } from './supabase-remote'

const MOST_ROWS = 1000

test('lists every published item, past the most rows the server gives at once', async () => {
  const published = Array.from({ length: 1200 }, (_, at) => ({
    kind: 'piece',
    id: `piece-${at}`,
    version: 'v1',
  }))
  const client = createClient<Database>('http://content.test', 'key', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input) => {
        const { searchParams } = new URL(input instanceof Request ? input.url : input)
        const from = Number(searchParams.get('offset') ?? 0)
        const most = Math.min(Number(searchParams.get('limit') ?? MOST_ROWS), MOST_ROWS)
        return Promise.resolve(Response.json(published.slice(from, from + most)))
      },
    },
  })
  const remote = createSupabaseContentRemote(() => Promise.resolve(client), { online: () => true })
  const versions = await remote.versions()
  expect(versions.ok && versions.value.length).toBe(1200)
})
