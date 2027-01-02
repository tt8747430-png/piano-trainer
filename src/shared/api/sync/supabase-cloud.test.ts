import { createClient } from '@supabase/supabase-js'
import { expect, it } from 'vitest'
import type { Database } from '../supabase/database.types'
import { createSupabaseCloud } from './supabase-cloud'

const DOCUMENT = { id: 'state', data: { songs: {} }, updatedAt: '2027-01-02T10:00:00.000Z' }

function cloudOf() {
  const sent: unknown[] = []
  const client = createClient<Database>('http://cloud.test', 'key', {
    auth: { autoRefreshToken: false, persistSession: false },
    global: {
      fetch: (_input, init) => {
        sent.push(JSON.parse(String(init?.body)))
        return Promise.resolve(Response.json([]))
      },
    },
  })
  const cloud = createSupabaseCloud(() => Promise.resolve(client), { online: () => true })
  return { cloud, sent }
}

it.each([
  ['it found nothing', null, { base: null, base_deleted: false }],
  [
    'it read a deleted copy',
    { ...DOCUMENT, deleted: true },
    { base: DOCUMENT.updatedAt, base_deleted: true },
  ],
])('tells the account what the device started from when %s', async (_, base, told) => {
  const { cloud, sent } = cloudOf()

  await cloud.push('pieces', { ...DOCUMENT, deleted: false }, base)

  expect(sent).toMatchObject([{ p_table: 'pieces', p_rows: [told] }])
})

it.each([
  ['half an emoji left by a name cut to length', `River ${'🌊'.slice(0, 1)}`, 'River '],
  ['a null character', 'River\u0000', 'River'],
  ['a whole emoji, which stays', 'River 🌊', 'River 🌊'],
])('sends no text the database refuses: %s', async (_, title, kept) => {
  const { cloud, sent } = cloudOf()

  await cloud.push('pieces', { ...DOCUMENT, data: { title }, deleted: false }, null)

  expect(sent).toMatchObject([{ p_rows: [{ data: { title: kept } }] }])
})
