import { COVER_PAINTS, ItemPicture } from '@piano/ui/music'
import { DragHandle, OpensPageChevron, PAINT } from '@piano/ui'
import { Link } from '@tanstack/react-router'
import { Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlaylistName, useLibrary, type ShelvedPlaylist } from '@/entities/library'
import { useRepertoire, type Entry, type PieceId, incipitOf } from '@/entities/piece'
import { readSharedEntries, useGroupsData } from '@/features/share'
import { cn, useSortableItem, isOneOf } from '@piano/ui/lib'
import { useHoldsLine, type PlaylistHolds } from '@/widgets/collection'
import type { LibraryPage } from '../model/use-library-page'

const isCoverPaint = isOneOf(COVER_PAINTS)

const ROW = 'min-h-18 gap-4 px-3 py-2 hover:bg-muted/60'

const COVER = 'size-14 large-text:hidden'

const CARD = 'card min-h-19 gap-3 p-2.5 hover:bg-muted/60 [&>svg]:hidden'

function Face({
  cover,
  name,
  line,
  mark = <OpensPageChevron />,
}: {
  cover: ReactNode
  name: string
  line: string
  mark?: ReactNode
}) {
  return (
    <>
      {cover}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="line-clamp-2 text-base/snug font-semibold wrap-break-word hyphens-long-words">
          {name}
        </span>
        <span className="truncate text-sm/[normal] text-muted-foreground large-text:whitespace-normal">
          {line}
        </span>
      </span>
      {mark}
    </>
  )
}

function useFirstSongs(ids: readonly PieceId[]): Entry[] {
  const repertoire = useRepertoire()
  return ids
    .flatMap((id) => {
      const entry = repertoire.entry(id)
      return entry && entry.kind !== 'listing' ? [entry] : []
    })
    .slice(0, 4)
}

interface PlaylistRowProps {
  playlist: ShelvedPlaylist
  holds: PlaylistHolds
  className: string
}

function OwnFace({
  playlist,
  holds,
  mark,
}: Omit<PlaylistRowProps, 'className'> & { mark?: ReactNode }) {
  const nameOf = usePlaylistName()
  return (
    <Face
      cover={
        <ItemPicture
          size="card"
          picture={{
            kind: 'playlist',
            paint: playlist.look.paint,
            openings: useFirstSongs(playlist.items).map(incipitOf),
          }}
        />
      }
      name={nameOf(playlist)}
      line={useHoldsLine(holds)}
      mark={mark}
    />
  )
}

function OrderedRow({ playlist, holds, className }: PlaylistRowProps) {
  const { t } = useTranslation('songs')
  const nameOf = usePlaylistName()
  const { setNodeRef, attributes, listeners, style, isDragging } = useSortableItem({
    id: playlist.id,
  })
  return (
    <li
      ref={setNodeRef}
      style={style}
      className={cn('relative flex min-w-0', isDragging && 'z-10')}
    >
      <div className={cn(className, 'bg-card hover:bg-card', isDragging && '')}>
        <OwnFace
          playlist={playlist}
          holds={holds}
          mark={
            <DragHandle
              label={t('drag.move', { name: nameOf(playlist) })}
              className="-me-2"
              {...attributes}
              {...listeners}
            />
          }
        />
      </div>
    </li>
  )
}

function PlaylistRow({ playlist, holds, className }: PlaylistRowProps) {
  return (
    <li className="flex min-w-0">
      <Link
        to="/songs/playlists/$playlistId"
        params={{ playlistId: playlist.id }}
        className={className}
      >
        <OwnFace playlist={playlist} holds={holds} />
      </Link>
    </li>
  )
}

export function Playlists({
  page,
  look,
  ordered,
}: {
  page: LibraryPage
  look: 'rows' | 'grid'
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
  const Row = ordered ? OrderedRow : PlaylistRow
  const row = cn(
    'flex min-w-0 flex-1 items-center text-foreground transition-colors duration-quick hover:duration-0 ease-out focus-visible:-outline-offset-3',
    look === 'grid' ? CARD : ROW,
  )
  return (
    <ul
      className={
        look === 'grid'
          ? 'grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3'
          : 'card flex flex-col overflow-hidden rows-hairline'
      }
    >
      <li className="flex min-w-0">
        <Link to="/songs/all" search={{ favourites: true }} className={row}>
          <Face
            cover={<ItemPicture picture={{ kind: 'favourites' }} size="card" />}
            name={t('places.favourites')}
            line={favouritesLine}
          />
        </Link>
      </li>
      {(ordered ?? [...own.keys()]).map((id) => {
        const each = own.get(id)
        return each ? <Row key={id} playlist={each.playlist} holds={each} className={row} /> : null
      })}
      {shared.map((playlist) => {
        const songs = readSharedEntries(playlist.songs).flatMap((entry) => {
          const found = entry.kind === 'built-in' ? repertoire.entry(entry.id) : undefined
          return found && found.kind !== 'listing' ? [found] : []
        })
        return (
          <li key={playlist.id} className="flex min-w-0">
            <Link
              to="/songs/shared-playlists/$sharedId"
              params={{ sharedId: playlist.id }}
              className={row}
            >
              <Face
                cover={
                  <ItemPicture
                    size="card"
                    picture={{
                      kind: 'playlist',
                      paint: isCoverPaint(playlist.paint) ? playlist.paint : 'grass',
                      openings: songs.map(incipitOf),
                      owner: playlist.ownerName,
                    }}
                  />
                }
                name={playlist.name}
                line={t('shared.byLine', {
                  name: playlist.ownerName,
                  songs: t('playlist.songCount', { count: playlist.songs.length }),
                })}
              />
            </Link>
          </li>
        )
      })}
      <li className="flex min-w-0">
        <Link to="/songs/groups" className={row}>
          <Face
            cover={
              <span
                aria-hidden
                className={cn(
                  'grid shrink-0 place-items-center rounded-inner',
                  PAINT.sky.fill,
                  PAINT.sky.ink,
                  COVER,
                )}
              >
                <Users className="size-7" />
              </span>
            }
            name={t('groups.title')}
            line={groups || t('groups.guestTitle')}
          />
        </Link>
      </li>
    </ul>
  )
}
