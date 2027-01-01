import { useLocale } from '@piano/ui/lib'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAccount } from '@/shared/lib/account'
import { dateSaid, useOnline } from '@/shared/lib'
import { confirm } from '@piano/ui'

export function DeletionGate() {
  const { t } = useTranslation('settings')
  const locale = useLocale()
  const { account, auth } = useAccount()
  const online = useOnline()
  const [pending, setPending] = useState<{ id: string; purgeAfter: string } | null>(null)
  const id = account?.id
  const purgeAfter = pending && pending.id === id ? pending.purgeAfter : null
  useEffect(() => {
    if (id === undefined || !online) return
    let current = true
    void auth.pendingDeletion().then((result) => {
      if (current && result.ok) setPending(result.value ? { id, purgeAfter: result.value } : null)
    })
    return () => {
      current = false
    }
  }, [auth, id, online])
  useEffect(() => {
    if (purgeAfter === null) return
    const left = new AbortController()
    void confirm({
      title: t('deletionGate.title'),
      body: t('deletionGate.body', { date: dateSaid(purgeAfter, locale) }),
      action: t('deletionGate.keep'),
      cancel: t('deletionGate.signOut'),
      destructive: false,
      mustAnswer: true,
      signal: left.signal,
      act: async () => ((await auth.cancelDeletion()).ok ? null : t('deletionGate.failed')),
      actOnCancel: async () => ((await auth.signOut()).ok ? null : t('accountPage.signOutFailed')),
    }).then(() => {
      if (!left.signal.aborted) setPending(null)
    })
    return () => left.abort()
  }, [auth, locale, purgeAfter, t])
  return null
}
