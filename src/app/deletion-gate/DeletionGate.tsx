import { useLocale } from '@piano/ui/lib'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAccount } from '@/shared/lib/account'
import { dateSaid } from '@/shared/lib'
import { ConfirmDialog, FieldError } from '@piano/ui'

export function DeletionGate() {
  const { t } = useTranslation('settings')
  const locale = useLocale()
  const { account, auth } = useAccount()
  const [purgeAfter, setPurgeAfter] = useState<string | null>(null)
  const [keeping, setKeeping] = useState<'asked' | 'failed' | null>(null)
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
  const keep = async () => {
    setKeeping('asked')
    const { ok } = await auth.cancelDeletion()
    setKeeping(ok ? null : 'failed')
    if (ok) setPurgeAfter(null)
  }
  const date = purgeAfter === null ? '' : dateSaid(purgeAfter, locale)
  return (
    <ConfirmDialog
      open={account !== null && purgeAfter !== null}
      onOpenChange={() => undefined}
      title={t('deletionGate.title')}
      body={
        <>
          <p>{t('deletionGate.body', { date })}</p>
          {keeping === 'failed' ? <FieldError>{t('deletionGate.failed')}</FieldError> : null}
        </>
      }
      action={t('deletionGate.keep')}
      destructive={false}
      busy={keeping === 'asked'}
      onConfirm={() => void keep()}
      cancel={t('deletionGate.signOut')}
      onCancel={() => void auth.signOut()}
    />
  )
}
