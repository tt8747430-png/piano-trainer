import { Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useCollectionMaking } from '@/entities/library'
import { cn } from '@/shared/lib'
import { SIDEBAR_ROW, SidebarSection } from './SidebarSection'
import type { SidebarPlaylists as Playlists } from './use-sidebar-playlists'

const EXACT = { exact: true, includeSearch: true }

const row = (current: boolean) => ({
  className: SIDEBAR_ROW,
  activeOptions: EXACT,
  'aria-current': current ? ('page' as const) : undefined,
})

function Face({ name, swatch }: { name: string; swatch: string }) {
  return (
    <>
      <span aria-hidden className={cn('mx-1 size-5 shrink-0 rounded-mark picture-edge', swatch)} />
      <span className="min-w-0 truncate">{name}</span>
    </>
  )
}

export function SidebarPlaylists({
  playlists: { fold, favourites, rows },
  onNew,
  onGo,
}: {
  playlists: Playlists
  onNew: () => void
  onGo?: (() => void) | undefined
}) {
  const { t } = useTranslation('songs')
  const making = useCollectionMaking('songs')
  return (
    <SidebarSection
      title={t('playlist.list')}
      fold={fold}
      action={
        making ? (
          <button
            type="button"
            aria-label={t('playlist.new')}
            title={t('playlist.new')}
            onClick={onNew}
            className="choice grid size-10 shrink-0 place-items-center rounded-thumb text-muted-foreground pointer-coarse:size-11 focus-visible:-outline-offset-3"
          >
            <Plus aria-hidden className="size-4.5" />
          </button>
        ) : null
      }
    >
      <li>
        <Link to="/songs/all" search={{ favourites: true }} onClick={onGo} {...row(favourites)}>
          <Face name={t('places.favourites')} swatch="bg-destructive/15 dark:bg-heart" />
        </Link>
      </li>
      {rows.map(({ kind, id, name, swatch, current }) => (
        <li key={`${kind}:${id}`}>
          {kind === 'playlist' ? (
            <Link
              to="/songs/playlists/$playlistId"
              params={{ playlistId: id }}
              onClick={onGo}
              {...row(current)}
            >
              <Face name={name} swatch={swatch} />
            </Link>
          ) : (
            <Link
              to="/songs/shared-playlists/$sharedId"
              params={{ sharedId: id }}
              onClick={onGo}
              {...row(current)}
            >
              <Face name={name} swatch={swatch} />
            </Link>
          )}
        </li>
      ))}
    </SidebarSection>
  )
}
