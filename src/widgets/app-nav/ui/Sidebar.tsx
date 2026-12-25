import { Link, useNavigate } from '@tanstack/react-router'
import { ListMusic, PanelLeftClose, PanelLeftOpen, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PlaylistSheet, type PlaylistSheetTarget } from '@/features/manage-items'
import { cn, isAt, isAtOrUnder, OPEN_PLAINLY, useShownLocation } from '@/shared/lib'
import { keyHint, useShortcutsPlatform } from '@/shared/lib/shortcuts'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/primitives/popover'
import { EXPLORE_ICON, LEARN, PRACTICE, SEARCH_KEY, SIDEBAR_KEY, SONGS, type Place } from './places'
import { SidebarAccount } from './SidebarAccount'
import { SidebarPlaylists } from './SidebarPlaylists'
import { SidebarRecents } from './SidebarRecents'
import { SidebarSearch } from './SidebarSearch'
import { useSidebarPlaylists } from './use-sidebar-playlists'
import { useSongsPlace } from './use-songs-place'

const PLACE =
  'choice flex rounded-thumb font-medium text-nav-foreground focus-visible:-outline-offset-3 aria-[current=page]:font-semibold aria-[current=page]:text-nav-current-foreground'
const RAIL_PLACE = 'min-h-13 w-17 flex-col items-center justify-center gap-1 text-xs'

const placeLook = (folded: boolean) =>
  cn(PLACE, folded ? RAIL_PLACE : 'h-11 w-full items-center gap-3 px-3')

function PlaceFace({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <>
      <Icon aria-hidden className="size-5 shrink-0" />
      <span className="max-w-full truncate">{label}</span>
    </>
  )
}

export function Sidebar({ folded, onToggle }: { folded: boolean; onToggle: () => void }) {
  const { t } = useTranslation(['common', 'songs'])
  const mac = useShortcutsPlatform()
  const navigate = useNavigate()
  const pathname = useShownLocation().pathname
  const songsPlace = useSongsPlace()
  const playlists = useSidebarPlaylists()
  const [listsOpen, setListsOpen] = useState(false)
  const [making, setMaking] = useState<PlaylistSheetTarget | null>(null)
  const exploring = songsPlace.kind === 'explore'
  const ToggleIcon = folded ? PanelLeftOpen : PanelLeftClose
  const toggleLabel = t(folded ? 'nav.open' : 'nav.collapse')
  const listsLabel = t('nav.lists')
  const exploreLabel = t('songs:explore.views.explore')

  const isCurrent = ({ to, also }: Place) => {
    if (also.some((place) => isAtOrUnder(pathname, place))) return true
    if (to === '/') return isAt(pathname, to)
    if (!isAtOrUnder(pathname, to)) return false
    return to !== SONGS.to || (!exploring && (folded || !playlists.holdsCurrent))
  }
  const placeLink = (place: Place) => (
    <li key={place.to}>
      <Link
        to={place.to}
        activeOptions={{ exact: true, includeSearch: true }}
        aria-current={isCurrent(place) ? 'page' : undefined}
        state={OPEN_PLAINLY}
        className={placeLook(folded)}
      >
        <PlaceFace icon={place.icon} label={t(place.label)} />
      </Link>
    </li>
  )
  const newPlaylist = () => {
    setListsOpen(false)
    setMaking({ kind: 'new', parent: null })
  }
  const lists = (onGo?: () => void) => (
    <>
      <SidebarRecents onGo={onGo} />
      <SidebarPlaylists playlists={playlists} onNew={newPlaylist} onGo={onGo} />
    </>
  )
  return (
    <nav
      aria-label={t('nav.label')}
      data-slot="app-nav"
      className={cn(
        'fixed inset-y-0 left-0 z-30 flex flex-col overflow-y-auto overscroll-contain border-r border-border bg-card [--color-chosen:var(--color-nav-current)] print:hidden',
        folded ? 'w-18 items-center' : 'w-68',
      )}
    >
      <div
        className={cn(
          'flex w-full shrink-0 flex-col gap-3 pt-5 pb-3',
          folded ? 'items-center' : 'px-4',
        )}
      >
        <div className="flex min-h-11 items-center gap-2">
          {folded ? null : (
            <p
              aria-hidden
              className="min-w-0 flex-1 pl-3 font-display text-lg leading-tight font-normal"
            >
              {t('appName')}
            </p>
          )}
          <button
            type="button"
            aria-label={toggleLabel}
            title={keyHint(toggleLabel, SIDEBAR_KEY, mac)}
            aria-expanded={!folded}
            onClick={onToggle}
            className="choice grid size-11 shrink-0 place-items-center rounded-thumb text-muted-foreground focus-visible:-outline-offset-3"
          >
            <ToggleIcon aria-hidden className="size-5" />
          </button>
        </div>
        <SidebarSearch collapsed={folded} combo={SEARCH_KEY} />
        <ul className="flex flex-col gap-0.5">
          {placeLink(LEARN)}
          {placeLink(SONGS)}
          <li>
            <Link
              to="/songs"
              search={{ view: 'explore' }}
              activeOptions={{ exact: true, includeSearch: true }}
              aria-current={exploring ? 'page' : undefined}
              state={OPEN_PLAINLY}
              className={placeLook(folded)}
            >
              <PlaceFace icon={EXPLORE_ICON} label={exploreLabel} />
            </Link>
          </li>
          {placeLink(PRACTICE)}
        </ul>
      </div>
      {folded ? (
        <div className="flex w-full flex-1 flex-col items-center">
          <span aria-hidden className="mb-3 h-px w-8 bg-border" />
          <Popover open={listsOpen} onOpenChange={setListsOpen}>
            <PopoverTrigger
              aria-label={listsLabel}
              className={cn(PLACE, RAIL_PLACE, 'data-popup-open:bg-nav-current')}
            >
              <PlaceFace icon={ListMusic} label={t('songs:playlist.list')} />
            </PopoverTrigger>
            <PopoverContent
              side="right"
              align="start"
              sideOffset={12}
              aria-label={listsLabel}
              className="max-h-(--available-height) w-68 gap-1 overflow-y-auto p-2 [--color-chosen:var(--color-nav-current)]"
            >
              {lists(() => setListsOpen(false))}
            </PopoverContent>
          </Popover>
        </div>
      ) : (
        <div
          data-slot="sidebar-lists"
          className="min-h-40 w-full flex-1 overflow-y-auto overscroll-contain border-t border-border px-4 py-2"
        >
          {lists()}
        </div>
      )}
      <div
        className={cn('shrink-0 px-4 py-3', folded ? undefined : 'w-full border-t border-border')}
      >
        <SidebarAccount collapsed={folded} />
      </div>
      <PlaylistSheet
        target={making}
        onOpenChange={(open) => {
          if (!open) setMaking(null)
        }}
        onMade={(id) =>
          void navigate({ to: '/songs/playlists/$playlistId', params: { playlistId: id } })
        }
      />
    </nav>
  )
}
