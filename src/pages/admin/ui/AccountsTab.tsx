import { Avatar, StatusMessage, Choice, confirm, Group, SearchBox, Button } from '@piano/ui'
import { useLocale } from '@piano/ui/lib'
import { Users } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { AdminAccount } from '@/shared/api/admin'
import type { AccountRole } from '@/shared/api/auth'
import { useAccount } from '@/shared/lib/account'
import { useAdmin } from '@/shared/lib/admin'
import { useChangeProblem } from '../model/use-change-problem'
import { FailureLine, LoadedState } from './LoadedState'
import { createInTurn, createVisitMemory, dateSaid, daySaid, useLoaded, useNow } from '@/shared/lib'
import { nameOf } from '../model/name-of'

const VISITS = createVisitMemory<readonly AdminAccount[]>()

const ROLES = ['learner', 'editor', 'admin'] as const satisfies readonly AccountRole[]

export function AccountsTab() {
  const { t } = useTranslation(['admin', 'common'])
  const locale = useLocale()
  const now = useNow()
  const admin = useAdmin()
  const { account: me } = useAccount()
  const [query, setQuery] = useState('')
  const [asked, setAsked] = useState('')
  useEffect(() => {
    const timer = setTimeout(() => setAsked(query), 300)
    return () => clearTimeout(timer)
  }, [query])
  const load = useCallback(() => admin.accounts(asked), [admin, asked])
  const { loaded, answered, reload } = useLoaded(load, {
    memory: VISITS,
    source: admin,
    name: asked,
  })
  const { problem, after } = useChangeProblem(reload)
  const [inTurn] = useState(createInTurn)
  const searching = query !== asked || !answered
  const noneYet = searching && loaded.kind === 'ready' && loaded.value.length === 0
  const setRole = (account: AdminAccount, role: AccountRole) =>
    void inTurn(() => admin.setRole(account.id, role)).then(after)
  const choose = async (account: AdminAccount, role: AccountRole) => {
    const demotes = account.role === 'admin' && role !== 'admin'
    const yes =
      !demotes ||
      (await confirm({
        title: t('accounts.demoteTitle'),
        body: t('accounts.demoteBody', {
          name: nameOf(account),
          role: t(`accounts.roles.${role}`),
        }),
        action: t('accounts.demote'),
      }))
    if (yes) setRole(account, role)
  }
  return (
    <div className="flex flex-col gap-3">
      <SearchBox value={query} onChange={setQuery} label={t('accounts.search')} />
      {problem ? <FailureLine reason={problem} /> : null}
      <LoadedState loaded={noneYet ? { kind: 'loading' } : loaded} reload={reload}>
        {(accounts) =>
          accounts.length === 0 ? (
            asked.trim() ? (
              <StatusMessage
                kind="no-match"
                title={t('accounts.noneFor', { query: asked.trim() })}
                description={t('accounts.noneLine')}
                action={
                  <Button tone="outline" onClick={() => setQuery('')} size="large">
                    {t('common:clearSearch')}
                  </Button>
                }
              />
            ) : (
              <StatusMessage icon={Users} title={t('accounts.none')} />
            )
          ) : (
            <Group>
              {accounts.map((account) => (
                <div key={account.id} className="flex flex-col gap-3 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={nameOf(account)} size="medium" />
                    <div className="flex min-w-0 flex-col gap-1 leading-tight">
                      <span className="truncate font-semibold">{nameOf(account)}</span>
                      {account.name.trim() ? (
                        <span className="truncate text-sm leading-tight text-muted-foreground">
                          {account.email}
                        </span>
                      ) : null}
                      <span className="text-sm text-muted-foreground">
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
                    label={t('accounts.role', { name: nameOf(account) })}
                    value={account.role}
                    reason={account.id === me?.id ? t('accounts.ownRole') : undefined}
                    options={ROLES.map((role) => ({
                      value: role,
                      label: t(`accounts.roles.${role}`),
                    }))}
                    onChange={(role) => void choose(account, role)}
                  />
                </div>
              ))}
            </Group>
          )
        }
      </LoadedState>
    </div>
  )
}
