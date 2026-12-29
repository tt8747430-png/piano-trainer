import type { ReactNode } from 'react'
import type { AuthGateway } from '@/shared/api/auth'
import { AccountProvider } from '../account'
import { ProfileProvider } from '../profile'
import { noProfile, signedOut, unsynced } from './ports'

export const SignedOut = ({
  auth = signedOut,
  children,
}: {
  auth?: AuthGateway
  children: ReactNode
}) => (
  <AccountProvider auth={auth} sync={unsynced}>
    <ProfileProvider port={noProfile}>{children}</ProfileProvider>
  </AccountProvider>
)
