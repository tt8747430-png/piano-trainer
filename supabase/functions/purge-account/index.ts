import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2'
import { answer, notPosted } from '../_shared/answer.ts'
import { sentSecretKey } from '../_shared/secret-keys.ts'
import { serviceClient } from '../_shared/service.ts'

const BUCKETS = ['takes', 'avatars'] as const

const PAGE = 1000

async function emptyPrefix(service: SupabaseClient, bucket: string, userId: string): Promise<void> {
  for (;;) {
    const { data, error } = await service.storage.from(bucket).list(userId, { limit: PAGE })
    if (error) throw new Error(`${bucket}: ${error.message}`)
    const paths = (data ?? []).map((file) => `${userId}/${file.name}`)
    if (!paths.length) return
    const { data: removed, error: removeError } = await service.storage.from(bucket).remove(paths)
    if (removeError) throw new Error(`${bucket}: ${removeError.message}`)
    if (!removed?.length) throw new Error(`${bucket}: ${paths.length} entries cannot be removed`)
  }
}

async function purge(service: SupabaseClient, userId: string): Promise<void> {
  for (const bucket of BUCKETS) await emptyPrefix(service, bucket, userId)

  const { error: userError } = await service.auth.admin.deleteUser(userId)
  if (userError) throw new Error(`auth: ${userError.message}`)
}

Deno.serve(async (request: Request) => {
  const refused = notPosted(request)
  if (refused) return refused

  if (!sentSecretKey(request)) return answer({ error: 'forbidden' }, 403)

  const service = serviceClient()

  const { data, error } = await service
    .from('account_deletions')
    .select('user_id')
    .lte('purge_after', new Date().toISOString())
  if (error) return answer({ error: error.message }, 500)

  const purged: string[] = []
  const failed: { userId: string; reason: string }[] = []

  for (const row of data ?? []) {
    const userId: unknown = row.user_id
    if (typeof userId !== 'string') continue
    try {
      await purge(service, userId)
      purged.push(userId)
    } catch (cause) {
      failed.push({ userId, reason: cause instanceof Error ? cause.message : String(cause) })
    }
  }

  return answer({ purged: purged.length, failed })
})
