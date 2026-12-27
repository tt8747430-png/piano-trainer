import type { ReactNode } from 'react'
import type { AuthGateway } from '@/shared/api/auth'
import type { ProfilePort } from '@/shared/api/profile'
import { AccountProvider } from '../account'
import { ProfileProvider } from '../profile'
import { noProfile, signedOut, unsynced } from './signed-out-ports'

const learner: AuthGateway = {
  ...signedOut,
  current: () =>
    Promise.resolve({ id: 'learner', email: 'old@example.com', name: 'Clara', role: 'learner' }),
}

const clara: ProfilePort = {
  ...noProfile,
  read: () =>
    Promise.resolve({
      ok: true,
      value: {
        name: 'Clara',
        handle: null,
        bio: '',
        avatar: null,
        public: false,
        joined: '2026-01-01',
      },
    }),
}

export const SignedIn = ({ children }: { children: ReactNode }) => (
  <AccountProvider auth={learner} sync={unsynced}>
    <ProfileProvider port={clara}>{children}</ProfileProvider>
  </AccountProvider>
)
