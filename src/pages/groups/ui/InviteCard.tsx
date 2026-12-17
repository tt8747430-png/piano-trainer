import { Link2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { LearnerGroup } from '@/shared/api/groups'
import { type AppPath, shareLink } from '@/shared/lib'
import { useGroups } from '@/shared/lib/groups'
import { Group, Row } from '@/shared/ui'

const JOIN_PATH: AppPath = '/songs/groups/join'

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
  const invite = async () => {
    const shared = await shareLink({
      title: t('groups.joinTitle', { name: group.name }),
      path: `${JOIN_PATH}?code=${group.inviteCode}`,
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
        detail={t(group.inviteOpen ? 'groups.inviteLine' : 'groups.inviteOff')}
        disabled={!group.inviteOpen}
        onClick={() => void invite()}
      />
      {group.mine ? (
        <Row
          as="switch"
          title={t('groups.linkOn')}
          checked={group.inviteOpen}
          onCheckedChange={(open) =>
            void port.setInviteOpen(group.id, open).then((r) => onChanged(r.ok))
          }
        />
      ) : null}
    </Group>
  )
}
