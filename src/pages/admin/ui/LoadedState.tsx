import { CloudOff, ShieldX, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { NetFailure } from '@/shared/api/network'
import { Button } from '@/shared/ui/primitives/button'
import { Group, Said } from '@/shared/ui'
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
  offline: { icon: CloudOff, title: 'offlineTitle', line: 'offlineLine' },
  refused: { icon: ShieldX, title: 'refusedTitle', line: 'refusedLine' },
  failed: { icon: TriangleAlert, title: 'failedTitle', line: 'failedLine' },
} as const satisfies Record<NetFailure, unknown>

export function LoadedState<T>({
  loaded,
  reload,
  children,
}: {
  loaded: Loaded<T>
  reload: () => void
  children: (value: T) => ReactNode
}) {
  const { t } = useTranslation('admin')
  if (loaded.kind === 'loading') return <Group surface="bare" loading={t('loading')} />
  if (loaded.kind === 'failed')
    return (
      <Said
        icon={FAILED[loaded.reason].icon}
        title={t(FAILED[loaded.reason].title)}
        description={t(FAILED[loaded.reason].line)}
        primary
        action={<Button onClick={reload}>{t('again')}</Button>}
      />
    )
  return <>{children(loaded.value)}</>
}
