import type { ReactNode } from 'react'
import type { AuthGateway } from '@/shared/api/auth'
import { createSyncRunner } from '@/shared/lib/sync'
import { AccountProvider } from '../account'

const refused = () => Promise.resolve({ ok: false, reason: 'offline' } as const)

const signedOut: AuthGateway = {
  current: () => Promise.resolve(null),
  signUp: refused,
  signIn: refused,
  signInWith: refused,
  completeRedirect: refused,
  requestPasswordReset: refused,
  updatePassword: refused,
  updateEmail: refused,
  updateName: refused,
  requestDeletion: refused,
  pendingDeletion: refused,
  cancelDeletion: refused,
  signOut: () => Promise.resolve(),
  onChange: () => () => undefined,
}

const unsynced = createSyncRunner({
  cloud: { fetch: refused, push: refused },
  saves: [],
  storage: localStorage,
  announce: () => undefined,
})

export const SignedOut = ({ children }: { children: ReactNode }) => (
  <AccountProvider auth={signedOut} sync={unsynced}>
    {children}
  </AccountProvider>
)
