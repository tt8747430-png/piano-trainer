import type { Account } from '@/shared/api/auth'

export const editsContent = (account: Account | null): boolean =>
  account?.role === 'editor' || account?.role === 'admin'
