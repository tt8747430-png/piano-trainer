import { useState, type ReactNode } from 'react'
import type { AuthGateway } from '@/shared/api/auth'
import type { ProfilePort } from '@/shared/api/profile'
import { AccountProvider } from '../account'
import { ProfileProvider } from '../profile'
import { clara, signedOut, unsynced } from './ports'

const learner = (name: string): AuthGateway => ({
  ...signedOut,
  current: () =>
    Promise.resolve({ id: 'learner', email: 'old@example.com', name, role: 'learner' }),
})

export const SignedIn = ({
  name = 'Clara',
  profile = clara,
  children,
}: {
  name?: string
  profile?: ProfilePort
  children: ReactNode
}) => {
  const [auth] = useState(() => learner(name))
  return (
    <AccountProvider auth={auth} sync={unsynced}>
      <ProfileProvider port={profile}>{children}</ProfileProvider>
    </AccountProvider>
  )
}
