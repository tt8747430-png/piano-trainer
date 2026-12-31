import {
  Avatar,
  StatusMessage,
  ActionMenu,
  AddItemDialog,
  confirm,
  Group,
  Row,
  askName,
  Button,
} from '@piano/ui'
import { useListFormat } from '@piano/ui/lib'
import type { Group as AdminGroup, AdminAccount } from '@/shared/api/admin'
import { Link, useNavigate } from '@tanstack/react-router'
import { Plus, Users } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { FeatureSwitch, Group as LearnerGroup } from '@/shared/api/admin'
import { createVisitMemory, useLoaded } from '@/shared/lib'
import { useAdmin } from '@/shared/lib/admin'
import { SettingsScreen } from '@/widgets/settings-screen'
import { useChangeProblem } from '../model/use-change-problem'
import { emailUnder, nameOf } from '../model/name-of'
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
  const create = () =>
    askName({
      title: t('groups.new'),
      label: t('groups.name'),
      action: t('groups.add'),
      maxLength: 80,
      save: async (name) => {
        const made = await admin.createGroup(name)
        if (made.ok) after(made)
        return made.ok ? null : t(made.reason)
      },
    })
  return (
    <SettingsScreen
      title={t('sections.groups')}
      actions={
        loaded.kind === 'ready' && loaded.value.groups.length > 0 ? (
          <ActionMenu
            label={t('groups.new')}
            icon={Plus}
            tone="primary"
            actions={[{ key: 'new', label: t('groups.new'), onSelect: create }]}
          />
        ) : null
      }
    >
      {problem ? <FailureLine reason={problem} /> : null}
      <LoadedState loaded={loaded} reload={reload}>
        {({ groups, accounts }) =>
          groups.length === 0 ? (
            <StatusMessage
              icon={Users}
              title={t('groups.none')}
              description={t('groups.noneLine')}
              action={
                <Button onClick={create} size="large">
                  {t('groups.new')}
                </Button>
              }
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
                        {faces.length === 0 ? <Avatar name={null} size="medium" /> : null}
                        {faces.map((account) => (
                          <Avatar
                            key={account.id}
                            name={nameOf(account)}
                            size="medium"
                            className="-me-1.5 ring-2 ring-card"
                          />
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
  const askToDelete = async () => {
    const yes = await confirm({
      title: t('groups.deleteTitle', { name: group?.name ?? '' }),
      body: t('groups.deleteBody'),
      action: t('groups.confirm'),
    })
    if (yes) {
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
    }
  }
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
              <Group
                title={t('groups.membersTitle', { count: members.length })}
                more={
                  !all && members.length > FOLDED
                    ? {
                        label: t('groups.showAll', { count: members.length }),
                        onClick: () => setAll(true),
                      }
                    : undefined
                }
              >
                {(all ? members : members.slice(0, FOLDED)).map((account) => (
                  <Row
                    key={account.id}
                    as="static"
                    title={nameOf(account)}
                    detail={emailUnder(account)}
                    lead={<Avatar name={nameOf(account)} size="medium" />}
                    controls={
                      <ActionMenu
                        label={t('groups.moreFor', { name: nameOf(account) })}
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
                    }
                  />
                ))}
                <AddItemDialog
                  button={<Row tone="link" icon={Plus} title={t('groups.addMember')} />}
                  title={t('groups.addMember')}
                  nameLabel={t('groups.nameOrEmail')}
                  createLabel={t('groups.addMember')}
                  found={{
                    groups: [
                      {
                        title: t('sections.accounts'),
                        icon: Users,
                        typed: true,
                        items: others.map((account) => ({
                          key: account.id,
                          title: nameOf(account),
                          detail: emailUnder(account),
                        })),
                      },
                    ],
                    onPick: (userId) => void admin.setMember(group.id, userId, true).then(after),
                  }}
                  save={async (typed) => {
                    const wanted = typed.toLowerCase()
                    const found = others.find(
                      (account) =>
                        account.email.toLowerCase() === wanted ||
                        nameOf(account).toLowerCase() === wanted,
                    )
                    if (!found) return t('groups.noAccount')
                    const result = await admin.setMember(group.id, found.id, true)
                    if (result.ok) after(result)
                    return result.ok ? null : t(result.reason)
                  }}
                />
              </Group>
              <Group title={t('sections.flags')}>
                <Row
                  as="static"
                  title={
                    flags.length > 0 ? list(flags.map((each) => each.label)) : t('groups.noFlags')
                  }
                />
              </Group>
              <Group>
                <Row
                  title={t('groups.delete')}
                  tone="destructive"
                  onClick={() => void askToDelete()}
                />
              </Group>
            </>
          )
        }}
      </LoadedState>
    </SettingsScreen>
  )
}
