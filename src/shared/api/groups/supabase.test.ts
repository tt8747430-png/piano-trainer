import { createClient } from '@supabase/supabase-js'
import { expect, test } from 'vitest'
import type { Database } from '../supabase/database.types'
import { createSupabaseGroups } from './supabase'

const SESSION = JSON.stringify({
  access_token: 'token',
  refresh_token: 'token',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  user: { id: 'me', app_metadata: {}, user_metadata: {}, aud: '', created_at: '' },
})

const playlistIn = (group: string) => ({
  id: `in-${group}`,
  group_id: group,
  owner: 'clara',
  playlist_key: 'evening',
  name: 'Evening',
  picture: 'music',
  paint: 'sky',
  can_edit: false,
  songs: [],
  updated_at: '2026-12-01T00:00:00Z',
})

const ROWS: Readonly<Record<string, readonly unknown[]>> = {
  '/rest/v1/shared_playlists': [playlistIn('choir'), playlistIn('band')],
  '/rest/v1/learner_group_members': [
    { group_id: 'choir', user_id: 'clara', name: 'Clara S.' },
    { group_id: 'band', user_id: 'clara', name: 'Clara Wieck' },
  ],
}

test('a shared playlist names its owner as the group it is in knows them', async () => {
  const client = createClient<Database>('http://groups.test', 'key', {
    auth: {
      autoRefreshToken: false,
      storage: {
        getItem: (key) => (key.endsWith('-auth-token') ? SESSION : null),
        setItem: () => undefined,
        removeItem: () => undefined,
      },
    },
    global: {
      fetch: (input) =>
        Promise.resolve(
          Response.json(ROWS[new URL(input instanceof Request ? input.url : input).pathname] ?? []),
        ),
    },
  })
  const shared = await createSupabaseGroups(() => Promise.resolve(client), {
    online: () => true,
  }).shared()
  expect(shared.ok && shared.value.map((each) => [each.groupId, each.ownerName])).toEqual([
    ['choir', 'Clara S.'],
    ['band', 'Clara Wieck'],
  ])
})
