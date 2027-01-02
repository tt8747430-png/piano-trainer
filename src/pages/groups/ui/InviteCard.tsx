import { Link2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { LearnerGroup } from '@/shared/api/groups'
import { invitePath, useShareLink } from '@/features/share'
import type { NetResult } from '@/shared/api/network'
import { createInTurn } from '@/shared/lib'
import { useGroups } from '@/shared/lib/groups'
import { Group, Row } from '@piano/ui'

export function InviteCard({
  group,
  onChanged,
}: {
  group: LearnerGroup
  onChanged: (result: NetResult<void>) => void
}) {
  const { t } = useTranslation('songs')
  const port = useGroups()
  const shareLink = useShareLink()
  const [inTurn] = useState(createInTurn)
  const [asked, setAsked] = useState<boolean | null>(null)
  const open = asked ?? group.inviteOpen
  const canInvite = open && group.inviteOpen
  const turn = async (next: boolean) => {
    setAsked(next)
    const turned = await inTurn(() => port.setInviteOpen(group.id, next))
    if (!turned.ok) setAsked((was) => (was === next ? null : was))
    onChanged(turned)
  }
  const invite = () =>
    shareLink({
      title: t('groups.joinTitle', { name: group.name }),
      path: invitePath(group.inviteCode),
    })
  return (
    <Group title={t('groups.inviteTitle')}>
      <Row
        icon={Link2}
        paint="sky"
        title={t('groups.invite')}
        detail={t(canInvite ? 'groups.inviteLine' : 'groups.inviteOff')}
        disabled={!canInvite}
        onClick={() => void invite()}
      />
      {group.mine ? (
        <Row
          as="switch"
          title={t('groups.linkOn')}
          checked={open}
          onCheckedChange={(next) => void turn(next)}
        />
      ) : null}
    </Group>
  )
}
