import { Check } from 'lucide-react'
import { useLocale } from '@piano/ui/lib'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { NEWEST_KEPT, type ErrorEntry } from '@/shared/api/admin'
import { useAdmin } from '@/shared/lib/admin'
import { groupErrors, type ErrorGroup } from '../model/group-errors'
import { createVisitMemory, daySaid, useLoaded, useNow } from '@/shared/lib'
import { LoadedState } from './LoadedState'
import { Group, StatusMessage } from '@piano/ui'

const VISITS = createVisitMemory<readonly ErrorEntry[]>()

export function ErrorsTab() {
  const { t } = useTranslation('admin')
  const admin = useAdmin()
  const load = useCallback(() => admin.errors(), [admin])
  const { loaded, reload } = useLoaded(load, { memory: VISITS, source: admin })
  return (
    <LoadedState loaded={loaded} reload={reload}>
      {(entries) =>
        entries.length === 0 ? (
          <StatusMessage icon={Check} title={t('errors.none')} />
        ) : (
          <Group
            footnote={
              entries.length < NEWEST_KEPT ? undefined : t('newestOnly', { count: NEWEST_KEPT })
            }
          >
            {groupErrors(entries).map((error) => (
              <ErrorRow key={error.message} {...error} />
            ))}
          </Group>
        )
      }
    </LoadedState>
  )
}

function ErrorRow({ message, count, places, latest }: ErrorGroup) {
  const { t } = useTranslation('admin')
  const locale = useLocale()
  const now = useNow()
  const said = (
    <>
      <span className="font-mono text-sm font-semibold break-words">{message}</span>
      <span className="text-sm font-semibold text-destructive">
        {t('errors.count', {
          times: t('errors.times', { count }),
          screens: t('errors.screens', { count: places }),
        })}
      </span>
      <span className="truncate text-sm text-muted-foreground">
        {t('errors.where', {
          date: daySaid(latest.at, locale, now),
          path: latest.path,
          build: latest.build,
        })}
      </span>
    </>
  )
  if (!latest.stack)
    return <div className="flex flex-col gap-1 px-4 py-3 leading-tight">{said}</div>
  return (
    <details className="leading-tight">
      <summary className="flex cursor-pointer list-none flex-col gap-1 px-4 py-3 focus-visible:-outline-offset-3 [&::-webkit-details-marker]:hidden">
        {said}
        <span className="text-sm font-semibold text-link">{t('errors.stack')}</span>
      </summary>
      <div className="mx-4 mb-3 overflow-clip rounded-inner bg-muted">
        <pre className="scroll-edges-x overflow-x-auto rounded-inner p-3 text-xs whitespace-pre focus-visible:-outline-offset-3">
          {latest.stack}
        </pre>
      </div>
    </details>
  )
}
