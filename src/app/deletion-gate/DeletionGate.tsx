import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocale } from '@/shared/i18n'
import { useAccount } from '@/shared/lib/account'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/ui/primitives/alert-dialog'
import { Button } from '@/shared/ui/primitives/button'
import { dateSaid } from '@/shared/lib'
import { Problem } from '@/shared/ui'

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
    <AlertDialog open={account !== null && purgeAfter !== null}>
      <AlertDialogContent className="gap-3 rounded-sheet p-5">
        <AlertDialogHeader className="gap-3">
          <AlertDialogTitle className="text-xl">{t('deletionGate.title')}</AlertDialogTitle>
          <AlertDialogDescription>{t('deletionGate.body', { date })}</AlertDialogDescription>
        </AlertDialogHeader>
        {keeping === 'failed' ? <Problem>{t('deletionGate.failed')}</Problem> : null}
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => void auth.signOut()}>
            {t('deletionGate.signOut')}
          </AlertDialogCancel>
          <Button disabled={keeping === 'asked'} onClick={() => void keep()}>
            {t('deletionGate.keep')}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
