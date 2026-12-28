import { Link, useNavigate } from '@tanstack/react-router'
import { Link2, Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { groupTile, NewGroupSheet, useGroupsData } from '@/features/share'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import {
  Group,
  type MenuAction,
  Row,
  BackButton,
  ScreenHeader,
  ActionMenu,
  Button,
} from '@piano/ui'
import { useSharer } from '../model/use-sharer'
import { GroupsState } from './GroupsState'
import { JoinLinkSheet } from './JoinLinkSheet'

type Open = 'new' | 'join' | null

export function GroupsPage() {
  const { t } = useTranslation('songs')
  const navigate = useNavigate()
  const sharer = useSharer()
  const { data, reload } = useGroupsData()
  const [open, setOpen] = useState<Open>(null)
  const signedIn = data.kind !== 'guest'
  const laptop = useMediaQuery(LAPTOP)
  const making: readonly MenuAction[] = [
    { key: 'new', label: t('groups.new'), icon: Plus, onSelect: () => setOpen('new') },
  ]
  const ready = data.kind === 'ready' && data.groups.length > 0
  const sharedWithMe = data.kind === 'ready' ? data.shared.filter((each) => !each.mine) : []
  return (
    <div className="flex w-full flex-col gap-2 pb-8 lg:gap-6">
      <ScreenHeader
        title={t('groups.title')}
        back={<BackButton />}
        tools={
          signedIn ? (
            <>
              {laptop ? (
                <Button tone="outline" onClick={() => setOpen('join')}>
                  {t('groups.joinLink')}
                </Button>
              ) : (
                <Button label={t('groups.joinLink')} icon={Link2} onClick={() => setOpen('join')} />
              )}
              {ready ? (
                <ActionMenu label={t('groups.new')} button="create" actions={making} />
              ) : null}
            </>
          ) : null
        }
      />
      <div className="mx-auto flex w-full max-w-220 flex-col gap-2 lg:gap-6">
        {data.kind === 'loading' ? (
          <Group loading={t('groups.loading')} />
        ) : data.kind !== 'ready' ? (
          <GroupsState data={data} onRetry={reload} />
        ) : data.groups.length === 0 ? (
          <GroupsState
            data={data}
            onRetry={reload}
            actions={
              <>
                <Button tone="quiet" onClick={() => setOpen('join')} size="large">
                  {t('groups.joinLink')}
                </Button>
                <Button onClick={() => setOpen('new')} size="large">
                  {t('groups.new')}
                </Button>
              </>
            }
          />
        ) : (
          <>
            <Group title={t('groups.yourGroups')} info={t('groups.about')}>
              {data.groups.map((group) => {
                const playlists = data.shared.filter((each) => each.groupId === group.id).length
                return (
                  <Row
                    key={group.id}
                    as="link"
                    {...groupTile(group)}
                    title={group.name}
                    detail={[
                      t('groups.members', { count: group.members }),
                      ...(playlists > 0 ? [t('groups.playlists', { count: playlists })] : []),
                    ].join(' · ')}
                    value={group.mine ? t('groups.owner') : undefined}
                    render={<Link to="/songs/groups/$groupId" params={{ groupId: group.id }} />}
                  />
                )
              })}
            </Group>
            {sharedWithMe.length > 0 ? (
              <Group title={t('groups.sharedWithMe')}>
                {sharedWithMe.map((playlist) => (
                  <Row
                    key={playlist.id}
                    as="link"
                    {...groupTile(playlist)}
                    title={playlist.name}
                    detail={[
                      t('playlist.songCount', { count: playlist.songs.length }),
                      sharer(
                        playlist,
                        data.groups.find((each) => each.id === playlist.groupId)?.name ?? '',
                      ),
                    ].join(' · ')}
                    render={
                      <Link
                        to="/songs/shared-playlists/$sharedId"
                        params={{ sharedId: playlist.id }}
                      />
                    }
                  />
                ))}
              </Group>
            ) : null}
          </>
        )}
      </div>
      <NewGroupSheet
        open={open === 'new'}
        onOpenChange={(next) => setOpen(next ? 'new' : null)}
        onMade={(group) => {
          setOpen(null)
          void navigate({ to: '/songs/groups/$groupId', params: { groupId: group.id } })
        }}
      />
      <JoinLinkSheet
        open={open === 'join'}
        onOpenChange={(next) => setOpen(next ? 'join' : null)}
      />
    </div>
  )
}
