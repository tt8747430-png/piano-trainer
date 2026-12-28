import { useTranslation } from 'react-i18next'
import { StatusMessage } from '@piano/ui'

export function NotSetUp({ onAgain }: { onAgain: () => void }) {
  const { t } = useTranslation('admin')
  return (
    <StatusMessage
      kind="failed"
      title={t('texts.notSetTitle')}
      description={t('texts.notSetLine')}
      onRetry={onAgain}
    />
  )
}
