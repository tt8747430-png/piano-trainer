import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import type { Account } from '@/shared/api/auth'
import { cn, useLocale } from '@piano/ui/lib'
import { formatLocale, useNow, useOnline } from '@/shared/lib'
import { useAccount, useSync } from '@/shared/lib/account'
import { syncLine, type SyncLine } from '@/shared/lib/sync'
import { Avatar, OpensPageChevron } from '@piano/ui'

export function AccountCard({
  current = false,
  plain = false,
}: {
  current?: boolean
  plain?: boolean
}) {
  const { account } = useAccount()
  const { status } = useSync()
  const online = useOnline()
  const now = useNow()
  const line = syncLine(online ? status : { ...status, state: 'offline' }, now)
  return <AccountCardFace account={account} line={line} current={current} plain={plain} />
}

function AccountCardFace({
  account,
  line,
  current = false,
  plain = false,
}: {
  account: Account | null
  line: SyncLine
  current?: boolean
  plain?: boolean
}) {
  const { t } = useTranslation('settings')
  const locale = useLocale()
  const said = (() => {
    switch (line.kind) {
      case 'synced':
        return t('sync.line.synced', {
          when: new Intl.RelativeTimeFormat(formatLocale(locale), {
            numeric: 'auto',
            style: 'short',
          }).format(line.ago.value, line.ago.unit),
        })
      case 'waiting':
        return t('sync.line.waiting', { count: line.count })
      default:
        return t(`sync.line.${line.kind}`)
    }
  })()
  const synced = line.kind === 'synced'
  return (
    <nav aria-label={t('account.label')} className={plain ? undefined : 'overflow-hidden card'}>
      <Link
        to={account ? '/settings/account' : '/account/sign-in'}
        data-current={current ? '' : undefined}
        data-active={plain && current ? '' : undefined}
        className={cn(
          'flex items-center focus-visible:-outline-offset-3',
          plain
            ? 'gap-3 rounded-inner px-3 py-1.5 choice'
            : 'min-h-19 gap-4 py-3 pr-3 pl-4 transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted data-current:bg-muted',
        )}
      >
        <Avatar
          name={account ? account.name || account.email : null}
          size={plain ? 'nav' : 'row'}
          className="large-text:hidden"
        />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span
            className={cn(
              'truncate large-text:wrap-break-word large-text:whitespace-normal',
              plain ? 'text-subhead font-semibold' : 'text-lg font-bold',
              !account && !plain && 'text-link',
            )}
          >
            {account ? account.name || account.email : t('account.signIn')}
          </span>
          <span
            className={cn(
              'line-clamp-2 narrow-phone:line-clamp-4 text-pretty wrap-break-word hyphens-long-words text-muted-foreground',
              plain ? 'text-footnote' : 'text-sm',
            )}
          >
            {account ? account.email : t('account.why')}
          </span>
          {account ? (
            <span
              data-slot="sync-line"
              className={cn(
                'flex items-center gap-1 text-footnote',
                line.kind === 'failed'
                  ? 'text-destructive'
                  : synced
                    ? 'text-tint-green-text'
                    : 'text-muted-foreground',
              )}
            >
              {synced ? (
                <span aria-hidden className="size-1.75 rounded-control bg-current" />
              ) : null}
              {said}
            </span>
          ) : null}
        </span>
        <OpensPageChevron />
      </Link>
    </nav>
  )
}
