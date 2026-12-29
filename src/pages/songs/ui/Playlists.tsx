import { COVER_PAINTS, ItemPicture } from '@piano/ui/music'
import { Group, Row, type RowFaceProps, Button } from '@piano/ui'
import { Link } from '@tanstack/react-router'
import { Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { usePlaylistName, useLibrary, type ShelvedPlaylist } from '@/entities/library'
import { useRepertoire, type Piece, type PieceId, incipitOf, isPiece } from '@/entities/piece'
import { readSharedEntries, useGroupsData } from '@/features/share'
import { cn, useSortableItem, isOneOf } from '@piano/ui/lib'
import { useHoldsLine, type PlaylistHolds } from '@/widgets/collection'
import type { LibraryPage } from '../model/use-library-page'

const isCoverPaint = isOneOf(COVER_PAINTS)

function useFirstSongs(ids: readonly PieceId[]): Piece[] {
  const repertoire = useRepertoire()
  return ids
    .flatMap((id) => {
      const entry = repertoire.entry(id)
      return entry && isPiece(entry) ? [entry] : []
    })
    .slice(0, 4)
}

type Look = 'rows' | 'grid'

interface OwnPlaylist {
  playlist: ShelvedPlaylist
  holds: PlaylistHolds
}

function useOwnFace({ playlist, holds }: OwnPlaylist) {
  const nameOf = usePlaylistName()
  const openings = useFirstSongs(playlist.items).map(incipitOf)
  return {
    size: 'place' as const,
    title: nameOf(playlist),
    detail: useHoldsLine(holds),
    lead: (
      <ItemPicture size="card" picture={{ kind: 'pages', paint: playlist.look.paint, openings }} />
    ),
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
      className={cn('relative min-w-0 bg-card', isDragging && 'z-raised')}
    >
      <Row
        as="static"
        {...face}
        control={<Button label={t('drag.move', { name: face.title })} {...grip} />}
      />
    </li>
  )
}

function PlaylistLink({ look, ...own }: OwnPlaylist & { look: Look }) {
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

export function Playlists({
  page,
  look,
  ordered,
}: {
  page: LibraryPage
  look: Look
  ordered?: readonly string[] | undefined
}) {
  const { t } = useTranslation('songs')
  const repertoire = useRepertoire()
  const favourites = useLibrary((state) => state.favourites)
  const favouritesLine = useHoldsLine({ playlists: 0, songs: favourites.length })
  const { data } = useGroupsData()
  const groups = data.kind === 'ready' ? data.groups.map((group) => group.name).join(', ') : ''
  const shared = data.kind === 'ready' ? data.shared.filter((playlist) => !playlist.mine) : []
  const own = new Map(page.view.playlists.map((each) => [each.playlist.id, each]))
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
      {(ordered ?? [...own.keys()]).map((id) => {
        const each = own.get(id)
        if (!each) return null
        return ordered ? (
          <OrderedPlaylist key={id} playlist={each.playlist} holds={each} />
        ) : (
          <PlaylistLink key={id} look={look} playlist={each.playlist} holds={each} />
        )
      })}
      {shared.map((playlist) => {
        const songs = readSharedEntries(playlist.songs).flatMap((entry) => {
          const found = entry.kind === 'built-in' ? repertoire.entry(entry.id) : undefined
          return found && isPiece(found) ? [found] : []
        })
        return (
          <li key={playlist.id} className="min-w-0">
            <Row
              as="link"
              size="place"
              opens={opens}
              title={playlist.name}
              detail={t('shared.byLine', {
                name: playlist.ownerName,
                songs: t('playlist.songCount', { count: playlist.songs.length }),
              })}
              lead={
                <ItemPicture
                  size="card"
                  picture={{
                    kind: 'pages',
                    paint: isCoverPaint(playlist.paint) ? playlist.paint : 'grass',
                    openings: songs.map(incipitOf),
                    owner: playlist.ownerName,
                  }}
                />
              }
              render={
                <Link to="/songs/shared-playlists/$sharedId" params={{ sharedId: playlist.id }} />
              }
            />
          </li>
        )
      })}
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
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3 *:grid *:min-h-21 *:grid-cols-1 *:card">
      {places}
    </ul>
  ) : (
    <Group list>{places}</Group>
  )
}
