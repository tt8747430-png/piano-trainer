import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { NetFailure } from '@/shared/api/network'
import { Group, StatusMessage } from '@piano/ui'
import type { Loaded } from '@/shared/lib'

export function FailureLine({ reason }: { reason: NetFailure }) {
  const { t } = useTranslation('admin')
  return (
    <p role="alert">
      {t(reason === 'offline' ? 'offline' : reason === 'refused' ? 'refused' : 'failed')}
    </p>
  )
}

const FAILED = {
  offline: { kind: 'offline', title: 'offlineTitle', line: 'offlineLine' },
  refused: { kind: 'locked', title: 'refusedTitle', line: 'refusedLine' },
  failed: { kind: 'failed', title: 'failedTitle', line: 'failedLine' },
} as const satisfies Record<NetFailure, unknown>

export function LoadedState<T>({
  loaded,
  reload,
  skeleton,
  children,
}: {
  loaded: Loaded<T>
  reload: () => void
  skeleton?: ReactNode
  children: (value: T) => ReactNode
}) {
  const { t } = useTranslation('admin')
  if (loaded.kind === 'loading')
    return skeleton ? (
      <div role="status" aria-label={t('loading')} className="contents">
        {skeleton}
      </div>
    ) : (
      <Group loading={t('loading')} />
    )
  if (loaded.kind === 'failed')
    return (
      <StatusMessage
        kind={FAILED[loaded.reason].kind}
        title={t(FAILED[loaded.reason].title)}
        description={t(FAILED[loaded.reason].line)}
        onRetry={reload}
      />
    )
  return <>{children(loaded.value)}</>
}
