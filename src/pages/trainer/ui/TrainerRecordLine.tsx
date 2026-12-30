import { formatPercent, useLocale } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import type { TrainerRecord } from '@/entities/progress'

export function TrainerRecordLine({ record }: { record: TrainerRecord | undefined }) {
  const { t } = useTranslation('quiz')
  const locale = useLocale()
  if (!record) return null
  return (
    <p className="flex flex-wrap gap-x-4 text-sm text-muted-foreground tabular-nums">
      <span>{t('record.runs', { count: record.runs })}</span>
      {record.best > 0 ? (
        <span>{t('record.best', { percent: formatPercent(locale, record.best) })}</span>
      ) : null}
      <span>{t('record.last', { percent: formatPercent(locale, record.last) })}</span>
    </p>
  )
}
