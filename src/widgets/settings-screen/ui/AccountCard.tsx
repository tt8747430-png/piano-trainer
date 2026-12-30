import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Account } from '@/shared/api/auth'
import { formatLocale, cn, useLocale } from '@piano/ui/lib'
import { useNow, useOnline } from '@/shared/lib'
import { useAccount, useShownLearner, useSync } from '@/shared/lib/account'
import { syncLine, type Ago, type SyncLine } from '@/shared/lib/sync'
import { Avatar, Chevron, Skeleton, StatusDot } from '@piano/ui'

const JUST_NOW: Ago = { value: 0, unit: 'minute' }

export function AccountCard({
  current = false,
  plain = false,
}: {
  current?: boolean
  plain?: boolean
}) {
  const { account } = useAccount()
  const learner = useShownLearner()
  const { status } = useSync()
  const online = useOnline()
  const now = useNow()
  const line = syncLine(online ? status : { ...status, state: 'offline' }, now)
  return (
    <AccountCardFace
      account={account}
      learner={learner}
      line={line}
      current={current}
      plain={plain}
    />
  )
}

function AccountCardFace({
  account,
  learner,
  line,
  current = false,
  plain = false,
}: {
  account: Account | null
  learner: ReturnType<typeof useShownLearner>
  line: SyncLine
  current?: boolean
  plain?: boolean
}) {
  const { t } = useTranslation(['settings', 'common'])
  const locale = useLocale()
  const syncedAgo = ({ value, unit }: Ago) =>
    value === 0
      ? t('sync.line.idle')
      : t('sync.line.synced', {
          when: new Intl.RelativeTimeFormat(formatLocale(locale), {
            numeric: 'auto',
            style: 'short',
          }).format(value, unit),
        })
  const said = (() => {
    switch (line.kind) {
      case 'synced':
        return syncedAgo(line.ago)
      case 'waiting':
        return t('sync.line.waiting', { count: line.count })
      default:
        return t(`sync.line.${line.kind}`)
    }
  })()
  const synced = line.kind === 'synced'
  const syncedRoom = (
    <span aria-hidden className="invisible ps-4">
      {syncedAgo(JUST_NOW)}
    </span>
  )
  const guest = learner === 'guest'
  const unknown = learner === 'unknown'
  const identity = typeof learner === 'string' ? null : learner
  const waiting = (width: string, tall: boolean, room: ReactNode = null) => (
    <span className={cn('grid *:[grid-area:1/1]', tall ? 'text-lg' : 'text-sm')}>
      <span className="flex h-lh items-center">
        <Skeleton className={cn('h-3', width)} />
      </span>
      {room}
    </span>
  )
  const why = (
    <span
      aria-hidden={unknown || undefined}
      className={cn(
        'line-clamp-2 text-sm text-pretty wrap-break-word hyphens-long-words text-muted-foreground narrow-phone:line-clamp-4',
        unknown && 'invisible',
      )}
    >
      {t('account.why')}
    </span>
  )
  return (
    <nav aria-label={t('account.label')} className={plain ? undefined : 'overflow-hidden card'}>
      <Link
        to={guest ? '/account/sign-in' : '/settings/account'}
        data-current={current ? '' : undefined}
        data-active={plain && current ? '' : undefined}
        className={cn(
          'flex items-center focus-visible:-outline-offset-3',
          plain
            ? 'gap-3 rounded-inner px-3 py-1.5 reacts data-active:chosen-row'
            : 'min-h-19 gap-4 py-3 pr-3 pl-4 reacts data-current:bg-muted',
        )}
      >
        <Avatar
          name={identity?.name ?? null}
          picture={identity?.picture ?? null}
          size={plain ? 'medium' : 'large'}
          className="large-text:hidden"
        />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          {guest || identity ? (
            <span
              className={cn(
                'truncate large-text:wrap-break-word large-text:whitespace-normal',
                plain ? 'text-sm font-semibold' : 'text-lg font-semibold',
                guest && !plain && 'text-link',
              )}
            >
              {identity ? identity.name : t('account.signIn')}
            </span>
          ) : (
            waiting('w-3/5', !plain)
          )}
          {account ? (
            <span title={account.email} className="truncate text-sm text-muted-foreground">
              {account.email}
            </span>
          ) : guest ? (
            why
          ) : (
            waiting('w-4/5', false, unknown ? why : null)
          )}
          {account ? (
            <span
              data-slot="sync-line"
              className={cn(
                'flex items-start text-sm [&>[aria-hidden]]:-ms-0.75 [&>[aria-hidden]]:me-0.5 [&>[aria-hidden]]:h-lh',
                line.kind === 'failed'
                  ? 'text-destructive'
                  : synced
                    ? 'text-tint-green-text'
                    : 'text-muted-foreground',
              )}
            >
              {synced ? <StatusDot state="good" /> : null}
              <span className="grid min-w-0 *:[grid-area:1/1]">
                <span>{said}</span>
                {line.kind === 'syncing' || line.kind === 'idle' ? syncedRoom : null}
              </span>
            </span>
          ) : guest ? null : (
            <>
              <span className="sr-only">{t('common:loading')}</span>
              {unknown ? null : waiting('w-1/2', false, syncedRoom)}
            </>
          )}
        </span>
        <Chevron opens="page" />
      </Link>
    </nav>
  )
}
