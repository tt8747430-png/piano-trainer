import { Trash2, LogOut } from 'lucide-react'
import { ItemPicture } from '@piano/ui/music'
import { useParams } from '@tanstack/react-router'
import { pathTo, up, useLeaveDeleted } from '@/shared/lib'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { groupsFailure, groupTile, useGroupsData } from '@/features/share'
import {
  GROUP_NAME_MAX,
  type GroupMember,
  type LearnerGroup,
  type SharedPlaylist,
} from '@/shared/api/groups'
import type { NetResult } from '@/shared/api/network'
import { useGroups } from '@/shared/lib/groups'
import { confirm, Group, ScreenHeader, Field, ActionMenu, Skeleton, StatusMessage } from '@piano/ui'
import { GroupMembers } from './GroupMembers'
import { GroupsState, ToYourGroups } from './GroupsState'
import { GroupShared } from './GroupShared'
import { InviteCard } from './InviteCard'

export function GroupPage() {
  const { t } = useTranslation('songs')
  const { groupId } = useParams({ from: '/shell/songs/groups/$groupId' })
  const { data, reload, forget } = useGroupsData(({ groups }) =>
    groups.some((each) => each.id === groupId),
  )
  const group = data.kind === 'ready' ? data.groups.find((each) => each.id === groupId) : undefined
  if (data.kind === 'loading') return <GroupLoading />
  if (!group)
    return (
      <div className="flex flex-col gap-6 pb-8">
        <ScreenHeader title={t('groups.title')} back />
        {data.kind === 'ready' ? (
          <StatusMessage kind="missing" title={t('groups.groupGone')} action={<ToYourGroups />} />
        ) : (
          <GroupsState data={data} onRetry={reload} />
        )}
      </div>
    )
  return (
    <GroupView
      group={group}
      shared={data.kind === 'ready' ? data.shared.filter((each) => each.groupId === group.id) : []}
      onChanged={reload}
      onGone={forget}
    />
  )
}

const COLUMNS =
  'flex flex-col gap-8 lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-8 xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] xl:gap-x-12'

function GroupLoading() {
  const { t } = useTranslation('songs')
  const loading = t('groups.loading')
  return (
    <div className="flex flex-col gap-6 pb-8">
      <ScreenHeader title={t('groups.title')} titleStyle="on-page" back />
      <div className={COLUMNS}>
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <Skeleton shape="card" className="size-14 shrink-0" />
            <Skeleton className="h-4 w-36" />
          </div>
          <Group title={t('groups.inviteTitle')} loading={loading} loadingRows={2} />
        </div>
        <div className="flex flex-col gap-6">
          <Group title={t('groups.sharedHere')} loading={loading} loadingRows={3} />
          <Group title={t('groups.membersTitle')} loading={loading} loadingRows={2} />
        </div>
      </div>
    </div>
  )
}

function GroupView({
  group,
  shared,
  onChanged,
  onGone,
}: {
  group: LearnerGroup
  shared: readonly SharedPlaylist[]
  onChanged: () => void
  onGone: () => void
}) {
  const { t } = useTranslation('songs')
  const port = useGroups()
  const leave = useLeaveDeleted()
  const [editing, setEditing] = useState<string | null>(null)
  const [said, setSaid] = useState<string | null>(null)
  const [round, setRound] = useState(0)
  const after = (result: NetResult<unknown>) => {
    setSaid(result.ok ? null : t(groupsFailure(result.reason)))
    onChanged()
    setRound((was) => was + 1)
  }
  const done = async () => {
    const name = editing?.trim()
    if (!name || name === group.name) return setEditing(null)
    const renamed = await port.rename(group.id, name)
    if (renamed.ok) setEditing(null)
    after(renamed)
  }
  const remove = async (member: GroupMember) => {
    const yes = await confirm({
      title: t('groups.removeTitle', { name: member.name || t('groups.member') }),
      body: t('groups.removeBody'),
      action: t('groups.remove'),
    })
    if (yes) after(await port.removeMember(group.id, member.userId))
  }
  const goFrom = async (way: 'delete' | 'leave') => {
    const yes = await confirm({
      title: t(`groups.${way}Title`, { name: group.name }),
      body:
        way === 'leave' && shared.some((each) => each.mine)
          ? t('groups.leaveSharedBody')
          : t(`groups.${way}Body`),
      action: t(`groups.${way}`),
    })
    if (!yes) return
    const gone = await (way === 'delete' ? port.remove(group.id) : port.leave(group.id))
    if (!gone.ok) return after(gone)
    onGone()
    void leave(
      [pathTo('/songs/groups/$groupId', { groupId: group.id })],
      up({ to: '/songs/groups' }),
    )
  }
  return (
    <div className="flex flex-col gap-6 pb-8">
      <ScreenHeader
        title={group.name}
        titleStyle="large"
        back
        more={
          editing === null ? (
            <ActionMenu
              actions={[
                group.mine
                  ? {
                      key: 'delete',
                      label: t('groups.delete'),
                      icon: Trash2,
                      destructive: true,
                      onSelect: () => void goFrom('delete'),
                    }
                  : {
                      key: 'leave',
                      label: t('groups.leave'),
                      icon: LogOut,
                      destructive: true,
                      onSelect: () => void goFrom('leave'),
                    },
              ]}
            />
          ) : null
        }
        edit={
          group.mine
            ? {
                editing: editing !== null,
                onEdit: () => setEditing(group.name),
                onDone: () => void done(),
              }
            : undefined
        }
      />
      {said ? <StatusMessage look="line" title={said} /> : null}
      <div className={COLUMNS}>
        <div className="flex flex-col gap-6">
          {editing !== null ? (
            <form
              onSubmit={(event) => {
                event.preventDefault()
                void done()
              }}
              className="card p-4"
            >
              <Field
                holds="name"
                label={t('groups.rename')}
                value={editing}
                maxLength={GROUP_NAME_MAX}
                onChange={setEditing}
              />
            </form>
          ) : null}
          <div className="flex items-center gap-4">
            <ItemPicture picture={{ kind: 'icon', ...groupTile(group) }} size="card" />
            <p className="text-muted-foreground">
              {t('groups.members', { count: group.members })}
              {group.mine ? ` · ${t('groups.owner')}` : ''}
            </p>
          </div>
          <InviteCard group={group} onChanged={after} />
        </div>
        <div className="flex flex-col gap-6">
          <GroupShared shared={shared} onChanged={onChanged} />
          <GroupMembers key={round} group={group} onAsk={(member) => void remove(member)} />
        </div>
      </div>
    </div>
  )
}
