import type { User } from '@supabase/supabase-js'
import { statusError, type NetOptions } from '../network'
import { requestsTo, answered, accepted, type Backend } from '../supabase'
import type { Account, AccountRole, AuthGateway } from './types'
import type { AppPath } from '@/shared/lib'

const AUTH_CALLBACK: AppPath = '/auth/callback'

const roleOf = (user: User): AccountRole => {
  const role: unknown = user.app_metadata.role
  return role === 'admin' || role === 'editor' ? role : 'learner'
}

const accountOf = (user: User): Account => ({
  id: user.id,
  email: user.email ?? '',
  name: typeof user.user_metadata.name === 'string' ? user.user_metadata.name : '',
  role: roleOf(user),
})

function answer<R extends { data: unknown; error: Error | null }>(
  response: R,
): Extract<R, { error: null }>['data'] {
  if (response.error) throw response.error
  return response.data
}

function functionError(error: unknown): Error {
  const context = error instanceof Object && 'context' in error ? error.context : undefined
  return context instanceof Response
    ? statusError(`The account deletion function answered ${context.status}`, context.status)
    : new Error('The account deletion function answered with no data', { cause: error })
}

export function createSupabaseAuth(
  backend: Backend,
  {
    callback = `${window.location.origin}${AUTH_CALLBACK}`,
    ...options
  }: NetOptions & { callback?: string } = {},
): AuthGateway {
  const { ask, askSignedIn } = requestsTo(backend, options)
  return {
    current: async () => {
      const client = await backend()
      const { data, error } = await client.auth.getSession()
      if (error?.name === 'AuthRetryableFetchError') throw error
      return data.session ? accountOf(data.session.user) : null
    },
    signUp: ({ email, name, password }) =>
      ask(async (client) => {
        const { user, session } = answer(
          await client.auth.signUp({
            email,
            password,
            options: { data: { name }, emailRedirectTo: callback },
          }),
        )
        if (!user) throw new Error('The server made no account')
        return { account: accountOf(user), confirm: session === null }
      }),
    resendConfirmation: (email) =>
      ask(async (client) => {
        answer(
          await client.auth.resend({
            type: 'signup',
            email,
            options: { emailRedirectTo: callback },
          }),
        )
      }),
    signIn: (email, password) =>
      ask(async (client) =>
        accountOf(answer(await client.auth.signInWithPassword({ email, password })).user),
      ),
    signInWith: (provider) =>
      ask(async (client) => {
        answer(await client.auth.signInWithOAuth({ provider, options: { redirectTo: callback } }))
      }),
    completeRedirect: (code) =>
      ask(async (client) => accountOf(answer(await client.auth.exchangeCodeForSession(code)).user)),
    requestPasswordReset: (email) =>
      ask(async (client) => {
        answer(
          await client.auth.resetPasswordForEmail(email, { redirectTo: `${callback}?next=reset` }),
        )
      }),
    updatePassword: (password) =>
      ask(async (client) => {
        answer(await client.auth.updateUser({ password }))
      }),
    updateEmail: (email) =>
      ask(async (client) => {
        answer(await client.auth.updateUser({ email }))
      }),
    updateName: (name) =>
      ask(async (client) =>
        accountOf(answer(await client.auth.updateUser({ data: { name } })).user),
      ),
    requestDeletion: () =>
      ask(async (client) => {
        const { data, error } = await client.functions.invoke<{ purgeAfter: string }>(
          'request-account-deletion',
          { method: 'POST' },
        )
        if (error || !data) throw functionError(error)
        await client.auth.signOut({ scope: 'local' })
        return { purgeAfter: data.purgeAfter }
      }),
    pendingDeletion: () =>
      ask(async (client) => {
        const data = answered(
          await client.from('account_deletions').select('purge_after').maybeSingle(),
        )
        return data?.purge_after ?? null
      }),
    cancelDeletion: () =>
      askSignedIn(async (client, me) => {
        accepted(await client.from('account_deletions').delete().eq('user_id', me))
      }),
    signOut: () =>
      ask(async (client) => {
        await client.auth.signOut({ scope: 'local' })
      }),
    onChange: (listener) => {
      let stop: (() => void) | null = null
      let stopped = false
      void backend().then(
        (client) => {
          if (stopped) return
          const { data } = client.auth.onAuthStateChange((event, session) => {
            if (session) listener(accountOf(session.user))
            else if (event !== 'INITIAL_SESSION') listener(null)
          })
          stop = () => data.subscription.unsubscribe()
        },
        () => undefined,
      )
      return () => {
        stopped = true
        stop?.()
      }
    },
  }
}
