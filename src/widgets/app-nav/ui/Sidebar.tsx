import { Link, useLocation } from '@tanstack/react-router'
import {
  Maximize,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn, isAt, isAtOrUnder, OPEN_PLAINLY, setFocusMode, useSearchPalette } from '@/shared/lib'
import { useAccount } from '@/shared/lib/account'
import { comboKeys, keyHint, useShortcutsPlatform, type Combo } from '@/shared/lib/shortcuts'
import { Kbd } from '@/shared/ui/primitives/kbd'
import {
  EXPLORE_ICON,
  LEARN,
  PRACTICE,
  PROFILE_KEY,
  SEARCH_KEY,
  SETTINGS_KEY,
  SIDEBAR_KEY,
  SONGS,
  type Place,
} from './places'
import { SidebarAccount } from './SidebarAccount'
import { useExploring } from './use-exploring'

const PLACE =
  'choice flex rounded-thumb font-medium text-nav-foreground focus-visible:-outline-offset-3 aria-[current=page]:font-semibold aria-[current=page]:text-nav-current-foreground'
const RAIL_PLACE = 'min-h-13 w-17 flex-col items-center justify-center gap-1 text-xs'

const placeLook = (folded: boolean) =>
  cn(PLACE, folded ? RAIL_PLACE : 'h-11 w-full items-center gap-3 px-3 text-start')

function PlaceFace({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <>
      <Icon aria-hidden className="size-5 shrink-0" />
      <span className="max-w-full truncate">{label}</span>
    </>
  )
}

function PanelButton({
  icon: Icon,
  label,
  tip,
  expanded,
  onClick,
}: {
  icon: LucideIcon
  label: string
  tip: string
  expanded?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={tip}
      aria-expanded={expanded}
      onClick={onClick}
      className="choice grid size-10 shrink-0 place-items-center rounded-thumb text-muted-foreground pointer-coarse:size-11 focus-visible:-outline-offset-3"
    >
      <Icon aria-hidden className="size-5" />
    </button>
  )
}

export function Sidebar({ folded, onToggle }: { folded: boolean; onToggle: () => void }) {
  const { t } = useTranslation(['common', 'songs'])
  const mac = useShortcutsPlatform()
  const palette = useSearchPalette()
  const pathname = useLocation().pathname
  const { account } = useAccount()
  const exploring = useExploring()
  const toggleLabel = t(folded ? 'nav.open' : 'nav.collapse')
  const look = placeLook(folded)
  const keys = (combo: Combo) =>
    folded ? null : (
      <Kbd aria-hidden className="not-any-pointer-fine:hidden ms-auto">
        {comboKeys(combo, mac).join(' ')}
      </Kbd>
    )

  const isCurrent = ({ to, also }: Place) => {
    if (also.some((place) => isAtOrUnder(pathname, place))) return true
    if (to === '/') return isAt(pathname, to)
    return isAtOrUnder(pathname, to) && !(to === SONGS.to && exploring)
  }
  const placeLink = (place: Place) => (
    <li key={place.to}>
      <Link
        to={place.to}
        activeOptions={{ exact: true, includeSearch: true }}
        aria-current={isCurrent(place) ? 'page' : undefined}
        state={OPEN_PLAINLY}
        className={look}
      >
        <PlaceFace icon={place.icon} label={t(place.label)} />
      </Link>
    </li>
  )
  return (
    <nav
      aria-label={t('nav.label')}
      data-slot="app-nav"
      className={cn(
        'fixed inset-y-0 left-0 z-30 flex flex-col overflow-y-auto overscroll-contain border-r border-border bg-card [--color-chosen:var(--color-nav-current)] print:hidden',
        folded ? 'w-18 items-center' : 'w-68 px-4',
      )}
    >
      <div
        className={cn(
          'flex min-h-11 shrink-0 items-center pt-5 pb-3',
          folded && 'flex-col-reverse',
        )}
      >
        {folded ? null : (
          <p
            aria-hidden
            className="min-w-0 flex-1 pl-3 font-display text-lg leading-tight font-normal"
          >
            {t('appName')}
          </p>
        )}
        <PanelButton
          icon={Maximize}
          label={t('nav.focus')}
          tip={t('nav.focusTip')}
          onClick={() => setFocusMode(true)}
        />
        <PanelButton
          icon={folded ? PanelLeftOpen : PanelLeftClose}
          label={toggleLabel}
          tip={keyHint(toggleLabel, SIDEBAR_KEY, mac)}
          expanded={!folded}
          onClick={onToggle}
        />
      </div>
      <ul className="flex shrink-0 flex-col gap-0.5">
        <li>
          <button
            type="button"
            title={keyHint(t('nav.search'), SEARCH_KEY, mac)}
            onClick={() => palette.open()}
            className={look}
          >
            <PlaceFace icon={Search} label={t('nav.search')} />
            {keys(SEARCH_KEY)}
          </button>
        </li>
        {placeLink(LEARN)}
        {placeLink(SONGS)}
        <li>
          <Link
            to="/songs"
            search={{ view: 'explore' }}
            activeOptions={{ exact: true, includeSearch: true }}
            aria-current={exploring ? 'page' : undefined}
            state={OPEN_PLAINLY}
            className={look}
          >
            <PlaceFace icon={EXPLORE_ICON} label={t('songs:explore.views.explore')} />
          </Link>
        </li>
        {placeLink(PRACTICE)}
      </ul>
      <div className="min-h-6 flex-1" />
      <div className={cn('flex shrink-0 flex-col gap-2 pb-4', folded && 'items-center')}>
        {account ? null : (
          <Link
            to="/profile"
            title={keyHint(t('nav.profile'), PROFILE_KEY, mac)}
            aria-current={isAtOrUnder(pathname, '/profile') ? 'page' : undefined}
            state={OPEN_PLAINLY}
            className={look}
          >
            <PlaceFace icon={UserRound} label={t('nav.profile')} />
          </Link>
        )}
        <Link
          to="/settings"
          title={keyHint(t('nav.settings'), SETTINGS_KEY, mac)}
          aria-current={isAtOrUnder(pathname, '/settings') ? 'page' : undefined}
          state={OPEN_PLAINLY}
          className={look}
        >
          <PlaceFace icon={Settings} label={t('nav.settings')} />
        </Link>
        <SidebarAccount collapsed={folded} />
      </div>
    </nav>
  )
}
