import type { ReactNode } from 'react'
import { AccountProvider } from '../account'
import { ProfileProvider } from '../profile'
import { noProfile, signedOut, unsynced } from './signed-out-ports'

export const SignedOut = ({ children }: { children: ReactNode }) => (
  <AccountProvider auth={signedOut} sync={unsynced}>
    <ProfileProvider port={noProfile}>{children}</ProfileProvider>
  </AccountProvider>
)
