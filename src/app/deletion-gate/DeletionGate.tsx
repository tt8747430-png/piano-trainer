import { useLocale } from '@piano/ui/lib'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAccount } from '@/shared/lib/account'
import { dateSaid } from '@/shared/lib'
import { confirm } from '@piano/ui'

export function DeletionGate() {
  const { t } = useTranslation('settings')
  const locale = useLocale()
  const { account, auth } = useAccount()
  const [purgeAfter, setPurgeAfter] = useState<string | null>(null)
  const id = account?.id
  useEffect(() => {
    if (id === undefined) return
    let current = true
    void auth.pendingDeletion().then((result) => {
      if (current && result.ok) setPurgeAfter(result.value)
    })
    return () => {
      current = false
      setPurgeAfter(null)
    }
  }, [auth, id])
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
    }).then((kept) => {
      if (left.signal.aborted) return
      if (kept) setPurgeAfter(null)
      else void auth.signOut()
    })
    return () => left.abort()
  }, [auth, locale, purgeAfter, t])
  return null
}
