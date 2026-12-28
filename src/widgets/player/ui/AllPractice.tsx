import { Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function AllPractice() {
  const { t } = useTranslation('account')
  return (
    <Link
      to="/profile/history"
      className="flex min-h-11 items-center gap-1 rounded-control text-center text-subhead font-semibold text-link"
    >
      {t('profile.history.result.allPractice')}
      <ChevronRight aria-hidden className="size-4" />
    </Link>
  )
}
