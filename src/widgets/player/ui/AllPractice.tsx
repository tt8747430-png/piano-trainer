import { Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@piano/ui'

export function AllPractice() {
  const { t } = useTranslation('music')
  return (
    <Button tone="link" render={<Link to="/profile/history" />}>
      {t('run.allPractice')}
      <ChevronRight aria-hidden />
    </Button>
  )
}
