import { useTranslation } from 'react-i18next'

export function LessonStatus({ done, count }: { done: boolean; count?: string }) {
  const { t } = useTranslation('piece')
  if (done) return <span className="shrink-0 text-sm text-learned">{t('learnSection.done')}</span>
  return count ? (
    <span className="shrink-0 text-sm text-muted-foreground tabular-nums">{count}</span>
  ) : null
}
