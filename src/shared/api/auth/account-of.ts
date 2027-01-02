import type { Account, AccountRole } from './types'

export interface KnownUser {
  readonly id: string
  readonly email?: unknown
  readonly app_metadata: Readonly<Record<string, unknown>>
  readonly user_metadata: Readonly<Record<string, unknown>>
}

const roleOf = ({ role }: KnownUser['app_metadata']): AccountRole =>
  role === 'admin' || role === 'editor' ? role : 'learner'

export const accountOf = ({ id, email, app_metadata, user_metadata }: KnownUser): Account => ({
  id,
  email: typeof email === 'string' ? email : '',
  name: typeof user_metadata.name === 'string' ? user_metadata.name : '',
  role: roleOf(app_metadata),
})
