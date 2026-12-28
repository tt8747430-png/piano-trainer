import { InitialMark } from '@piano/ui'
import { useListFormat } from '@piano/ui/lib'
import type { Group as AdminGroup, AdminAccount } from '@/shared/api/admin'
import { Link, useNavigate } from '@tanstack/react-router'
import { Ellipsis, Users } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { FeatureSwitch, Group as LearnerGroup } from '@/shared/api/admin'
import { createVisitMemory, useLoaded } from '@/shared/lib'
import { useAdmin } from '@/shared/lib/admin'
import {
  ActionMenu,
  AddRow,
  ConfirmDialog,
  Group,
  NewMenu,
  NewSheet,
  Row,
  Said,
  ShowAll,
} from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { SettingsScreen } from '@/widgets/settings-screen'
import { useChangeProblem } from '../model/use-change-problem'
import { nameOf } from '../model/name-of'
import { FailureLine, LoadedState } from './LoadedState'

const VISITS = createVisitMemory<{
  groups: readonly AdminGroup[]
  accounts: readonly AdminAccount[]
  switches: readonly FeatureSwitch[]
}>()

function useGroupsData() {
  const admin = useAdmin()
  const load = useCallback(async () => {
    const [groups, accounts, switches] = await Promise.all([
      admin.groups(),
      admin.accounts(''),
      admin.switches(),
    ])
    if (!groups.ok) return groups
    if (!accounts.ok) return accounts
    if (!switches.ok) return switches
    return {
      ok: true as const,
      value: { groups: groups.value, accounts: accounts.value, switches: switches.value },
    }
  }, [admin])
  return useLoaded(load, { memory: VISITS, source: admin })
}

const FOLDED = 5

export function GroupsTab() {
  const { t } = useTranslation('admin')
  const admin = useAdmin()
  const { loaded, reload } = useGroupsData()
  const { problem, after } = useChangeProblem(reload)
  const [naming, setNaming] = useState<string | null>(null)
  const create = () => {
    const name = (naming ?? '').trim()
    if (!name) return
    void admin.createGroup(name).then((result) => {
      if (result.ok) setNaming(null)
      after(result)
    })
  }
  return (
    <SettingsScreen
      title={t('sections.groups')}
      actions={
        loaded.kind === 'ready' && loaded.value.groups.length > 0 ? (
          <NewMenu
            label={t('groups.new')}
            actions={[{ key: 'new', label: t('groups.new'), onSelect: () => setNaming('') }]}
          />
        ) : null
      }
    >
      {problem ? <FailureLine reason={problem} /> : null}
      <LoadedState loaded={loaded} reload={reload}>
        {({ groups, accounts }) =>
          groups.length === 0 ? (
            <Said
              icon={Users}
              title={t('groups.none')}
              description={t('groups.noneLine')}
              primary
              action={<Button onClick={() => setNaming('')}>{t('groups.new')}</Button>}
            />
          ) : (
            <Group>
              {groups.map((group) => {
                const faces = group.members
                  .map((id) => accounts.find((account) => account.id === id))
                  .filter((account) => account !== undefined)
                  .slice(0, 3)
                return (
                  <Row
                    key={group.id}
                    as="link"
                    title={group.name}
                    detail={t('groups.members', { count: group.members.length })}
                    mark={
                      <span aria-hidden className="flex w-21 shrink-0">
                        {faces.map((account) => (
                          <InitialMark key={account.id} name={nameOf(account)} size="stack" />
                        ))}
                      </span>
                    }
                    render={<Link to="/admin/groups/$group" params={{ group: group.id }} />}
                  />
                )
              })}
            </Group>
          )
        }
      </LoadedState>
      <NewSheet
        open={naming !== null}
        onOpenChange={(open) => setNaming(open ? '' : null)}
        title={t('groups.new')}
        nameLabel={t('groups.name')}
        name={naming ?? ''}
        maxLength={80}
        onName={setNaming}
        createLabel={t('groups.add')}
        onCreate={create}
      />
    </SettingsScreen>
  )
}

const flagsOf = (group: LearnerGroup, switches: readonly FeatureSwitch[]) =>
  switches.filter((each) => each.state === 'groups' && each.groups.includes(group.id))

export function AdminGroupPage({ id }: { id: string }) {
  const { t } = useTranslation('admin')
  const list = useListFormat()
  const admin = useAdmin()
  const { loaded, reload } = useGroupsData()
  const { problem, after } = useChangeProblem(reload)
  const [deleting, setDeleting] = useState(false)
  const [all, setAll] = useState(false)
  const navigate = useNavigate()
  const group =
    loaded.kind === 'ready' ? loaded.value.groups.find((each) => each.id === id) : undefined
  return (
    <SettingsScreen title={group?.name ?? t('sections.groups')}>
      {problem ? <FailureLine reason={problem} /> : null}
      <LoadedState loaded={loaded} reload={reload}>
        {({ accounts, switches }) => {
          if (!group) return <p className="px-4 text-muted-foreground">{t('groups.gone')}</p>
          const members = accounts.filter((account) => group.members.includes(account.id))
          const others = accounts.filter((account) => !group.members.includes(account.id))
          const flags = flagsOf(group, switches)
          return (
            <>
              <Group title={t('groups.membersTitle', { count: members.length })}>
                {(all ? members : members.slice(0, FOLDED)).map((account) => (
                  <div
                    key={account.id}
                    className="flex min-h-15 items-center gap-4 py-1.5 ps-4 pe-1"
                  >
                    <InitialMark name={nameOf(account)} size="row" />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5 leading-natural">
                      <span className="truncate">{nameOf(account)}</span>
                      <span className="truncate text-sm leading-natural text-muted-foreground">
                        {account.email}
                      </span>
                    </span>
                    <ActionMenu
                      label={t('groups.moreFor', { name: nameOf(account) })}
                      align="end"
                      trigger={<Ellipsis aria-hidden />}
                      render={
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-muted-foreground"
                          aria-label={t('groups.moreFor', { name: nameOf(account) })}
                        />
                      }
                      actions={[
                        {
                          key: 'remove',
                          label: t('groups.remove'),
                          destructive: true,
                          onSelect: () =>
                            void admin.setMember(group.id, account.id, false).then(after),
                        },
                      ]}
                    />
                  </div>
                ))}
                <AddRow
                  label={t('groups.addMember')}
                  title={t('groups.addMember')}
                  nameLabel={t('groups.nameOrEmail')}
                  createLabel={t('groups.addMember')}
                  failed={t('groups.noAccount')}
                  found={[
                    {
                      title: t('sections.accounts'),
                      icon: Users,
                      typed: true,
                      items: others.map((account) => ({
                        key: account.id,
                        title: nameOf(account),
                        detail: account.email,
                      })),
                    },
                  ]}
                  onPick={(userId) => void admin.setMember(group.id, userId, true).then(after)}
                  onCreate={async (typed) => {
                    const wanted = typed.toLowerCase()
                    const found = others.find(
                      (account) =>
                        account.email.toLowerCase() === wanted ||
                        nameOf(account).toLowerCase() === wanted,
                    )
                    if (!found) return false
                    const result = await admin.setMember(group.id, found.id, true)
                    after(result)
                    return result.ok
                  }}
                />
              </Group>
              {!all && members.length > FOLDED ? (
                <ShowAll
                  label={t('groups.showAll', { count: members.length })}
                  onClick={() => setAll(true)}
                />
              ) : null}
              <Group title={t('sections.flags')}>
                <p
                  className={
                    flags.length > 0
                      ? 'flex min-h-12 items-center py-1.5 ps-4 pe-3'
                      : 'flex min-h-12 items-center py-1.5 ps-4 pe-3 text-muted-foreground'
                  }
                >
                  {flags.length > 0 ? list(flags.map((each) => each.label)) : t('groups.noFlags')}
                </p>
              </Group>
              <Group>
                <Row title={t('groups.delete')} tone="danger" onClick={() => setDeleting(true)} />
              </Group>
            </>
          )
        }}
      </LoadedState>
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={t('groups.deleteTitle', { name: group?.name ?? '' })}
        body={t('groups.deleteBody')}
        action={t('groups.confirm')}
        onConfirm={() => {
          if (group)
            void admin.deleteGroup(group.id).then((result) => {
              after(result)
              if (result.ok)
                void navigate({
                  to: '/admin/$section',
                  params: { section: 'groups' },
                  replace: true,
                })
            })
          setDeleting(false)
        }}
      />
    </SettingsScreen>
  )
}
