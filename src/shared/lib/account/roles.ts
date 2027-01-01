import type { Account } from '@/shared/api/auth'

export const editsContent = (account: Pick<Account, 'role'> | null): boolean =>
  account?.role === 'editor' || account?.role === 'admin'
