import { Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { selectDays, streak, useProgress } from '@/entities/progress'
import { useToday } from '@/widgets/practice-days'

export function StreakLink() {
  const { t } = useTranslation('player')
  const days = useProgress(selectDays)
  const today = useToday()
  const count = useMemo(() => streak(days, today), [days, today])
  return count > 0 ? (
    <Link
      to="/profile/streak"
      className="flex min-h-11 items-center gap-1 rounded-control text-center text-sm font-semibold text-link tabular-nums"
    >
      {t('streak', { count })}
      <ChevronRight aria-hidden className="size-4" />
    </Link>
  ) : null
}
