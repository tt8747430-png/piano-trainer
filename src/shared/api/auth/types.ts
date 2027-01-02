import type { NetResult } from '../network'

export type OAuthProvider = 'google' | 'apple'

export type AccountRole = 'learner' | 'editor' | 'admin'

export interface Account {
  readonly id: string
  readonly email: string
  readonly name: string
  readonly role: AccountRole
  readonly byProvider?: true
}

interface SignUp {
  readonly email: string
  readonly name: string
  readonly password: string
}

export interface AuthGateway {
  current(): Promise<Account | null>
  signUp(input: SignUp): Promise<NetResult<{ account: Account; confirm: boolean }>>
  resendConfirmation(email: string): Promise<NetResult<void>>
  signIn(email: string, password: string): Promise<NetResult<Account>>
  signInWith(provider: OAuthProvider): Promise<NetResult<void>>
  completeRedirect(code: string): Promise<NetResult<Account>>
  requestPasswordReset(email: string): Promise<NetResult<void>>
  updatePassword(password: string): Promise<NetResult<void>>
  updateEmail(email: string): Promise<NetResult<void>>
  updateName(name: string): Promise<NetResult<Account>>
  requestDeletion(): Promise<NetResult<{ purgeAfter: string }>>
  pendingDeletion(): Promise<NetResult<string | null>>
  cancelDeletion(): Promise<NetResult<void>>
  signOut(): Promise<NetResult<void>>
  onChange(listener: (account: Account | null) => void): () => void
}
