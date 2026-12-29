import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import type { Account } from '@/shared/api/auth'
import { formatLocale, cn, useLocale } from '@piano/ui/lib'
import { useNow, useOnline } from '@/shared/lib'
import { type LearnerIdentity, useAccount, useLearnerIdentity, useSync } from '@/shared/lib/account'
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
  const { account, ready } = useAccount()
  const learner = useLearnerIdentity()
  const { status } = useSync()
  const online = useOnline()
  const now = useNow()
  const line = syncLine(online ? status : { ...status, state: 'offline' }, now)
  return (
    <AccountCardFace
      account={account}
      learner={learner}
      ready={ready}
      line={line}
      current={current}
      plain={plain}
    />
  )
}

function AccountCardFace({
  account,
  learner,
  ready,
  line,
  current = false,
  plain = false,
}: {
  account: Account | null
  learner: LearnerIdentity | null
  ready: boolean
  line: SyncLine
  current?: boolean
  plain?: boolean
}) {
  const { t } = useTranslation(['settings', 'common'])
  const locale = useLocale()
  const syncedAgo = ({ value, unit }: Ago) =>
    t('sync.line.synced', {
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
  return (
    <nav aria-label={t('account.label')} className={plain ? undefined : 'overflow-hidden card'}>
      <Link
        to={account || !ready ? '/settings/account' : '/account/sign-in'}
        data-current={current ? '' : undefined}
        data-active={plain && current ? '' : undefined}
        className={cn(
          'flex items-center focus-visible:-outline-offset-3',
          plain
            ? 'gap-3 rounded-inner px-3 py-1.5 reacts data-active:chosen-look'
            : 'min-h-19 gap-4 py-3 pr-3 pl-4 reacts data-current:bg-muted',
        )}
      >
        <Avatar
          name={learner?.name ?? null}
          picture={learner?.picture ?? null}
          size={plain ? 'medium' : 'large'}
          className="large-text:hidden"
        />
        {ready ? (
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span
              className={cn(
                'truncate large-text:wrap-break-word large-text:whitespace-normal',
                plain ? 'text-sm font-semibold' : 'text-lg font-semibold',
                !account && ready && !plain && 'text-link',
              )}
            >
              {learner ? learner.name : t('account.signIn')}
            </span>
            <span
              title={account?.email}
              className={cn(
                'text-sm text-muted-foreground',
                account
                  ? 'truncate'
                  : 'line-clamp-2 text-pretty wrap-break-word hyphens-long-words narrow-phone:line-clamp-4',
              )}
            >
              {account ? account.email : t('account.why')}
            </span>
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
            ) : null}
          </span>
        ) : (
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="sr-only">{t('common:loading')}</span>
            {['w-3/5', 'w-4/5', 'w-1/2'].map((width, at) => (
              <span key={width} className="grid text-sm *:[grid-area:1/1]">
                <span className={cn('flex items-center', at === 0 && !plain ? 'h-7' : 'h-5')}>
                  <Skeleton className={cn('h-3', width)} />
                </span>
                {at === 2 ? syncedRoom : null}
              </span>
            ))}
          </span>
        )}
        <Chevron opens="page" />
      </Link>
    </nav>
  )
}
