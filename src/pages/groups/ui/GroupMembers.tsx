import { Ellipsis } from 'lucide-react'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import type { GroupMember, LearnerGroup } from '@/shared/api/groups'
import { createVisitMemory, useLoaded } from '@/shared/lib'
import { useGroups } from '@/shared/lib/groups'
import { ActionMenu, Group, LoadingRows } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'

export interface MemberAsk {
  readonly kind: 'remove'
  readonly member: GroupMember
}

const ordered = (members: readonly GroupMember[]) =>
  [...members].sort((a, b) => Number(b.owner) - Number(a.owner) || Number(b.me) - Number(a.me))

const VISITS = createVisitMemory<readonly GroupMember[]>()

export function GroupMembers({
  group,
  onAsk,
}: {
  group: LearnerGroup
  onAsk: (member: GroupMember) => void
}) {
  const { t } = useTranslation('songs')
  const port = useGroups()
  const { loaded: read, reload } = useLoaded(
    useCallback(() => port.members(group.id), [port, group.id]),
    { memory: VISITS, source: port, name: group.id },
  )
  const count = read.kind === 'ready' ? read.value.length : group.members
  return (
    <Group title={t('groups.membersCount', { count })}>
      {read.kind === 'loading' ? (
        <LoadingRows label={t('groups.loading')} rows={Math.max(1, group.members)} />
      ) : read.kind === 'failed' ? (
        <div className="flex flex-wrap items-center gap-3 px-4 py-3">
          <p role="alert" className="flex-1 text-muted-foreground">
            {t(read.reason === 'offline' ? 'groups.offline' : 'groups.membersFailed')}
          </p>
          <Button variant="outline" onClick={reload}>
            {t('groups.retry')}
          </Button>
        </div>
      ) : (
        <ul className="flex flex-col">
          {ordered(read.value).map((member) => {
            const name = member.name.trim() || t('groups.member')
            return (
              <li key={member.userId} className="flex min-h-16 items-center gap-3 px-4 py-2">
                <span
                  aria-hidden
                  className="grid size-10 shrink-0 place-items-center rounded-control bg-tint-yellow font-display text-lg font-semibold text-tint-yellow-text"
                >
                  {(Array.from(name)[0] ?? '?').toLocaleUpperCase()}
                </span>
                <span className="min-w-0 flex-1 truncate font-medium">
                  {name}
                  {member.me ? (
                    <span className="ms-1.5 font-normal text-muted-foreground">
                      {t('groups.youMarked')}
                    </span>
                  ) : null}
                </span>
                {member.owner ? (
                  <span className="rounded-control bg-muted px-2.5 py-0.5 text-sm text-muted-foreground">
                    {t('groups.owner')}
                  </span>
                ) : null}
                {group.mine && !member.owner ? (
                  <ActionMenu
                    label={t('groups.moreFor', { name })}
                    align="end"
                    trigger={<Ellipsis aria-hidden />}
                    render={
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={t('groups.moreFor', { name })}
                      />
                    }
                    actions={[
                      {
                        key: 'remove',
                        label: t('groups.remove'),
                        destructive: true,
                        onSelect: () => onAsk(member),
                      },
                    ]}
                  />
                ) : null}
              </li>
            )
          })}
        </ul>
      )}
    </Group>
  )
}
