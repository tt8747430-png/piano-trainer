import { Link, useNavigate } from '@tanstack/react-router'
import { Link2, Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { groupTile, NewGroupSheet, useGroupsData } from '@/features/share'
import { LAPTOP, useMediaQuery } from '@/shared/lib'
import {
  BackButton,
  Group,
  type MenuAction,
  NewDial,
  NewMenu,
  RoundButton,
  Row,
  ScreenHeader,
} from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { GroupsState } from './GroupsState'
import { JoinLinkSheet } from './JoinLinkSheet'

type Open = 'new' | 'join' | null

export function GroupsPage() {
  const { t } = useTranslation('songs')
  const navigate = useNavigate()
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
    <div className="flex w-full flex-col gap-2 pb-8 lg:gap-6 [&>*:not([data-slot=screen-bar])]:max-w-220">
      <ScreenHeader
        title={t('groups.title')}
        back={<BackButton />}
        tools={
          signedIn ? (
            <>
              {laptop ? (
                <Button variant="bar" onClick={() => setOpen('join')}>
                  {t('groups.joinLink')}
                </Button>
              ) : (
                <RoundButton
                  label={t('groups.joinLink')}
                  icon={Link2}
                  onClick={() => setOpen('join')}
                />
              )}
              {ready ? (
                <span className="max-lg:hidden">
                  <NewMenu label={t('groups.new')} actions={making} />
                </span>
              ) : null}
            </>
          ) : null
        }
      />
      {data.kind === 'loading' ? (
        <Group surface="bare" loading={t('groups.loading')} />
      ) : data.kind !== 'ready' ? (
        <GroupsState data={data} onRetry={reload} />
      ) : data.groups.length === 0 ? (
        <GroupsState
          data={data}
          onRetry={reload}
          actions={
            <>
              <Button size="lg" variant="quiet" onClick={() => setOpen('join')}>
                {t('groups.joinLink')}
              </Button>
              <Button size="lg" onClick={() => setOpen('new')}>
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
                    t('groups.sharedBy', {
                      name: playlist.ownerName,
                      group: data.groups.find((each) => each.id === playlist.groupId)?.name ?? '',
                    }),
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
          <NewDial className="lg:hidden" label={t('groups.new')} actions={making} />
        </>
      )}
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
