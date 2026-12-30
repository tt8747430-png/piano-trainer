import { UserRound } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { PlaylistShare } from '@/shared/api/groups'
import { useGroups } from '@/shared/lib/groups'
import { Checkbox, Picker, Group, Sheet, StatusMessage, Button } from '@piano/ui'
import { useGroupsData } from '../model/use-groups-data'

type Choice = Readonly<Record<string, 'view' | 'edit' | null>>

export function SharePlaylistSheet({
  open,
  onOpenChange,
  playlist,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  playlist: PlaylistShare
}) {
  const { t } = useTranslation(['songs', 'common'])
  const port = useGroups()
  const { data } = useGroupsData()
  const [changed, setChanged] = useState<Choice>({})
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const change = (next: boolean) => {
    setChanged({})
    setProblem(null)
    onOpenChange(next)
  }
  const shared: Choice =
    data.kind === 'ready'
      ? Object.fromEntries(
          data.shared
            .filter((each) => each.mine && each.playlistKey === playlist.playlistKey)
            .map((each) => [each.groupId, each.canEdit ? 'edit' : 'view'] as const),
        )
      : {}
  const chosen = (id: string) => (id in changed ? changed[id] : (shared[id] ?? null))
  const offered = data.kind === 'ready' && data.groups.length > 0
  const changes = Object.entries(changed).filter(
    ([groupId, choice]) => choice !== (shared[groupId] ?? null),
  )
  const save = async () => {
    setBusy(true)
    const results = await Promise.all(
      changes.map(([groupId, choice]) =>
        choice
          ? port.share(groupId, playlist, choice === 'edit')
          : port.unshare(groupId, playlist.playlistKey),
      ),
    )
    setBusy(false)
    const failed = results.find((result) => !result.ok)
    if (failed && !failed.ok)
      setProblem(t(failed.reason === 'offline' ? 'groups.offline' : 'groups.failed'))
    else change(false)
  }
  return (
    <Sheet
      laptop="popover"
      open={open}
      onOpenChange={change}
      title={t('groups.share')}
      dismiss={offered ? 'cancel' : 'done'}
      footer={
        offered ? (
          <Button
            wide
            waiting={busy}
            reason={changes.length === 0 ? t('common:notYet.change') : undefined}
            onClick={() => void save()}
          >
            {t('groups.save')}
          </Button>
        ) : null
      }
    >
      {data.kind === 'guest' ? (
        <StatusMessage
          icon={UserRound}
          title={t('groups.guestTitle')}
          description={t('groups.guestLine')}
          action={
            <Button size="large" render={<Link to="/account/sign-in" />}>
              {t('groups.signIn')}
            </Button>
          }
        />
      ) : data.kind === 'loading' ? (
        <Group loading={t('groups.loading')} loadingRows={2} />
      ) : data.kind === 'failed' ? (
        <StatusMessage
          look="line"
          title={t(data.reason === 'offline' ? 'groups.offline' : 'groups.failed')}
        />
      ) : data.groups.length === 0 ? (
        <p className="text-pretty text-muted-foreground">{t('groups.noneToShare')}</p>
      ) : (
        <Group list label={t('groups.share')}>
          {data.groups.map((group) => {
            const choice = chosen(group.id)
            return (
              <li key={group.id} className="flex min-h-14 items-center gap-3 px-4">
                <label className="flex min-h-11 flex-1 items-center gap-3 font-medium">
                  <Checkbox
                    checked={choice !== null}
                    onCheckedChange={(on) =>
                      setChanged((was) => ({ ...was, [group.id]: on ? (choice ?? 'view') : null }))
                    }
                  />
                  {group.name}
                </label>
                {choice ? (
                  <Picker<'view' | 'edit'>
                    label={t('groups.access')}
                    look="quiet"
                    value={choice}
                    onChange={(next) => setChanged((was) => ({ ...was, [group.id]: next }))}
                    options={[
                      { value: 'view', label: t('groups.canView') },
                      { value: 'edit', label: t('groups.canEdit') },
                    ]}
                  />
                ) : null}
              </li>
            )
          })}
        </Group>
      )}
      {problem ? <StatusMessage look="line" title={problem} /> : null}
    </Sheet>
  )
}
