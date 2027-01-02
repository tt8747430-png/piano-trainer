import { Link2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { LearnerGroup } from '@/shared/api/groups'
import { invitePath } from '@/features/share'
import { createInTurn, shareLink } from '@/shared/lib'
import { useGroups } from '@/shared/lib/groups'
import { Group, Row } from '@piano/ui'

export function InviteCard({
  group,
  onSaid,
  onChanged,
}: {
  group: LearnerGroup
  onSaid: (said: string | null) => void
  onChanged: (ok: boolean) => void
}) {
  const { t } = useTranslation('songs')
  const port = useGroups()
  const [inTurn] = useState(createInTurn)
  const [asked, setAsked] = useState<boolean | null>(null)
  const open = asked ?? group.inviteOpen
  const canInvite = open && group.inviteOpen
  const turn = async (next: boolean) => {
    setAsked(next)
    const { ok } = await inTurn(() => port.setInviteOpen(group.id, next))
    if (!ok) setAsked((was) => (was === next ? null : was))
    onChanged(ok)
  }
  const invite = async () => {
    const shared = await shareLink({
      title: t('groups.joinTitle', { name: group.name }),
      path: invitePath(group.inviteCode),
    })
    onSaid(
      shared === 'copied' ? t('groups.copied') : shared === 'failed' ? t('groups.failed') : null,
    )
  }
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
