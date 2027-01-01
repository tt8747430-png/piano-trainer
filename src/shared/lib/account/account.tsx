import { useEffect, useEffectEvent, useMemo, useState, type ReactNode } from 'react'
import type { Account, AuthGateway } from '@/shared/api/auth'
import { forgetVisits } from '../visit-memory'
import type { SyncRunner } from '../sync'
import { Context } from './context'
import { followAccount, type AccountReading } from './follow-account'

const AUTOSYNC_DELAY_MS = 4000
const RETRY_DELAY_MS = 60_000

export function AccountProvider({
  auth,
  sync,
  onSwitched = () => window.location.reload(),
  children,
}: {
  auth: AuthGateway
  sync: SyncRunner
  onSwitched?: () => void
  children: ReactNode
}) {
  const [account, setAccount] = useState<Account | null>(null)
  const [reading, setReading] = useState<AccountReading | null>(null)

  useEffect(() => {
    let known: string | undefined
    return followAccount(auth, (next, found) => {
      if (known !== next?.id) forgetVisits()
      known = next?.id
      setAccount(next)
      setReading(found)
    })
  }, [auth])

  const id = account?.id
  const switched = useEffectEvent(onSwitched)
  useEffect(() => {
    if (id === undefined) return
    if (sync.enter(id) === 'switched') {
      switched()
      return
    }
    let settle: ReturnType<typeof setTimeout> | undefined
    let signedIn = true
    const sendAndRetry = async () => {
      const outcome = await sync.syncNow()
      if (outcome !== 'failed' || !signedIn) return
      settle ??= setTimeout(runLater, RETRY_DELAY_MS)
    }
    const run = () => void sendAndRetry()
    const runLater = () => {
      settle = undefined
      run()
    }
    run()
    const stopChanges = sync.onChange(() => {
      clearTimeout(settle)
      settle = setTimeout(runLater, AUTOSYNC_DELAY_MS)
    })
    const onVisible = () => {
      if (document.visibilityState === 'visible') run()
    }
    window.addEventListener('online', run)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      signedIn = false
      clearTimeout(settle)
      stopChanges()
      window.removeEventListener('online', run)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [id, sync])

  const [learnerView, setLearnerView] = useState(false)
  const realRole = account?.role ?? null
  const viewing = learnerView && realRole !== null && realRole !== 'learner'
  const shown = useMemo(
    () => (viewing && account ? { ...account, role: 'learner' as const } : account),
    [viewing, account],
  )
  const value = useMemo(
    () => ({
      auth,
      sync,
      account: shown,
      ready: reading !== null,
      unreadable: reading === 'unreadable',
      learnerView: viewing,
      setLearnerView,
      realRole,
    }),
    [auth, sync, shown, reading, viewing, realRole],
  )
  return <Context value={value}>{children}</Context>
}
