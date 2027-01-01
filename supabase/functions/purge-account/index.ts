import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2'
import { answer, notPosted } from '../_shared/answer.ts'
import { sentSecretKey } from '../_shared/secret-keys.ts'
import { serviceClient } from '../_shared/service.ts'

const BUCKET = 'avatars'

const PAGE = 1000

async function removePictures(service: SupabaseClient, userId: string): Promise<void> {
  const pictures = service.storage.from(BUCKET)
  for (;;) {
    const { data, error } = await pictures.list(userId, { limit: PAGE })
    if (error) throw new Error(`${BUCKET}: ${error.message}`)
    const paths = (data ?? []).map((file) => `${userId}/${file.name}`)
    if (!paths.length) return
    const { data: removed, error: removeError } = await pictures.remove(paths)
    if (removeError) throw new Error(`${BUCKET}: ${removeError.message}`)
    if (!removed?.length) throw new Error(`${BUCKET}: ${paths.length} entries cannot be removed`)
  }
}

async function isStillDue(service: SupabaseClient, userId: string): Promise<boolean> {
  const { data, error } = await service
    .from('account_deletions')
    .select('user_id')
    .eq('user_id', userId)
    .lte('purge_after', new Date().toISOString())
    .maybeSingle()
  if (error) throw new Error(`account_deletions: ${error.message}`)
  return data !== null
}

async function purge(service: SupabaseClient, userId: string): Promise<void> {
  await removePictures(service, userId)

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
      if (!(await isStillDue(service, userId))) continue
      await purge(service, userId)
      purged.push(userId)
    } catch (cause) {
      const reason = cause instanceof Error ? cause.message : String(cause)
      console.error(`account ${userId} was not deleted: ${reason}`)
      failed.push({ userId, reason })
    }
  }

  return answer({ purged: purged.length, failed }, failed.length > 0 ? 500 : 200)
})
