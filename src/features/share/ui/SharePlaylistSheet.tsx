import { UserRound } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { PlaylistShare } from '@/shared/api/groups'
import { useGroups } from '@/shared/lib/groups'
import { ButtonLink, Picker, Group, Problem, Sheet, SheetContent, StatusMessage } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { Checkbox } from '@piano/ui/primitives/checkbox'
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
  return (
    <Sheet laptop="popover" open={open} onOpenChange={onOpenChange}>
      {open ? <ShareForm playlist={playlist} onDone={() => onOpenChange(false)} /> : null}
    </Sheet>
  )
}

function ShareForm({ playlist, onDone }: { playlist: PlaylistShare; onDone: () => void }) {
  const { t } = useTranslation('songs')
  const port = useGroups()
  const { data } = useGroupsData()
  const [changed, setChanged] = useState<Choice>({})
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const shared: Choice =
    data.kind === 'ready'
      ? Object.fromEntries(
          data.shared
            .filter((each) => each.mine && each.playlistKey === playlist.playlistKey)
            .map((each) => [each.groupId, each.canEdit ? 'edit' : 'view'] as const),
        )
      : {}
  const chosen = (id: string) => (id in changed ? changed[id] : (shared[id] ?? null))
  const done = async () => {
    setBusy(true)
    const writes = Object.entries(changed).flatMap(([groupId, choice]) =>
      choice === (shared[groupId] ?? null)
        ? []
        : [
            choice
              ? port.share(groupId, playlist, choice === 'edit')
              : port.unshare(groupId, playlist.playlistKey),
          ],
    )
    const results = await Promise.all(writes)
    setBusy(false)
    const failed = results.find((result) => !result.ok)
    if (failed && !failed.ok)
      setProblem(t(failed.reason === 'offline' ? 'groups.offline' : 'groups.failed'))
    else onDone()
  }
  return (
    <SheetContent
      title={t('groups.share')}
      footer={
        data.kind === 'ready' && data.groups.length > 0 ? (
          <Button size="lg" className="w-full" disabled={busy} onClick={() => void done()}>
            {t('groups.done')}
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
            <ButtonLink size="lg" render={<Link to="/account/sign-in" />}>
              {t('groups.signIn')}
            </ButtonLink>
          }
        />
      ) : data.kind === 'loading' ? (
        <Group loading={t('groups.loading')} loadingRows={2} />
      ) : data.kind === 'failed' ? (
        <Problem>{t(data.reason === 'offline' ? 'groups.offline' : 'groups.failed')}</Problem>
      ) : data.groups.length === 0 ? (
        <p className="text-pretty text-muted-foreground">{t('groups.noneToShare')}</p>
      ) : (
        <ul className="flex flex-col rows-hairline card">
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
                    look="bare"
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
        </ul>
      )}
      {problem ? <Problem>{problem}</Problem> : null}
    </SheetContent>
  )
}
