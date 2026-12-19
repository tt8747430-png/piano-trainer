import { COVER_PAINTS } from '@/shared/ui'
import { Link, useNavigate } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  usePlaylistName,
  useLibraryLayout,
  useCollectionMaking,
  playlistPaint,
} from '@/entities/library'
import { PlaylistSheet, type PlaylistSheetTarget } from '@/features/manage-items'
import { useGroupsData } from '@/features/share'
import { cn, isOneOf } from '@/shared/lib'
import { useSongsPlace, type SongsPlace } from './use-songs-place'

const isCoverPaint = isOneOf(COVER_PAINTS)

const ITEM =
  'choice flex h-10 items-center pointer-coarse:h-11 gap-2 rounded-thumb pr-3 text-subhead font-medium text-nav-foreground aria-[current=page]:font-semibold aria-[current=page]:text-nav-current-foreground focus-visible:-outline-offset-3'

const item = (current: boolean, swatch = false) => ({
  className: cn(ITEM, swatch ? 'pl-18' : 'pl-11'),
  'aria-current': current ? ('page' as const) : undefined,
  activeOptions: { exact: true, includeSearch: true },
})

function Face({ label, count, swatch }: { label: string; count?: number; swatch?: string }) {
  return (
    <>
      {swatch ? (
        <span
          aria-hidden
          className={cn('-ml-7 size-5 shrink-0 rounded-mark picture-edge', swatch)}
        />
      ) : null}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {count === undefined ? null : (
        <span className="text-footnote font-medium text-muted-foreground tabular-nums">
          {count}
        </span>
      )}
    </>
  )
}

export function SongsPlaces() {
  const { t } = useTranslation('songs')
  const here = useSongsPlace()
  const layout = useLibraryLayout()
  const nameOf = usePlaylistName()
  const playlistMaking = useCollectionMaking('songs')
  const navigate = useNavigate()
  const { data } = useGroupsData()
  const [making, setMaking] = useState<PlaylistSheetTarget | null>(null)
  const shared = data.kind === 'ready' ? data.shared.filter((playlist) => !playlist.mine) : []
  const playlists = layout.playlists.filter((playlist) => playlist.parent === null)
  const songs = layout.playlists.reduce(
    (sum, playlist) => sum + playlist.items.length,
    layout.home.length,
  )
  const is = (kind: SongsPlace['kind'], id?: string) =>
    here.kind === kind && (id === undefined || ('id' in here && here.id === id))
  return (
    <div role="group" aria-label={t('library.label')} className="mt-2 mb-1 flex flex-col gap-0.5">
      <Link to="/songs" search={{ view: 'library' }} {...item(is('all'))}>
        <Face label={t('all.title')} count={songs} />
      </Link>
      <Link to="/songs" search={{ view: 'explore' }} {...item(is('explore'))}>
        <Face label={t('explore.views.explore')} />
      </Link>
      <div className="mt-1 flex h-10 items-center pointer-coarse:h-11 pl-11">
        <span className="flex-1 text-footnote font-semibold text-muted-foreground">
          {t('playlist.list')}
        </span>
        {playlistMaking ? (
          <button
            type="button"
            aria-label={t('playlist.new')}
            title={t('playlist.new')}
            onClick={() => setMaking({ kind: 'new', parent: null })}
            className="choice grid size-10 place-items-center pointer-coarse:size-11 rounded-pill focus-visible:-outline-offset-3"
          >
            <Plus aria-hidden className="size-4.5" />
          </button>
        ) : null}
      </div>
      <Link to="/songs/all" search={{ favourites: true }} {...item(is('favourites'), true)}>
        <Face label={t('places.favourites')} swatch={playlistPaint('rose')} />
      </Link>
      {playlists.map((playlist) => (
        <Link
          key={playlist.id}
          to="/songs/playlists/$playlistId"
          params={{ playlistId: playlist.id }}
          {...item(is('playlist', playlist.id), true)}
        >
          <Face label={nameOf(playlist)} swatch={playlistPaint(playlist.look.paint)} />
        </Link>
      ))}
      {shared.map((playlist) => (
        <Link
          key={playlist.id}
          to="/songs/shared-playlists/$sharedId"
          params={{ sharedId: playlist.id }}
          {...item(is('shared', playlist.id), true)}
        >
          <Face
            label={playlist.name}
            swatch={playlistPaint(isCoverPaint(playlist.paint) ? playlist.paint : 'grass')}
          />
        </Link>
      ))}
      <div role="separator" className="my-1.5 mr-3 ml-11 h-px bg-border" />
      <Link to="/songs/archive" {...item(is('archive'))}>
        <Face label={t('archive.title')} count={layout.archive.length} />
      </Link>
      <Link to="/songs/trash" {...item(is('trash'))}>
        <Face label={t('trash.title')} count={layout.trash.length} />
      </Link>
      <PlaylistSheet
        target={making}
        onOpenChange={(open) => {
          if (!open) setMaking(null)
        }}
        onMade={(id) =>
          void navigate({ to: '/songs/playlists/$playlistId', params: { playlistId: id } })
        }
      />
    </div>
  )
}
