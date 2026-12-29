import { useTranslation } from 'react-i18next'
import { Button, Notice } from '@piano/ui'

export function UpdateNotice({
  installing,
  onUpdate,
  onLater,
}: {
  installing: boolean
  onUpdate: () => void
  onLater: () => void
}) {
  const { t } = useTranslation('common')
  if (installing) return <Notice kind="news" busy line={t('update.restarting')} />
  return (
    <Notice kind="news" line={t('update.available')}>
      <Button tone="ghost" onClick={onLater}>
        {t('update.later')}
      </Button>
      <Button tone="primary" onClick={onUpdate}>
        {t('update.update')}
      </Button>
    </Notice>
  )
}
