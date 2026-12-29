import type { ReactNode } from 'react'
import type { AuthGateway } from '@/shared/api/auth'
import type { ProfilePort } from '@/shared/api/profile'
import { AccountProvider } from '../account'
import { ProfileProvider } from '../profile'
import { clara, signedOut, unsynced } from './ports'

const learner: AuthGateway = {
  ...signedOut,
  current: () =>
    Promise.resolve({ id: 'learner', email: 'old@example.com', name: 'Clara', role: 'learner' }),
}

export const SignedIn = ({
  profile = clara,
  children,
}: {
  profile?: ProfilePort
  children: ReactNode
}) => (
  <AccountProvider auth={learner} sync={unsynced}>
    <ProfileProvider port={profile}>{children}</ProfileProvider>
  </AccountProvider>
)
