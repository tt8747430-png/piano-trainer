import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

export function ProfileEmpty({ text }: { text: string }) {
  const { t } = useTranslation('account')
  return (
    <div className="flex flex-col items-start gap-1 px-4 pt-4 pb-2">
      <p className="text-subhead leading-[1.45] text-pretty text-muted-foreground">{text}</p>
      <Link
        to="/practice"
        className="flex h-11 items-center rounded-control text-subhead font-semibold text-link"
      >
        {t('profile.history.open')}
      </Link>
    </div>
  )
}
