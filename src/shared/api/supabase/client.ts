import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from './database.types'
import { sessionKey } from './session-key'

export type PianoClient = SupabaseClient<Database>

export function createSupabaseClient(url: string, publishableKey: string): PianoClient {
  return createClient<Database>(url, publishableKey, {
    auth: {
      storageKey: sessionKey(url),
      flowType: 'pkce',
      detectSessionInUrl: false,
      persistSession: true,
      autoRefreshToken: true,
    },
  })
}
