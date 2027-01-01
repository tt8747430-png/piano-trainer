import type { SupabaseClient, User } from 'jsr:@supabase/supabase-js@2'
import { answer, notPosted } from '../_shared/answer.ts'
import { callerOf, failedLookup, serviceClient } from '../_shared/service.ts'

const ROLES = ['admin', 'editor', 'learner'] as const
type Role = (typeof ROLES)[number]
const PAGE = 1000

interface Account {
  id: string
  email: string
  name: string
  role: Role
  joinedAt: string
  lastSignInAt: string | null
}

const roleOf = (meta: Record<string, unknown> | undefined): Role => {
  const role = meta?.role
  return role === 'admin' || role === 'editor' ? role : 'learner'
}

const isFields = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

async function everyUser(service: SupabaseClient): Promise<User[]> {
  const users: User[] = []
  for (let page = 1; ; page++) {
    const { data, error } = await service.auth.admin.listUsers({ page, perPage: PAGE })
    if (error) throw new Error(error.message)
    users.push(...data.users)
    if (data.users.length < PAGE) return users
  }
}

Deno.serve(async (request: Request) => {
  const refused = notPosted(request)
  if (refused) return refused

  const service = serviceClient()
  const caller = await callerOf(request, service)
  if (caller instanceof Response) return caller
  if (roleOf(caller.user.app_metadata) !== 'admin') return answer({ error: 'forbidden' }, 403)

  const body: unknown = await request.json().catch(() => null)
  if (!isFields(body)) return answer({ error: 'bad_request' }, 400)

  if (body.action === 'list-accounts') {
    const query = typeof body.query === 'string' ? body.query.trim().toLowerCase() : ''
    const users = await everyUser(service).catch((cause: unknown) => String(cause))
    if (typeof users === 'string') return answer({ error: users }, 500)
    const accounts: Account[] = users
      .map((user) => ({
        id: user.id,
        email: user.email ?? '',
        name: typeof user.user_metadata?.name === 'string' ? user.user_metadata.name : '',
        role: roleOf(user.app_metadata),
        joinedAt: user.created_at,
        lastSignInAt: user.last_sign_in_at ?? null,
      }))
      .filter((account) =>
        query ? `${account.email} ${account.name}`.toLowerCase().includes(query) : true,
      )
    return answer({ accounts })
  }

  if (body.action === 'set-role') {
    const userId = typeof body.userId === 'string' ? body.userId : ''
    const role = ROLES.find((each) => each === body.role)
    if (!userId || !role) return answer({ error: 'bad_request' }, 400)
    if (userId === caller.user.id && role !== 'admin')
      return answer({ error: 'An admin cannot take away their own role' }, 400)
    const { data: found, error: findError } = await service.auth.admin.getUserById(userId)
    if (findError || !found.user)
      return failedLookup(findError, answer({ error: 'not_found' }, 404))
    const { error } = await service.auth.admin.updateUserById(userId, {
      app_metadata: { ...found.user.app_metadata, role: role === 'learner' ? null : role },
    })
    if (error) return answer({ error: error.message }, 500)
    const { error: logError } = await service
      .from('admin_log')
      .insert({ admin_id: caller.user.id, action: 'set-role', target: userId, detail: { role } })
    if (logError) console.error(`set-role is not in the admin log: ${logError.message}`)
    return answer({ ok: true })
  }

  return answer({ error: 'unknown_action' }, 400)
})
