import { answer, notPosted } from '../_shared/answer.ts'
import { callerOf, serviceClient } from '../_shared/service.ts'

const GRACE_DAYS = 30

Deno.serve(async (request: Request) => {
  const refused = notPosted(request)
  if (refused) return refused

  const service = serviceClient()
  const caller = await callerOf(request, service)
  if (caller instanceof Response) return caller

  const now = Date.now()
  const purgeAfter = new Date(now + GRACE_DAYS * 24 * 60 * 60 * 1000).toISOString()
  const requestedAt = new Date(now).toISOString()

  const { error: upsertError } = await service
    .from('account_deletions')
    .upsert(
      { user_id: caller.user.id, requested_at: requestedAt, purge_after: purgeAfter },
      { onConflict: 'user_id' },
    )
  if (upsertError) return answer({ error: upsertError.message }, 500)

  const { error: signOutError } = await service.auth.admin.signOut(caller.token, 'global')
  if (signOutError) console.error(`the other devices stay signed in: ${signOutError.message}`)

  return answer({ purgeAfter })
})
