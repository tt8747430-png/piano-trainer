import { createClient } from '@supabase/supabase-js'
import { expect, it } from 'vitest'
import type { Database } from '../supabase/database.types'
import { createSupabaseAdmin } from './supabase'

const MOST_ROWS = 1000

function adminOf(answer: (table: string) => readonly unknown[] | Response) {
  const client = createClient<Database>('http://admin.test', 'key', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input) => {
        const { pathname, searchParams } = new URL(input instanceof Request ? input.url : input)
        const found = answer(pathname.slice(pathname.lastIndexOf('/') + 1))
        if (found instanceof Response) return Promise.resolve(found)
        const from = Number(searchParams.get('offset') ?? 0)
        const most = Math.min(Number(searchParams.get('limit') ?? MOST_ROWS), MOST_ROWS)
        return Promise.resolve(Response.json(found.slice(from, from + most)))
      },
    },
  })
  return createSupabaseAdmin(() => Promise.resolve(client), { online: () => true })
}

it('reads every report, past the most rows the server gives at once', async () => {
  const song = { title: 'River', author_id: 'ann', author_name: 'Ann', hidden: false }
  const reports = Array.from({ length: 1200 }, (_, at) => ({
    item_id: 'river',
    reporter_id: `learner-${at}`,
    reason: 'spam',
    note: '',
    reported_at: '2027-01-01T00:00:00Z',
    public_items: song,
  }))
  const read = await adminOf(() => reports).reports()
  expect(read.ok && read.value.length).toBe(1200)
})

it('reads every member of a group, past the most rows the server gives at once', async () => {
  const members = Array.from({ length: 1200 }, (_, at) => ({
    group_id: 'choir',
    user_id: `learner-${at}`,
  }))
  const groups = [
    { id: 'band', name: 'Band', group_members: [] },
    { id: 'choir', name: 'Choir', group_members: members.slice(0, MOST_ROWS) },
  ]
  const read = await adminOf((table) => (table === 'groups' ? groups : members)).groups()
  expect(read.ok && read.value.map(({ id, members: in_ }) => [id, in_.length])).toEqual([
    ['band', 0],
    ['choir', 1200],
  ])
})

it('says the activity did not load when its songs could not be named', async () => {
  const hidden = {
    at: '2027-01-01T00:00:00Z',
    admin_id: 'ann',
    action: 'hide',
    target: '2f1c7f6e-0b51-4c0c-9a51-0f5b8f3f8f10',
    detail: {},
  }
  const read = await adminOf((table) =>
    table === 'admin_log' ? [hidden] : Response.json({ message: 'down' }, { status: 500 }),
  ).activity()
  expect(read).toEqual({ ok: false, reason: 'failed' })
})
