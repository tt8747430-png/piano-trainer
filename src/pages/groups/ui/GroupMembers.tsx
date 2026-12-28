import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import type { GroupMember, LearnerGroup } from '@/shared/api/groups'
import { createVisitMemory, useLoaded } from '@/shared/lib'
import { useGroups } from '@/shared/lib/groups'
import { ActionMenu, Avatar, Badge, Button, Group, Row } from '@piano/ui'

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
    <Group
      list={read.kind === 'ready'}
      title={t('groups.membersCount', { count })}
      loading={read.kind === 'loading' ? t('groups.loading') : undefined}
      loadingRows={Math.max(1, group.members)}
    >
      {read.kind === 'failed' ? (
        <div className="flex flex-wrap items-center gap-3 px-4 py-3">
          <p role="alert" className="flex-1 text-muted-foreground">
            {t(read.reason === 'offline' ? 'groups.offline' : 'groups.membersFailed')}
          </p>
          <Button tone="outline" onClick={reload}>
            {t('groups.retry')}
          </Button>
        </div>
      ) : read.kind === 'ready' ? (
        ordered(read.value).map((member) => {
          const name = member.name.trim() || t('groups.member')
          return (
            <li key={member.userId}>
              <Row
                as="static"
                size="place"
                title={
                  <>
                    {name}
                    {member.me ? (
                      <span className="ms-1.5 font-normal text-muted-foreground">
                        {t('groups.youMarked')}
                      </span>
                    ) : null}
                  </>
                }
                lead={<Avatar name={name} size="byline" />}
                trailing={member.owner ? <Badge>{t('groups.owner')}</Badge> : null}
                controls={
                  group.mine && !member.owner ? (
                    <ActionMenu
                      on="row"
                      label={t('groups.moreFor', { name })}
                      actions={[
                        {
                          key: 'remove',
                          label: t('groups.remove'),
                          destructive: true,
                          onSelect: () => onAsk(member),
                        },
                      ]}
                    />
                  ) : undefined
                }
              />
            </li>
          )
        })
      ) : null}
    </Group>
  )
}
