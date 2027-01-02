import { netResult, type NetOptions } from '../network'
import { requestsTo, answered, accepted, invoked, type Backend } from '../supabase'
import { accountOf } from './account-of'
import type { Account, AuthGateway } from './types'
import type { AppPath } from '@/shared/lib'

const AUTH_CALLBACK: AppPath = '/auth/callback'

function answer<R extends { data: unknown; error: Error | null }>(
  response: R,
): Extract<R, { error: null }>['data'] {
  if (response.error) throw response.error
  return response.data
}

export function createSupabaseAuth(
  backend: Backend,
  {
    callback = `${window.location.origin}${AUTH_CALLBACK}`,
    saved = () => 'ask',
    ...options
  }: NetOptions & { callback?: string; saved?: () => Account | null | 'ask' } = {},
): AuthGateway {
  const { ask, askSignedIn } = requestsTo(backend, options)
  return {
    current: async () => {
      const known = saved()
      if (known !== 'ask') return known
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
        answer(
          await client.auth.updateUser({ email }, { emailRedirectTo: `${callback}?next=email` }),
        )
      }),
    updateName: (name) =>
      ask(async (client) =>
        accountOf(answer(await client.auth.updateUser({ data: { name } })).user),
      ),
    requestDeletion: () =>
      ask(async (client) => {
        const { purgeAfter } = await invoked<{ purgeAfter: string }>(
          client,
          'request-account-deletion',
        )
        await client.auth.signOut({ scope: 'local' })
        return { purgeAfter }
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
      netResult(
        async () => {
          const client = await backend()
          await client.auth.signOut({ scope: 'local' })
        },
        { online: () => true },
      ),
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
