import { useState, type ReactNode } from 'react'
import type { AuthGateway } from '@/shared/api/auth'
import type { ProfilePort } from '@/shared/api/profile'
import { AccountProvider } from '../account'
import { ProfileProvider } from '../profile'
import { clara, signedOut, unsynced } from './ports'

const signedIn = (name: string, role: 'learner' | 'editor'): AuthGateway => ({
  ...signedOut,
  current: () => Promise.resolve({ id: 'learner', email: 'old@example.com', name, role }),
})

export const SignedIn = ({
  name = 'Clara',
  role = 'learner',
  profile = clara,
  children,
}: {
  name?: string
  role?: 'learner' | 'editor'
  profile?: ProfilePort
  children: ReactNode
}) => {
  const [auth] = useState(() => signedIn(name, role))
  return (
    <AccountProvider auth={auth} sync={unsynced}>
      <ProfileProvider port={profile}>{children}</ProfileProvider>
    </AccountProvider>
  )
}
