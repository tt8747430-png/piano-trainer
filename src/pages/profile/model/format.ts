import { useLocale } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import { dateOfDay } from '@/entities/progress'
import { formatLocale } from '@piano/ui/lib'

const WHOLE_HOURS = 10

export function usePracticeTime(): (seconds: number, wholeFrom?: number) => string {
  const { t } = useTranslation('account')
  return (seconds, wholeFrom = WHOLE_HOURS) => {
    if (seconds > 0 && seconds < 60) return t('profile.time.underMinute')
    const minutes = Math.floor(seconds / 60)
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    if (h >= wholeFrom) return t('profile.time.h', { h })
    return h > 0 ? t('profile.time.hm', { h, m }) : t('profile.time.m', { m })
  }
}

export function useDayName(): (day: string) => string {
  const locale = useLocale()
  const format = new Intl.DateTimeFormat(formatLocale(locale), { dateStyle: 'medium' })
  return (day) => format.format(dateOfDay(day))
}
