import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import type { NetFailure } from '@/shared/api/network'
import { Button, StatusMessage } from '@piano/ui'

export interface LoadFailedWords {
  readonly title: string
  readonly line: string
  readonly offlineLine: string
}

export function LoadFailed({
  reason,
  words,
  onRetry,
}: {
  reason: NetFailure
  words?: LoadFailedWords
  onRetry: () => void
}) {
  const { t } = useTranslation('common')
  if (reason !== 'offline')
    return (
      <StatusMessage
        kind="failed"
        title={words?.title ?? t('status.failed')}
        description={words?.line ?? t('status.failedLine')}
        onRetry={onRetry}
      />
    )
  return (
    <StatusMessage
      kind="offline"
      description={words?.offlineLine}
      onRetry={onRetry}
      action={
        <Button
          tone="outline"
          size="large"
          render={<Link to="/songs" search={{ view: 'library' }} />}
        >
          {t('notFound.toSongs')}
        </Button>
      }
    />
  )
}
