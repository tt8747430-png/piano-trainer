import { useTranslation } from 'react-i18next'
import { useLearnerView } from '@/shared/lib/account'
import { Button } from '@/shared/ui/primitives/button'

export function LearnerViewNotice() {
  const { t } = useTranslation('settings')
  const learner = useLearnerView()
  if (!learner.on) return null
  return (
    <div
      role="status"
      className="pointer-events-auto flex items-center justify-between gap-3 self-center rounded-pill border border-border bg-raised py-1 pr-1 pl-4 elevation-2"
    >
      <span className="font-medium">{t('learnerView.on')}</span>
      <Button variant="soft" onClick={() => learner.set(false)}>
        {t('learnerView.exit')}
      </Button>
    </div>
  )
}
