import { createClient, type SupabaseClient, type User } from 'jsr:@supabase/supabase-js@2'
import { secretKey } from './secret-keys.ts'

export const serviceClient = (): SupabaseClient =>
  createClient(Deno.env.get('SUPABASE_URL') ?? '', secretKey(), { auth: { persistSession: false } })

export interface Caller {
  readonly user: User
  readonly token: string
}

export async function callerOf(request: Request, service: SupabaseClient): Promise<Caller | null> {
  const token = (request.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '')
  if (!token) return null
  const { data, error } = await service.auth.getUser(token)
  return error || !data.user ? null : { user: data.user, token }
}
