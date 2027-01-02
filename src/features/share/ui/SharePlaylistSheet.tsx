import { UserRound, Users } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { GROUP_NAME_MAX, type LearnerGroup } from '@/shared/api/groups'
import type { NetFailure } from '@/shared/api/network'
import { useGroups } from '@/shared/lib/groups'
import { Field, Picker, Group, Row, Sheet, StatusMessage, Button } from '@piano/ui'
import { groupsFailure } from '../model/groups-failure'
import { songsKeptFor, type PlaylistNow } from '../model/playlist-share'
import { sharesInTurn } from '../model/share-writes'
import { useGroupsData } from '../model/use-groups-data'

type Choice = Readonly<Record<string, 'view' | 'edit' | null>>

export function SharePlaylistSheet({
  open,
  onOpenChange,
  playlist,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  playlist: PlaylistNow
}) {
  const { t } = useTranslation(['songs', 'common'])
  const port = useGroups()
  const { data, reload } = useGroupsData()
  const [changed, setChanged] = useState<Choice>({})
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [made, setMade] = useState<readonly LearnerGroup[]>([])
  const [name, setName] = useState<string | null>(null)
  const change = (next: boolean) => {
    setChanged({})
    setProblem(null)
    setName(null)
    onOpenChange(next)
  }
  const online =
    data.kind === 'ready'
      ? data.shared.filter((each) => each.mine && each.playlistKey === playlist.playlistKey)
      : []
  const shared: Choice = Object.fromEntries(
    online.map((each) => [each.groupId, each.canEdit ? 'edit' : 'view'] as const),
  )
  const chosen = (id: string) => (id in changed ? changed[id] : (shared[id] ?? null))
  const groups =
    data.kind === 'ready'
      ? [
          ...data.groups,
          ...made.filter((each) => data.groups.every((group) => group.id !== each.id)),
        ]
      : []
  const offered = groups.length > 0
  const changes = Object.entries(changed).filter(
    ([groupId, choice]) => choice !== (shared[groupId] ?? null),
  )
  const said = (reason: NetFailure) => t(groupsFailure(reason))
  const naming = (next: string | null) => {
    setProblem(null)
    setName(next)
  }
  const create = async () => {
    const wanted = name?.trim() ?? ''
    if (busy || wanted === '') return
    setBusy(true)
    const result = await port.create(wanted)
    setBusy(false)
    if (!result.ok) return setProblem(said(result.reason))
    const group = result.value
    setMade((was) => [...was, group])
    setChanged((was) => ({ ...was, [group.id]: 'view' }))
    naming(null)
    reload()
  }
  if (name !== null)
    return (
      <Sheet
        laptop="popover"
        open={open}
        onOpenChange={change}
        held={busy}
        title={t('groups.new')}
        back={{ label: t('groups.share'), onClick: () => naming(null) }}
        dismiss="cancel"
        footer={
          <Button
            wide
            waiting={busy}
            reason={name.trim() === '' ? t('common:notYet.name') : undefined}
            onClick={() => void create()}
          >
            {t('groups.create')}
          </Button>
        }
      >
        <form
          onSubmit={(event) => {
            event.preventDefault()
            void create()
          }}
        >
          <Field
            label={t('groups.name')}
            value={name}
            onChange={naming}
            placeholder={t('groups.namePlaceholder')}
            maxLength={GROUP_NAME_MAX}
            problem={problem ?? undefined}
            autoFocus
          />
        </form>
      </Sheet>
    )
  const save = async () => {
    setBusy(true)
    const results = await sharesInTurn(port)(() =>
      Promise.all(
        changes.map(([groupId, choice]) =>
          choice
            ? port.share(
                groupId,
                songsKeptFor(
                  playlist,
                  online.find((each) => each.groupId === groupId),
                ),
                choice === 'edit',
              )
            : port.unshare(groupId, playlist.playlistKey),
        ),
      ),
    )
    setBusy(false)
    reload()
    const failed = results.find((result) => !result.ok)
    if (failed && !failed.ok) setProblem(said(failed.reason))
    else change(false)
  }
  return (
    <Sheet
      laptop="popover"
      open={open}
      onOpenChange={change}
      held={busy}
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
        data.reason === 'offline' ? (
          <StatusMessage kind="offline" onRetry={reload} />
        ) : (
          <StatusMessage
            kind="failed"
            title={t('groups.failedTitle')}
            description={t('groups.failedLine')}
            onRetry={reload}
          />
        )
      ) : !offered ? (
        <StatusMessage
          icon={Users}
          title={t('groups.empty')}
          description={t('groups.noneToShare')}
          action={
            <Button size="large" onClick={() => naming('')}>
              {t('groups.new')}
            </Button>
          }
        />
      ) : (
        <Group list label={t('groups.share')}>
          {groups.map((group) => {
            const choice = chosen(group.id)
            return (
              <li key={group.id}>
                <Row
                  as="check"
                  tick="first"
                  title={group.name}
                  checked={choice !== null}
                  onCheckedChange={(on) =>
                    setChanged((was) => ({ ...was, [group.id]: on ? 'view' : null }))
                  }
                  controls={
                    choice ? (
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
                    ) : null
                  }
                />
              </li>
            )
          })}
          <li>
            <Row tone="link" title={t('groups.new')} onClick={() => naming('')} />
          </li>
        </Group>
      )}
      {problem ? <StatusMessage look="line" title={problem} /> : null}
    </Sheet>
  )
}
