import { createClient } from '@supabase/supabase-js'
import { expect, it } from 'vitest'
import type { Database } from '../supabase/database.types'
import { createSupabaseContentEditing } from './supabase'

const MOST_ROWS = 1000

function editingOf(answer: (method: string, address: URL) => Response) {
  const client = createClient<Database>('http://content.test', 'key', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) =>
        Promise.resolve(
          answer(init?.method ?? 'GET', new URL(input instanceof Request ? input.url : input)),
        ),
    },
  })
  return createSupabaseContentEditing(() => Promise.resolve(client), { online: () => true })
}

it('leaves nothing of new content whose draft could not be kept, so its name stays free', async () => {
  const items = new Set<string>()
  const editing = editingOf((method, { pathname, search }) => {
    if (pathname.endsWith('/content_drafts'))
      return Response.json({ message: 'down' }, { status: 500 })
    if (method === 'POST') items.add('waltz')
    if (method === 'DELETE' && search === '?kind=eq.lesson&id=eq.waltz') items.delete('waltz')
    return new Response(null, { status: 204 })
  })
  const made = await editing.create('lesson', 'waltz', { body: {}, meta: {} })
  expect(made).toEqual({ ok: false, reason: 'failed' })
  expect([...items]).toEqual([])
})

it('lists every draft, past the most rows the server gives at once', async () => {
  const drafts = Array.from({ length: 1200 }, (_, at) => ({
    kind: 'lesson',
    id: `lesson-${at}`,
    meta: {},
    updated_at: '2027-01-01T00:00:00Z',
    content_items: { status: 'draft' },
  }))
  const editing = editingOf((_, { searchParams }) => {
    const from = Number(searchParams.get('offset') ?? 0)
    const most = Math.min(Number(searchParams.get('limit') ?? MOST_ROWS), MOST_ROWS)
    return Response.json(drafts.slice(from, from + most))
  })
  const listed = await editing.drafts()
  expect(listed.ok && listed.value.length).toBe(1200)
})
