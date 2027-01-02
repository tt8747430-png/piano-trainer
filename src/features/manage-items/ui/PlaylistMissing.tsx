import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Button, StatusMessage } from '@piano/ui'

export function PlaylistMissing() {
  const { t } = useTranslation('common')
  return (
    <StatusMessage
      look="screen"
      kind="missing"
      action={
        <Button tone="outline" size="large" render={<Link to="/songs" />}>
          {t('notFound.toSongs')}
        </Button>
      }
    />
  )
}
