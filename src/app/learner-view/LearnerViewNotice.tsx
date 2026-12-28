import { useTranslation } from 'react-i18next'
import { useLearnerView } from '@/shared/lib/account'
import { Button } from '@piano/ui/primitives/button'

export function LearnerViewNotice() {
  const { t } = useTranslation('settings')
  const learner = useLearnerView()
  if (!learner.on) return null
  return (
    <div
      role="status"
      className="pointer-events-auto flex items-center justify-between gap-3 self-center rounded-control border border-border bg-popover py-1 pr-1 pl-4 elevation-menu"
    >
      <span className="font-medium">{t('learnerView.on')}</span>
      <Button variant="outline" onClick={() => learner.set(false)}>
        {t('learnerView.exit')}
      </Button>
    </div>
  )
}
