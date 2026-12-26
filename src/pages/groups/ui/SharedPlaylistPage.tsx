import {
  COVER_PAINTS,
  BackButton,
  ButtonLink,
  ConfirmDialog,
  Group,
  Problem,
  Row,
  type RowAction,
  Said,
  ScreenHeader,
} from '@/shared/ui'
import { Link, useNavigate, useParams, useSearch } from '@tanstack/react-router'
import { Folder, Lock, PencilLine, Play, Users } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { favouriteAction, MoveSheet, useSongFavourites } from '@/features/manage-items'
import { entryTitles, useRepertoire, type Entry, type PieceId } from '@/entities/piece'
import { readSharedEntries, useGroupsData } from '@/features/share'
import { PlaylistCover } from '@/widgets/item-head'
import { PLACE_COLUMN, PlaceBar } from '@/widgets/collection'
import { useLocale } from '@/shared/i18n'
import { cn, isOneOf, LAPTOP, useMediaQuery, useSetSearch } from '@/shared/lib'
import { useGroups } from '@/shared/lib/groups'
import { GroupsState } from './GroupsState'
import { SharedSongs } from './SharedSongs'

const isCoverPaint = isOneOf(COVER_PAINTS)

export function SharedPlaylistPage() {
  const { t } = useTranslation('songs')
  const locale = useLocale()
  const repertoire = useRepertoire()
  const navigate = useNavigate()
  const port = useGroups()
  const { sharedId } = useParams({ from: '/shell/songs/shared-playlists/$sharedId' })
  const { q } = useSearch({ from: '/shell/songs/shared-playlists/$sharedId' })
  const setSearch = useSetSearch<{ readonly q: string }>()
  const { data, reload } = useGroupsData()
  const [asking, setAsking] = useState(false)
  const [failed, setFailed] = useState(false)
  const [adding, setAdding] = useState<{ id: PieceId; title: string } | null>(null)
  const favourites = useSongFavourites()
  const laptop = useMediaQuery(LAPTOP)
  const playlist =
    data.kind === 'ready' ? data.shared.find((each) => each.id === sharedId) : undefined
  const group =
    data.kind === 'ready' ? data.groups.find((each) => each.id === playlist?.groupId) : undefined
  if (!playlist)
    return (
      <div className="flex w-full flex-col gap-2 pb-8 lg:gap-6 [&>*:not([data-slot=screen-bar])]:max-w-220">
        <ScreenHeader title={t('groups.sharedWithMe')} back={<BackButton />} />
        {data.kind === 'loading' ? (
          <Group loading={t('groups.loading')} />
        ) : data.kind === 'ready' ? (
          <Said icon={Users} title={t('groups.notFound')} />
        ) : data.kind === 'guest' ? (
          <Said
            icon={Users}
            title={t('groups.sharedGuestTitle')}
            description={t('groups.sharedGuestLine')}
            primary
            action={
              <ButtonLink render={<Link to="/account/sign-in" />}>{t('groups.signIn')}</ButtonLink>
            }
          />
        ) : (
          <GroupsState data={data} onRetry={reload} />
        )}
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
    favouriteAction(favourites.list.includes(entry.id), () => favourites.toggle(entry.id)),
  ]
  const head = (
    <div className="flex items-center gap-4">
      <PlaylistCover
        paint={isCoverPaint(playlist.paint) ? playlist.paint : 'grass'}
        songs={entries.flatMap((entry) => {
          const found = entry.kind === 'built-in' ? repertoire.entry(entry.id) : undefined
          return found && found.kind !== 'listing' ? [found] : []
        })}
        face={playlist.mine ? undefined : playlist.ownerName}
        className="size-24 lg:size-40"
      />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-pretty">
          {playlist.mine
            ? t('groups.yours', { group: groupName })
            : t('groups.sharedBy', { name: playlist.ownerName, group: groupName })}
        </p>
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
        <Group tone="danger" footnote={t('groups.stopBody', { group: groupName })}>
          <Row tone="danger" title={t('groups.stopSharing')} onClick={() => setAsking(true)} />
        </Group>
      ) : null}
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        title={t('groups.stopTitle', { name: playlist.name })}
        body={t('groups.stopBody', { group: groupName })}
        action={t('groups.stopSharing')}
        onConfirm={() => void stop()}
      />
    </>
  )
  return laptop ? (
    <div className={cn('flex flex-col gap-6 pb-8', PLACE_COLUMN)}>
      <PlaceBar
        title={playlist.name}
        back={<BackButton />}
        count={t('playlist.songCount', { count: entries.length })}
      />
      {head}
      {failed ? <Problem>{t('groups.failed')}</Problem> : null}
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
      <ScreenHeader title={playlist.name} large back={<BackButton />} />
      {head}
      {failed ? <Problem>{t('groups.failed')}</Problem> : null}
      {songs}
      {stopping}
    </div>
  )
}
