import { Avatar, StatusMessage } from '@piano/ui'
import { useLocale } from '@piano/ui/lib'
import { Users } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { AdminAccount } from '@/shared/api/admin'
import type { AccountRole } from '@/shared/api/auth'
import { useAdmin } from '@/shared/lib/admin'
import { Choice, ConfirmDialog, Group, SearchField } from '@piano/ui'
import { useChangeProblem } from '../model/use-change-problem'
import { FailureLine, LoadedState } from './LoadedState'
import { dateSaid, daySaid, createVisitMemory, useLoaded, useNow } from '@/shared/lib'
import { Button } from '@piano/ui/primitives/button'
import { nameOf } from '../model/name-of'

const VISITS = createVisitMemory<readonly AdminAccount[]>()

const ROLES = ['learner', 'editor', 'admin'] as const satisfies readonly AccountRole[]

export function AccountsTab() {
  const { t } = useTranslation('admin')
  const locale = useLocale()
  const now = useNow()
  const admin = useAdmin()
  const [query, setQuery] = useState('')
  const [asked, setAsked] = useState('')
  useEffect(() => {
    const timer = setTimeout(() => setAsked(query), 300)
    return () => clearTimeout(timer)
  }, [query])
  const load = useCallback(() => admin.accounts(asked), [admin, asked])
  const { loaded, reload } = useLoaded(load, { memory: VISITS, source: admin, name: asked })
  const { problem, after } = useChangeProblem(reload)
  const [demoting, setDemoting] = useState<{ account: AdminAccount; role: AccountRole } | null>(
    null,
  )
  const setRole = (account: AdminAccount, role: AccountRole) =>
    void admin.setRole(account.id, role).then(after)
  const choose = (account: AdminAccount, role: AccountRole) => {
    if (account.role === 'admin' && role !== 'admin') setDemoting({ account, role })
    else setRole(account, role)
  }
  return (
    <div className="flex flex-col gap-3">
      <SearchField value={query} onChange={setQuery} label={t('accounts.search')} />
      {problem ? <FailureLine reason={problem} /> : null}
      <LoadedState loaded={loaded} reload={reload}>
        {(accounts) =>
          accounts.length === 0 ? (
            query.trim() ? (
              <StatusMessage
                kind="no-match"
                title={t('accounts.noneFor', { query: query.trim() })}
                description={t('accounts.noneLine')}
                action={
                  <Button size="lg" variant="outline" onClick={() => setQuery('')}>
                    {t('accounts.clear')}
                  </Button>
                }
              />
            ) : (
              <StatusMessage icon={Users} title={t('accounts.none')} />
            )
          ) : (
            <Group>
              {accounts.map((account) => (
                <div key={account.id} className="flex flex-col gap-3 py-3 ps-4 pe-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={nameOf(account)} size="nav" />
                    <div className="flex min-w-0 flex-col gap-0.5 leading-natural">
                      <span className="truncate font-semibold">{nameOf(account)}</span>
                      {account.name.trim() ? (
                        <span className="truncate text-sm leading-natural text-muted-foreground">
                          {account.email}
                        </span>
                      ) : null}
                      <span className="text-footnote text-muted-foreground">
                        {t('accounts.joined', { date: dateSaid(account.joinedAt, locale) })} ·{' '}
                        {account.lastSignInAt
                          ? t('accounts.lastSeen', {
                              date: daySaid(account.lastSignInAt, locale, now, false),
                            })
                          : t('accounts.never')}
                      </span>
                    </div>
                  </div>
                  <Choice
                    look="chips"
                    label={t('accounts.role', { name: nameOf(account) })}
                    value={account.role}
                    options={ROLES.map((role) => ({
                      value: role,
                      label: t(`accounts.roles.${role}`),
                    }))}
                    onChange={(role) => choose(account, role)}
                  />
                </div>
              ))}
            </Group>
          )
        }
      </LoadedState>
      <ConfirmDialog
        open={demoting !== null}
        onOpenChange={(open) => {
          if (!open) setDemoting(null)
        }}
        title={t('accounts.demoteTitle')}
        body={t('accounts.demoteBody', {
          name: demoting ? nameOf(demoting.account) : '',
          role: demoting ? t(`accounts.roles.${demoting.role}`) : '',
        })}
        action={t('accounts.demote')}
        onConfirm={() => {
          if (demoting) setRole(demoting.account, demoting.role)
          setDemoting(null)
        }}
      />
    </div>
  )
}
