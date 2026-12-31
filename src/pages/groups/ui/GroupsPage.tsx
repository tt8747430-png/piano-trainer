import { ItemPicture } from '@piano/ui/music'
import { Link, useNavigate } from '@tanstack/react-router'
import { Link2, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { groupTile, inviteCodeOf, SharedPlaylistCover, useGroupsData } from '@/features/share'
import { GROUP_NAME_MAX } from '@/shared/api/groups'
import { useGroups } from '@/shared/lib/groups'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { askName, Group, type MenuAction, Row, ScreenHeader, ActionMenu, Button } from '@piano/ui'
import { useSharer } from '../model/use-sharer'
import { GroupsState } from './GroupsState'

export function GroupsPage() {
  const { t } = useTranslation('songs')
  const navigate = useNavigate()
  const sharer = useSharer()
  const { data, reload } = useGroupsData()
  const port = useGroups()
  const signedIn = data.kind !== 'guest'
  const laptop = useMediaQuery(LAPTOP)
  const newGroup = () =>
    askName({
      title: t('groups.new'),
      label: t('groups.name'),
      action: t('groups.create'),
      placeholder: t('groups.namePlaceholder'),
      maxLength: GROUP_NAME_MAX,
      save: async (name) => {
        const made = await port.create(name)
        if (!made.ok) return t(made.reason === 'offline' ? 'groups.offline' : 'groups.failed')
        void navigate({ to: '/songs/groups/$groupId', params: { groupId: made.value.id } })
        return null
      },
    })
  const join = () =>
    askName({
      title: t('groups.joinLink'),
      label: t('groups.joinLinkField'),
      action: t('groups.joinLinkOpen'),
      placeholder: t('groups.joinLinkPlaceholder'),
      save: (link) => {
        const code = inviteCodeOf(link)
        if (!code) return t('groups.joinLinkWrong')
        void navigate({ to: '/songs/groups/join', search: { code } })
        return null
      },
    })
  const making: readonly MenuAction[] = [
    { key: 'new', label: t('groups.new'), icon: Plus, onSelect: newGroup },
  ]
  const empty = data.kind === 'ready' && data.groups.length === 0
  const withGroups = data.kind === 'loading' || (data.kind === 'ready' && !empty)
  const sharedWithMe = data.kind === 'ready' ? data.shared.filter((each) => !each.mine) : []
  return (
    <div className="flex w-full flex-col gap-2 pb-8 lg:gap-6">
      <ScreenHeader
        title={t('groups.title')}
        back
        tools={
          signedIn && !empty ? (
            <>
              {laptop ? (
                <Button tone="outline" onClick={join}>
                  {t('groups.joinLink')}
                </Button>
              ) : (
                <Button label={t('groups.joinLink')} icon={Link2} onClick={join} />
              )}
              {withGroups ? (
                <ActionMenu label={t('groups.new')} icon={Plus} tone="primary" actions={making} />
              ) : null}
            </>
          ) : null
        }
      />
      <div className="flex flex-col gap-6">
        {data.kind === 'loading' ? (
          <Group
            title={t('groups.yourGroups')}
            info={t('groups.about')}
            loading={t('groups.loading')}
          />
        ) : data.kind !== 'ready' ? (
          <GroupsState data={data} onRetry={reload} />
        ) : empty ? (
          <GroupsState
            data={data}
            onRetry={reload}
            actions={
              <>
                <Button onClick={newGroup} size="large">
                  {t('groups.new')}
                </Button>
                <Button tone="outline" onClick={join} size="large">
                  {t('groups.joinLink')}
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
                    lead={
                      <ItemPicture picture={{ kind: 'icon', ...groupTile(group) }} size="row" />
                    }
                    title={group.name}
                    detail={[
                      t('groups.members', { count: group.members }),
                      ...(playlists > 0 ? [t('groups.playlists', { count: playlists })] : []),
                      ...(group.mine ? [t('groups.owner')] : []),
                    ].join(' · ')}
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
                    lead={<SharedPlaylistCover playlist={playlist} size="row" />}
                    title={playlist.name}
                    detail={[
                      t('playlist.songCount', { count: playlist.songs.length }),
                      sharer(playlist),
                      data.groups.find((each) => each.id === playlist.groupId)?.name,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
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
    </div>
  )
}
