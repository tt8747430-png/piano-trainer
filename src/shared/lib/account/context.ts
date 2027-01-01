import { createContext, use } from 'react'
import type { Account, AuthGateway } from '@/shared/api/auth'
import type { SyncRunner } from '../sync'

export interface AccountContext {
  readonly auth: AuthGateway
  readonly sync: SyncRunner
  readonly account: Account | null
  readonly ready: boolean
  readonly unreadable: boolean
  readonly learnerView: boolean
  readonly setLearnerView: (on: boolean) => void
  readonly realRole: Account['role'] | null
}

export const Context = createContext<AccountContext | null>(null)

export function useAccountContext(): AccountContext {
  const context = use(Context)
  if (!context) throw new Error('useAccount was called outside <AccountProvider>')
  return context
}
