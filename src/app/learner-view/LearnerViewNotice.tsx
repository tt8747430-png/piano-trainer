import { useTranslation } from 'react-i18next'
import { useLearnerView } from '@/shared/lib/account'
import { Button, Notice } from '@piano/ui'

export function LearnerViewNotice() {
  const { t } = useTranslation('settings')
  const learner = useLearnerView()
  if (!learner.on) return null
  return (
    <Notice kind="news" line={t('learnerView.on')}>
      <Button tone="outline" onClick={() => learner.set(false)}>
        {t('learnerView.exit')}
      </Button>
    </Notice>
  )
}
