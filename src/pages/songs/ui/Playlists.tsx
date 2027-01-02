import { ItemPicture } from '@piano/ui/music'
import { Group, Row, type RowFaceProps, Button } from '@piano/ui'
import { Link } from '@tanstack/react-router'
import { Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  PlaylistCover,
  livePlaceIn,
  selectFavourites,
  usePlaylistName,
  useLibrary,
  useLibraryLayout,
  type ShelvedPlaylist,
} from '@/entities/library'
import { SharedPlaylistCover, useGroupsData, useSharer, useShownEntries } from '@/features/share'
import type { SharedPlaylist } from '@/shared/api/groups'
import { useSortableItem } from '@piano/ui/lib'
import { useHoldsLine, type PlaylistHolds } from '@/widgets/collection'
import { TILE_COLUMNS } from '../model/playlist-tiles'
import type { LibraryView } from '../model/library-view'

export type PlaylistLook = 'rows' | 'grid'

interface OwnPlaylist {
  playlist: ShelvedPlaylist
  holds: PlaylistHolds
}

function useOwnFace({ playlist, holds }: OwnPlaylist) {
  const nameOf = usePlaylistName()
  return {
    size: 'place' as const,
    title: nameOf(playlist),
    detail: useHoldsLine(holds),
    lead: <PlaylistCover playlist={playlist} size="card" />,
  } satisfies RowFaceProps
}

function OrderedPlaylist(own: OwnPlaylist) {
  const { t } = useTranslation('songs')
  const face = useOwnFace(own)
  const { grip, setNodeRef, style, isDragging } = useSortableItem({
    id: own.playlist.id,
  })
  return (
    <li
      ref={setNodeRef}
      style={style}
      data-dragging={isDragging ? '' : undefined}
      className="relative min-w-0 bg-card data-dragging:z-raised data-dragging:layer"
    >
      <Row
        as="static"
        {...face}
        controls={<Button label={t('drag.move', { name: face.title })} {...grip} />}
      />
    </li>
  )
}

function PlaylistLink({ look, ...own }: OwnPlaylist & { look: PlaylistLook }) {
  return (
    <li className="min-w-0">
      <Row
        as="link"
        opens={look === 'rows'}
        {...useOwnFace(own)}
        render={<Link to="/songs/playlists/$playlistId" params={{ playlistId: own.playlist.id }} />}
      />
    </li>
  )
}

function SharedPlaylistLink({ playlist, look }: { playlist: SharedPlaylist; look: PlaylistLook }) {
  const { t } = useTranslation('songs')
  const sharer = useSharer()
  const { length: count } = useShownEntries(playlist.songs)
  return (
    <li className="min-w-0">
      <Row
        as="link"
        size="place"
        opens={look === 'rows'}
        title={playlist.name}
        detail={`${t('playlist.songCount', { count })} · ${sharer(playlist)}`}
        lead={<SharedPlaylistCover playlist={playlist} size="card" />}
        render={<Link to="/songs/shared-playlists/$sharedId" params={{ sharedId: playlist.id }} />}
      />
    </li>
  )
}

export function Playlists({
  playlists,
  look,
  ordered,
  shown,
}: {
  playlists: LibraryView['playlists']
  look: PlaylistLook
  ordered?: readonly string[] | undefined
  shown?: number | undefined
}) {
  const { t } = useTranslation('songs')
  const layout = useLibraryLayout()
  const favourites = useLibrary(selectFavourites).filter((id) => livePlaceIn(layout, id))
  const favouritesLine = useHoldsLine({ playlists: 0, songs: favourites.length })
  const { data } = useGroupsData()
  const groups = data.kind === 'ready' ? data.groups.map((group) => group.name).join(', ') : ''
  const shared = data.kind === 'ready' ? data.shared.filter((playlist) => !playlist.mine) : []
  const own = new Map(playlists.map((each) => [each.playlist.id, each]))
  const opens = look === 'rows'
  const places = (
    <>
      <li className="min-w-0">
        <Row
          as="link"
          size="place"
          opens={opens}
          title={t('places.favourites')}
          detail={favouritesLine}
          lead={<ItemPicture picture={{ kind: 'favourites' }} size="card" />}
          render={<Link to="/songs/all" search={{ favourites: true }} />}
        />
      </li>
      {(ordered ?? [...own.keys()].slice(0, shown)).map((id) => {
        const each = own.get(id)
        if (!each) return null
        return ordered ? (
          <OrderedPlaylist key={id} playlist={each.playlist} holds={each} />
        ) : (
          <PlaylistLink key={id} look={look} playlist={each.playlist} holds={each} />
        )
      })}
      {shared.map((playlist) => (
        <SharedPlaylistLink key={playlist.id} look={look} playlist={playlist} />
      ))}
      {data.kind === 'loading' ? (
        <li key="loading" className="min-w-0 items-center">
          <Group surface="bare" loading={t('groups.loading')} loadingRows={1} />
        </li>
      ) : (
        <li key="groups" className="min-w-0">
          <Row
            as="link"
            size="place"
            opens={opens}
            title={t('groups.title')}
            detail={groups || t('groups.guestTitle')}
            lead={<ItemPicture picture={{ kind: 'icon', icon: Users, paint: 'sky' }} size="card" />}
            render={<Link to="/songs/groups" />}
          />
        </li>
      )}
    </>
  )
  return look === 'grid' ? (
    <ul
      className="grid gap-3 *:grid *:min-h-21 *:grid-cols-1 *:not-data-dragging:card"
      style={{ gridTemplateColumns: TILE_COLUMNS }}
    >
      {places}
    </ul>
  ) : (
    <Group list>{places}</Group>
  )
}
