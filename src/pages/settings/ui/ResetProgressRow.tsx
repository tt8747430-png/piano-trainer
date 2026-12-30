import { useTranslation } from 'react-i18next'
import { useProgressStoreApi } from '@/entities/progress'
import { resetProgress } from '@/features/progress'
import { useAccount } from '@/shared/lib/account'
import { confirm, Row, say } from '@piano/ui'

export function ResetProgressRow() {
  const { t } = useTranslation('settings')
  const progress = useProgressStoreApi()
  const { account } = useAccount()
  const ask = async () => {
    const yes = await confirm({
      title: t('progress.title'),
      body: t(account ? 'progress.bodyEverywhere' : 'progress.body'),
      action: t('progress.confirm'),
      cancel: t('progress.cancel'),
    })
    if (!yes) return
    resetProgress(progress)
    say(t('progress.done'))
  }
  return (
    <Row
      setting="progress.reset"
      tone="destructive"
      title={t('progress.reset')}
      onClick={() => void ask()}
    />
  )
}
