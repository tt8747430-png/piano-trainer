import { Globe } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { SongsHome } from '../model/explore-view'
import type { NetFailure } from '@/shared/api/network'
import { useSetSearch } from '@/shared/lib'
import { StatusMessage, Button } from '@piano/ui'
import type { PublicKind } from '@/shared/api/public-library'
import { EXPLORE_COLUMNS } from '@/widgets/collection'

export function ExploreFailed({ reason, onRetry }: { reason: NetFailure; onRetry: () => void }) {
  const { t } = useTranslation('songs')
  const show = useSetSearch<SongsHome>()
  const offline = reason === 'offline'
  return (
    <StatusMessage
      kind={offline ? 'offline' : 'failed'}
      title={offline ? t('explore.offline') : t('explore.failed')}
      description={offline ? t('explore.offlineLine') : t('explore.failedLine')}
      onRetry={offline ? undefined : onRetry}
      action={
        offline ? (
          <Button tone="outline" onClick={() => show({ view: 'library' })} size="large">
            {t('explore.views.library')}
          </Button>
        ) : undefined
      }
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
  const bar = 'rounded-control bg-muted'
  return (
    <div aria-busy>
      <p role="status" className="sr-only">
        {t('explore.loading')}
      </p>
      {head ? (
        <div aria-hidden className="@container/explore border-t border-border">
          {head}
          <div className="motion-safe:animate-pulse">
            {Array.from({ length: rows }, (_, i) => (
              <div key={i} className={`${EXPLORE_COLUMNS[kind]} h-15 border-b border-border`}>
                <span className="flex items-center gap-3.5">
                  <span className="size-11 shrink-0 rounded-inner bg-muted" />
                  <span className={`h-3.5 w-1/2 ${bar}`} />
                </span>
                <span className={`h-3.5 w-3/5 ${bar}`} />
                <span className="h-6 w-22 rounded-inner bg-muted" />
                <span className={`h-3.5 w-3/5 ${bar}`} />
                <span className={`h-3.5 w-9 ${bar}`} />
                <span />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <ul
          aria-hidden
          className="card flex flex-col overflow-hidden motion-safe:animate-pulse rows-line"
        >
          {Array.from({ length: rows }, (_, i) => (
            <li key={i} className="flex h-22 items-center gap-3 py-2 ps-4 pe-1">
              <span className="size-14 shrink-0 rounded-control bg-muted" />
              <span className="flex flex-1 flex-col gap-2">
                <span className={`h-4 w-3/5 ${bar}`} />
                <span className={`h-3.5 w-2/5 ${bar}`} />
                <span className={`h-3.5 w-1/2 ${bar}`} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
