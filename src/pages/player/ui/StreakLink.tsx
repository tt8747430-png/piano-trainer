import { Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@piano/ui'
import { selectDays, streak, useProgress } from '@/entities/progress'
import { useToday } from '@/widgets/practice-days'

export function StreakLink() {
  const { t } = useTranslation('player')
  const days = useProgress(selectDays)
  const today = useToday()
  const count = useMemo(() => streak(days, today), [days, today])
  return count > 0 ? (
    <Button tone="link" render={<Link to="/profile/streak" />}>
      {t('streak', { count })}
      <ChevronRight aria-hidden />
    </Button>
  ) : null
}
