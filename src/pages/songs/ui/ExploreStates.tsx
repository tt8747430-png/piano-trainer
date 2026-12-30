import { Globe } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { NetFailure } from '@/shared/api/network'
import { StatusMessage, Skeleton } from '@piano/ui'
import type { PublicKind } from '@/shared/api/public-library'
import { EXPLORE_COLUMNS, LoadFailed } from '@/widgets/collection'

export function ExploreFailed({ reason, onRetry }: { reason: NetFailure; onRetry: () => void }) {
  const { t } = useTranslation('songs')
  return (
    <LoadFailed
      reason={reason}
      words={{
        title: t('explore.failed'),
        line: t('explore.failedLine'),
        offlineLine: t('explore.offlineLine'),
      }}
      onRetry={onRetry}
    />
  )
}

export function ExploreEmpty() {
  const { t } = useTranslation('songs')
  return (
    <StatusMessage icon={Globe} title={t('explore.empty')} description={t('explore.emptyHint')} />
  )
}

export function ExploreLoading({
  kind,
  head,
  rows,
}: {
  kind: PublicKind
  head?: ReactNode
  rows: number
}) {
  const { t } = useTranslation('songs')
  return (
    <div aria-busy>
      <p role="status" className="sr-only">
        {t('explore.loading')}
      </p>
      {head ? (
        <div aria-hidden className="@container/explore border-t border-border">
          {head}
          <div>
            {Array.from({ length: rows }, (_, i) => (
              <div key={i} className={`${EXPLORE_COLUMNS[kind]} h-15 border-b border-border`}>
                <span className="flex items-center gap-3.5">
                  <Skeleton shape="tile" className="size-11 shrink-0" />
                  <Skeleton className="h-3.5 w-1/2" />
                </span>
                <Skeleton className="h-3.5 w-3/5" />
                <Skeleton shape="tile" className="h-6 w-22" />
                <Skeleton className="h-3.5 w-3/5" />
                <Skeleton className="h-3.5 w-9" />
                <span />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <ul aria-hidden className="card flex flex-col overflow-hidden rows-line">
          {Array.from({ length: rows }, (_, i) => (
            <li key={i} className="flex h-22 items-center gap-3 py-2 ps-4 pe-1">
              <Skeleton shape="control" className="size-14 shrink-0" />
              <span className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-3/5" />
                <Skeleton className="h-3.5 w-2/5" />
                <Skeleton className="h-3.5 w-1/2" />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
