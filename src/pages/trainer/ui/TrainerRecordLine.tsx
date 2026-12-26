import { useTranslation } from 'react-i18next'
import type { TrainerRecord } from '@/entities/progress'
import { formatPercent, useLocale } from '@/shared/i18n'

export function TrainerRecordLine({ record }: { record: TrainerRecord | undefined }) {
  const { t } = useTranslation('quiz')
  const locale = useLocale()
  if (!record) return null
  return (
    <p className="flex flex-wrap gap-x-5 text-sm text-muted-foreground tabular-nums">
      <span>{t('record.runs', { count: record.runs })}</span>
      {record.best > 0 ? (
        <span>{t('record.best', { percent: formatPercent(locale, record.best) })}</span>
      ) : null}
      <span>{t('record.last', { percent: formatPercent(locale, record.last) })}</span>
    </p>
  )
}
