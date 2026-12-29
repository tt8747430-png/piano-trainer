import {
  StatusMessage,
  confirm,
  Group,
  Row,
  type RowAction,
  ScreenHeader,
  Skeleton,
  Button,
} from '@piano/ui'
import { COVER_PAINTS, ItemPicture } from '@piano/ui/music'
import { Link, useNavigate, useParams, useSearch } from '@tanstack/react-router'
import { Folder, Lock, PencilLine, Play, Users } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { favouriteAction, MoveSheet, useSongFavourites } from '@/features/manage-items'
import {
  entryTitles,
  useRepertoire,
  type Entry,
  type PieceId,
  incipitOf,
  isPiece,
} from '@/entities/piece'
import { readSharedEntries, useGroupsData } from '@/features/share'
import { LAPTOP, useMediaQuery, isOneOf, useLocale } from '@piano/ui/lib'
import { useSetSearch } from '@/shared/lib'
import { useGroups } from '@/shared/lib/groups'
import { useSharer } from '../model/use-sharer'
import { GroupsState } from './GroupsState'
import { SharedSongs } from './SharedSongs'

const isCoverPaint = isOneOf(COVER_PAINTS)

export function SharedPlaylistPage() {
  const { t } = useTranslation('songs')
  const sharer = useSharer()
  const locale = useLocale()
  const repertoire = useRepertoire()
  const navigate = useNavigate()
  const port = useGroups()
  const { sharedId } = useParams({ from: '/shell/songs/shared-playlists/$sharedId' })
  const { q } = useSearch({ from: '/shell/songs/shared-playlists/$sharedId' })
  const setSearch = useSetSearch<{ readonly q: string }>()
  const { data, reload } = useGroupsData()
  const [failed, setFailed] = useState(false)
  const [adding, setAdding] = useState<{ id: PieceId; title: string } | null>(null)
  const favourites = useSongFavourites()
  const laptop = useMediaQuery(LAPTOP)
  const playlist =
    data.kind === 'ready' ? data.shared.find((each) => each.id === sharedId) : undefined
  const group =
    data.kind === 'ready' ? data.groups.find((each) => each.id === playlist?.groupId) : undefined
  if (data.kind === 'loading')
    return (
      <div className="flex w-full flex-col gap-6 pb-8">
        <ScreenHeader title={t('groups.sharedWithMe')} titleStyle="on-page" back />
        <div className="flex items-center gap-4">
          <Skeleton shape="card" className="size-24 shrink-0 lg:size-40" />
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <Skeleton className="h-4 w-3/5 max-w-64" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
        <Group
          surface={laptop ? 'bare' : undefined}
          className="mt-6 lg:mt-4"
          loading={t('groups.loading')}
        />
      </div>
    )
  if (!playlist)
    return (
      <div className="flex w-full flex-col gap-2 pb-8 lg:gap-6">
        <ScreenHeader title={t('groups.sharedWithMe')} back />
        <div className="mx-auto flex w-full max-w-220 flex-col gap-2 lg:gap-6">
          {data.kind === 'ready' ? (
            <StatusMessage kind="missing" title={t('groups.notFound')} />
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
  const entries = readSharedEntries(playlist.songs)
  const groupName = group?.name ?? ''
  const stop = async () => {
    const done = await port.unshare(playlist.groupId, playlist.playlistKey)
    if (!done.ok) return setFailed(true)
    reload()
    void navigate({
      to: '/songs/groups/$groupId',
      params: { groupId: playlist.groupId },
      replace: true,
    })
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
      key: 'practise',
      label: t('library.practise'),
      icon: Play,
      paint: 'yellow',
      onSelect: () => void navigate({ to: '/play/$pieceId', params: { pieceId: entry.id } }),
    },
    {
      key: 'add',
      label: t('select.move'),
      icon: Folder,
      paint: 'sky',
      onSelect: () => setAdding({ id: entry.id, title: entryTitles(entry, locale).primary }),
    },
    favouriteAction(favourites.of(entry.id)),
  ]
  const head = (
    <div className="flex items-center gap-4">
      <ItemPicture
        size="card"
        picture={{
          kind: 'pages',
          paint: isCoverPaint(playlist.paint) ? playlist.paint : 'grass',
          openings: entries.flatMap((entry) => {
            const found = entry.kind === 'built-in' ? repertoire.entry(entry.id) : undefined
            return found && isPiece(found) ? [incipitOf(found)] : []
          }),
          owner: playlist.mine ? undefined : playlist.ownerName,
        }}
        className="size-24 lg:size-40"
      />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-pretty">{[sharer(playlist), groupName].filter(Boolean).join(' · ')}</p>
        <p className="inline-flex items-center gap-1.5 text-muted-foreground">
          {playlist.canEdit ? (
            <PencilLine aria-hidden className="size-4" />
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
  const stopping = (
    <>
      {playlist.mine ? (
        <Group className="mt-6" footnote={t('groups.stopBody', { group: groupName })}>
          <Row
            tone="destructive"
            title={t('groups.stopSharing')}
            onClick={() => void askToStop()}
          />
        </Group>
      ) : null}
    </>
  )
  return laptop ? (
    <div className="flex flex-col gap-6 pb-8">
      <ScreenHeader
        title={playlist.name}
        back
        count={t('playlist.songCount', { count: entries.length })}
      />
      {head}
      {failed ? <StatusMessage look="line" title={t('groups.failed')} /> : null}
      {songs}
      {stopping}
      <MoveSheet
        moving={adding ? { songs: [adding.id], playlists: [] } : null}
        what={adding?.title ?? ''}
        onOpenChange={(open) => (open ? undefined : setAdding(null))}
      />
    </div>
  ) : (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 pb-8">
      <ScreenHeader title={playlist.name} titleStyle="large" back />
      {head}
      {failed ? <StatusMessage look="line" title={t('groups.failed')} /> : null}
      {songs}
      {stopping}
    </div>
  )
}
