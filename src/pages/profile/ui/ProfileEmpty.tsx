import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Button } from '@piano/ui'

export function ProfileEmpty({ text }: { text: string }) {
  const { t } = useTranslation('account')
  return (
    <div className="flex flex-col items-start gap-1 px-4 pt-4 pb-2">
      <p className="max-w-reading text-sm text-pretty text-muted-foreground">{text}</p>
      <Button tone="link" render={<Link to="/practice" />}>
        {t('profile.history.open')}
      </Button>
    </div>
  )
}
