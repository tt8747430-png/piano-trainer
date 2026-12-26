import { COVER_PAINTS, OpensMark, PAINT } from '@/shared/ui'
import { Link } from '@tanstack/react-router'
import { Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlaylistName, useLibrary, type ShelvedPlaylist } from '@/entities/library'
import { useRepertoire, type Entry, type PieceId } from '@/entities/piece'
import { readSharedEntries, useGroupsData } from '@/features/share'
import { cn, isOneOf } from '@/shared/lib'
import { PlaylistCover } from '@/widgets/item-head'
import { useHoldsLine, type PlaylistHolds } from '@/widgets/collection'
import type { LibraryPage } from '../model/use-library-page'

const isCoverPaint = isOneOf(COVER_PAINTS)

const ROW =
  "relative min-h-18 gap-4 py-2 pr-3 hover:bg-muted/60 [li+li>&]:before:absolute [li+li>&]:before:top-0 [li+li>&]:before:right-0 [li+li>&]:before:left-18 [li+li>&]:before:h-px [li+li>&]:before:bg-border [li+li>&]:before:content-['']"

const CARD = 'card min-h-19 gap-3 p-2.5 hover:bg-muted/60 [&>svg]:hidden'

function Face({ cover, name, line }: { cover: ReactNode; name: string; line: string }) {
  return (
    <>
      {cover}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="line-clamp-2 text-base/snug font-semibold wrap-break-word hyphens-long-words">
          {name}
        </span>
        <span className="truncate text-sm/[normal] text-muted-foreground">{line}</span>
      </span>
      <OpensMark />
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

function PlaylistRow({
  playlist,
  holds,
  className,
}: {
  playlist: ShelvedPlaylist
  holds: PlaylistHolds
  className: string
}) {
  const nameOf = usePlaylistName()
  return (
    <li className="flex min-w-0">
      <Link
        to="/songs/playlists/$playlistId"
        params={{ playlistId: playlist.id }}
        className={className}
      >
        <Face
          cover={
            <PlaylistCover
              paint={playlist.look.paint}
              songs={useFirstSongs(playlist.items)}
              className="size-14"
            />
          }
          name={nameOf(playlist)}
          line={useHoldsLine(holds)}
        />
      </Link>
    </li>
  )
}

export function Playlists({ page, look = 'rows' }: { page: LibraryPage; look?: 'rows' | 'grid' }) {
  const { t } = useTranslation('songs')
  const repertoire = useRepertoire()
  const favourites = useLibrary((state) => state.favourites)
  const favouritesLine = useHoldsLine({ playlists: 0, songs: favourites.length })
  const { data } = useGroupsData()
  const groups = data.kind === 'ready' ? data.groups.map((group) => group.name).join(', ') : ''
  const shared = data.kind === 'ready' ? data.shared.filter((playlist) => !playlist.mine) : []
  const row = cn(
    'flex min-w-0 flex-1 items-center text-foreground transition-colors duration-quick hover:duration-0 ease-out focus-visible:-outline-offset-3',
    look === 'grid' ? CARD : ROW,
  )
  const cover = 'size-14'
  return (
    <ul
      className={
        look === 'grid'
          ? 'grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3'
          : 'card flex flex-col overflow-hidden pl-3'
      }
    >
      <li className="flex min-w-0">
        <Link to="/songs/all" search={{ favourites: true }} className={row}>
          <Face
            cover={<PlaylistCover paint="heart" className={cover} />}
            name={t('places.favourites')}
            line={favouritesLine}
          />
        </Link>
      </li>
      {page.view.playlists.map(({ playlist, ...holds }) => (
        <PlaylistRow key={playlist.id} playlist={playlist} holds={holds} className={row} />
      ))}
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
                  <PlaylistCover
                    paint={isCoverPaint(playlist.paint) ? playlist.paint : 'grass'}
                    songs={songs}
                    face={playlist.ownerName}
                    className={cover}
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
                  'grid shrink-0 place-items-center rounded-thumb',
                  PAINT.sky.fill,
                  PAINT.sky.ink,
                  cover,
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
