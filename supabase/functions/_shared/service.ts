import { createClient, type SupabaseClient, type User } from 'jsr:@supabase/supabase-js@2'
import { answer } from './answer.ts'
import { secretKey } from './secret-keys.ts'

export const serviceClient = (): SupabaseClient =>
  createClient(Deno.env.get('SUPABASE_URL') ?? '', secretKey(), { auth: { persistSession: false } })

export interface Caller {
  readonly user: User
  readonly token: string
}

export const failedLookup = (
  error: { readonly message: string; readonly status?: number } | null,
  notFound: Response,
): Response =>
  error && !(error.status && error.status >= 400 && error.status < 500)
    ? answer({ error: error.message }, 503)
    : notFound

export async function callerOf(
  request: Request,
  service: SupabaseClient,
): Promise<Caller | Response> {
  const unauthorized = answer({ error: 'unauthorized' }, 401)
  const token = (request.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '')
  if (!token) return unauthorized
  const { data, error } = await service.auth.getUser(token)
  return error || !data.user ? failedLookup(error, unauthorized) : { user: data.user, token }
}
