import {
  ROW_ACTS,
  StatusMessage,
  confirm,
  Group,
  Row,
  type RowAction,
  ScreenHeader,
  Button,
} from '@piano/ui'
import { Link, useNavigate, useParams, useSearch } from '@tanstack/react-router'
import { Lock, Pencil, Users } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { favouriteAction, MoveSheet, useSongFavourites } from '@/features/manage-items'
import { entryTitles, type Entry, type PieceId } from '@/entities/piece'
import {
  groupsFailure,
  SharedPlaylistCover,
  SharedPlaylistShape,
  useGroupsData,
  useSharer,
  useShownEntries,
} from '@/features/share'
import { LAPTOP, unbroken, useMediaQuery, useLocale } from '@piano/ui/lib'
import { pathTo, up, useLeaveDeleted, useSetSearch } from '@/shared/lib'
import type { NetFailure } from '@/shared/api/network'
import { useGroups } from '@/shared/lib/groups'
import { GroupsState, ToYourGroups } from './GroupsState'
import { SharedSongs } from './SharedSongs'

export function SharedPlaylistPage() {
  const { t } = useTranslation('songs')
  const sharer = useSharer()
  const locale = useLocale()
  const navigate = useNavigate()
  const leave = useLeaveDeleted()
  const port = useGroups()
  const { sharedId } = useParams({ from: '/shell/songs/shared-playlists/$sharedId' })
  const { q } = useSearch({ from: '/shell/songs/shared-playlists/$sharedId' })
  const setSearch = useSetSearch<{ readonly q: string }>()
  const { data, reload, forget } = useGroupsData(({ shared }) =>
    shared.some((each) => each.id === sharedId),
  )
  const [failed, setFailed] = useState<NetFailure | null>(null)
  const [adding, setAdding] = useState<{ id: PieceId; title: string } | null>(null)
  const favourites = useSongFavourites()
  const laptop = useMediaQuery(LAPTOP)
  const playlist =
    data.kind === 'ready' ? data.shared.find((each) => each.id === sharedId) : undefined
  const entries = useShownEntries(playlist?.songs)
  const group =
    data.kind === 'ready' ? data.groups.find((each) => each.id === playlist?.groupId) : undefined
  if (data.kind === 'loading')
    return (
      <div className="flex w-full flex-col gap-6 pb-8">
        <ScreenHeader title={t('groups.sharedWithMe')} titleStyle="on-page" back />
        <SharedPlaylistShape />
      </div>
    )
  if (!playlist)
    return (
      <div className="flex w-full flex-col gap-2 pb-8 lg:gap-6">
        <ScreenHeader title={t('groups.sharedWithMe')} back />
        <div className="flex flex-col gap-6">
          {data.kind === 'ready' ? (
            <StatusMessage kind="missing" title={t('groups.notFound')} action={<ToYourGroups />} />
          ) : data.kind === 'guest' ? (
            <StatusMessage
              icon={Users}
              title={t('groups.sharedGuestTitle')}
              description={t('groups.sharedGuestLine')}
              action={
                <Button render={<Link to="/account/sign-in" />} size="large">
                  {t('groups.signIn')}
                </Button>
              }
            />
          ) : (
            <GroupsState data={data} onRetry={reload} />
          )}
        </div>
      </div>
    )
  const groupName = group?.name ?? ''
  const stop = async () => {
    setFailed(null)
    const done = await port.unshare(playlist.groupId, playlist.playlistKey)
    if (!done.ok) return setFailed(done.reason)
    forget()
    void leave(
      [pathTo('/songs/shared-playlists/$sharedId', { sharedId })],
      up({ to: '/songs/groups/$groupId', params: { groupId: playlist.groupId } }),
    )
  }
  const askToStop = async () => {
    const yes = await confirm({
      title: t('groups.stopTitle', { name: playlist.name }),
      body: t('groups.stopBody', { group: groupName }),
      action: t('groups.stopSharing'),
    })
    if (yes) void stop()
  }
  const viewerActions = (entry: Entry): RowAction[] => [
    {
      ...ROW_ACTS.play,
      label: t('library.practise'),
      onSelect: () => void navigate({ to: '/play/$pieceId', params: { pieceId: entry.id } }),
    },
    {
      ...ROW_ACTS.move,
      label: t('select.move'),
      onSelect: () => setAdding({ id: entry.id, title: entryTitles(entry, locale).primary }),
    },
    favouriteAction(favourites.of(entry.id)),
  ]
  const head = (
    <div className="flex items-center gap-4">
      <SharedPlaylistCover playlist={playlist} size="card" className="size-24 lg:size-40" />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-pretty">
          {unbroken([sharer(playlist), groupName].filter(Boolean).join(' · '))}
        </p>
        <p className="inline-flex items-center gap-2 text-muted-foreground">
          {playlist.canEdit ? (
            <Pencil aria-hidden className="size-4" />
          ) : (
            <Lock aria-hidden className="size-4" />
          )}
          {t(playlist.canEdit ? 'groups.mayEdit' : 'groups.viewOnly')}
        </p>
      </div>
    </div>
  )
  const songs = (
    <SharedSongs
      label={playlist.name}
      entries={entries}
      actionsOf={viewerActions}
      query={q}
      onQuery={(next) => setSearch({ q: next })}
    />
  )
  const stopping = playlist.mine ? (
    <Group className="mt-6" footnote={t('groups.stopBody', { group: groupName })}>
      <Row tone="destructive" title={t('groups.stopSharing')} onClick={() => void askToStop()} />
    </Group>
  ) : null
  const adder = (
    <MoveSheet
      moving={adding ? { songs: [adding.id], playlists: [] } : null}
      what={adding?.title ?? ''}
      onOpenChange={(open) => (open ? undefined : setAdding(null))}
    />
  )
  return laptop ? (
    <div className="flex flex-col gap-6 pb-8">
      <ScreenHeader
        title={playlist.name}
        back
        count={t('playlist.songCount', { count: entries.length })}
      />
      {head}
      {failed ? <StatusMessage look="line" title={t(groupsFailure(failed))} /> : null}
      {songs}
      {stopping}
      {adder}
    </div>
  ) : (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 pb-8">
      <ScreenHeader title={playlist.name} titleStyle="large" back />
      {head}
      {failed ? <StatusMessage look="line" title={t(groupsFailure(failed))} /> : null}
      {songs}
      {stopping}
      {adder}
    </div>
  )
}
