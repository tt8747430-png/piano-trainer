import { useCallback, useSyncExternalStore } from 'react'
import type { SyncOutcome, SyncStatus } from '../sync'
import { useAccountContext, type AccountContext } from './context'

export function useAccount(): Pick<AccountContext, 'account' | 'ready' | 'unreadable' | 'auth'> {
  const { account, ready, unreadable, auth } = useAccountContext()
  return { account, ready, unreadable, auth }
}

export function useLearnerView(): {
  on: boolean
  role: AccountContext['realRole']
  can: boolean
  set: (on: boolean) => void
} {
  const { learnerView, setLearnerView, realRole } = useAccountContext()
  return {
    on: learnerView,
    role: realRole,
    can: realRole === 'editor' || realRole === 'admin',
    set: setLearnerView,
  }
}

export function useSync(): {
  status: SyncStatus
  syncNow: () => Promise<SyncOutcome>
  noteRestored: () => void
  forgetAccount: () => void
} {
  const { sync } = useAccountContext()
  const status = useSyncExternalStore(sync.subscribe, sync.status)
  const syncNow = useCallback(() => sync.syncNow(), [sync])
  return { status, syncNow, noteRestored: sync.noteRestored, forgetAccount: sync.forgetAccount }
}
