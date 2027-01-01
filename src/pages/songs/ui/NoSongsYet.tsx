import { Link } from '@tanstack/react-router'
import { Music } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button, StatusMessage } from '@piano/ui'

export function NoSongsYet() {
  const { t } = useTranslation('songs')
  return (
    <StatusMessage
      icon={Music}
      title={t('homeEmpty.title')}
      description={t('homeEmpty.description')}
      action={
        <Button
          tone="outline"
          render={<Link to="/songs" search={{ view: 'explore' }} />}
          size="large"
        >
          {t('homeEmpty.explore')}
        </Button>
      }
    />
  )
}
