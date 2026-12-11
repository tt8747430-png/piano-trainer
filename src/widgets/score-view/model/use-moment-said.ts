import { useTranslation } from 'react-i18next'
import { clockSaid, momentSaid } from '@/shared/lib'

export function useMomentSaid(): (at: number, inline?: boolean) => string {
  const { t, i18n } = useTranslation('player')
  return (at, inline = false) => {
    const then = new Date(at)
    const today = new Date()
    if (then.toDateString() !== today.toDateString()) return momentSaid(at, i18n.language)
    const time = clockSaid(at, i18n.language)
    return t(inline ? 'history.todayInline' : 'history.today', { time })
  }
}
