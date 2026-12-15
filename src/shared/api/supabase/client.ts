import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

export type PianoClient = SupabaseClient<Database>

export function createSupabaseClient(url: string, publishableKey: string): PianoClient {
  return createClient<Database>(url, publishableKey, {
    auth: {
      flowType: 'pkce',
      detectSessionInUrl: false,
      persistSession: true,
      autoRefreshToken: true,
    },
  })
}
