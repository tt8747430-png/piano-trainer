import { Link, useNavigate } from '@tanstack/react-router'
import {
  GraduationCap,
  Maximize,
  Metronome,
  Music,
  PanelLeftClose,
  PanelLeftOpen,
  UserRound,
} from 'lucide-react'
import type { ComponentType } from 'react'
import { useTranslation } from 'react-i18next'
import { selectSidebar, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setSidebar } from '@/features/set-preference'
import {
  cn,
  OPEN_PLAINLY,
  setFocusMode,
  useFocusMode,
  useMediaQuery,
  useShownLocation,
  LAPTOP,
} from '@/shared/lib'
import { useAccount, useLearnerProfile } from '@/shared/lib/account'
import { keyHint, useShortcutsPlatform, useShortcuts, type Combo } from '@/shared/lib/shortcuts'
import { Avatar } from '@/shared/ui'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/primitives/tooltip'
import { useSearchPalette } from '@/widgets/search-palette'
import { SongsPlaces, useSongsPlaceShown } from '@/widgets/song-library'
import { SidebarAccount } from './SidebarAccount'
import { SidebarRecents } from './SidebarRecents'
import { SidebarSearch } from './SidebarSearch'
import { LearnTabIcon, PracticeTabIcon, ProfileTabIcon, SongsTabIcon } from './tab-icons'

interface Place {
  readonly to: '/' | '/songs' | '/practice' | '/profile' | '/settings'
  readonly label: 'nav.learn' | 'nav.songs' | 'nav.practice' | 'nav.profile' | 'nav.settings'
  readonly icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
  readonly tab: ComponentType<{ className?: string }>
  readonly exact: boolean
  readonly also?: readonly (
    | '/lessons'
    | '/courses'
    | '/levels'
    | '/your-lessons'
    | '/settings'
    | '/account'
    | '/admin'
    | '/legal'
  )[]
  readonly alsoWithoutSidebar?: readonly ('/settings' | '/admin' | '/legal')[]
  readonly key?: Combo
}

function ProfileIcon({ className }: { className?: string }) {
  return <LearnerPicture className={className} guest={UserRound} />
}

function ProfileTab({ className }: { className?: string }) {
  return <LearnerPicture className={className} guest={ProfileTabIcon} />
}

function LearnerPicture({
  className,
  guest: Guest,
}: {
  className?: string | undefined
  guest: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
}) {
  const { account } = useAccount()
  const { state } = useLearnerProfile()
  const picture = state.kind === 'ready' ? state.profile.avatar : null
  return account ? (
    <span className={cn('place-items-center', className)}>
      <Avatar name={account.name || account.email} picture={picture} size="icon" />
    </span>
  ) : (
    <Guest aria-hidden className={className} />
  )
}

const PROFILE: Place = {
  to: '/profile',
  label: 'nav.profile',
  icon: ProfileIcon,
  tab: ProfileTab,
  exact: false,
  also: ['/account'],
  alsoWithoutSidebar: ['/settings', '/admin', '/legal'],
  key: { code: 'Digit4', alt: true },
}

const PLACES: readonly Place[] = [
  {
    to: '/',
    label: 'nav.learn',
    icon: GraduationCap,
    tab: LearnTabIcon,
    exact: true,
    also: ['/lessons', '/courses', '/levels', '/your-lessons'],
    key: { code: 'Digit1', alt: true },
  },
  {
    to: '/songs',
    label: 'nav.songs',
    icon: Music,
    tab: SongsTabIcon,
    exact: false,
    key: { code: 'Digit2', alt: true },
  },
  {
    to: '/practice',
    label: 'nav.practice',
    icon: Metronome,
    tab: PracticeTabIcon,
    exact: false,
    key: { code: 'Digit3', alt: true },
  },
  PROFILE,
]
const SIDEBAR_KEY: Combo = { code: 'KeyB', mod: true }
const SEARCH_KEY: Combo = { code: 'KeyK', mod: true }
const SETTINGS_KEY: Combo = { code: 'Comma', mod: true }

const PLACE_LINK =
  'flex h-13 flex-col items-center justify-center gap-[3px] rounded-pill text-xs font-medium text-muted-foreground choice aria-[current=page]:font-bold landscape-phone:h-11 landscape-phone:flex-row landscape-phone:gap-1.5 landscape-phone:rounded-pill lg:rounded-thumb lg:font-medium lg:text-nav-foreground lg:aria-[current=page]:font-semibold lg:aria-[current=page]:text-nav-current-foreground focus-visible:-outline-offset-3 lg:h-11 lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-base lg:group-data-[sidebar=collapsed]/nav:justify-center lg:group-data-[sidebar=collapsed]/nav:px-0'

function PlaceLink({
  place: { to, label, icon: Icon, tab: Tab, exact, also = [], alsoWithoutSidebar = [] },
  collapsed,
}: {
  place: Place
  collapsed: boolean
}) {
  const { t } = useTranslation('common')
  const pathname = useShownLocation().pathname
  const sidebar = useMediaQuery(LAPTOP)
  const prefixes = sidebar ? also : [...also, ...alsoWithoutSidebar]
  const current = prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )
    ? ({ 'data-status': 'active', 'aria-current': 'page' } as const)
    : {}
  const content = (
    <>
      <Tab className="grid size-[25px] shrink-0 lg:hidden" />
      <Icon aria-hidden className="hidden size-5 shrink-0 lg:grid" />
      <span className="lg:group-data-[sidebar=collapsed]/nav:sr-only">{t(label)}</span>
    </>
  )
  if (!collapsed)
    return (
      <Link
        to={to}
        activeOptions={{ exact, includeSearch: false }}
        {...current}
        state={OPEN_PLAINLY}
        className={PLACE_LINK}
      >
        {content}
      </Link>
    )
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link
            to={to}
            activeOptions={{ exact, includeSearch: false }}
            {...current}
            state={OPEN_PLAINLY}
            className={PLACE_LINK}
          />
        }
      >
        {content}
      </TooltipTrigger>
      <TooltipContent side="right" className="max-lg:hidden">
        {t(label)}
      </TooltipContent>
    </Tooltip>
  )
}

export function AppNav({ keep = false }: { keep?: boolean }) {
  const { t } = useTranslation('common')
  const store = useSettingsStoreApi()
  const chosen = useSettings(selectSidebar)
  const focus = useFocusMode()
  const sidebar = focus ? 'focus' : chosen
  const collapsed = chosen === 'collapsed'
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose
  const navigate = useNavigate()
  const palette = useSearchPalette()
  const mac = useShortcutsPlatform()
  const toggle = () => setSidebar(store, collapsed ? 'open' : 'collapsed')
  const toggleLabel = t(collapsed ? 'nav.open' : 'nav.collapse')
  useShortcuts(
    t('shortcuts.app'),
    [
      ...PLACES.flatMap(({ to, label, key }) =>
        key
          ? [{ label: t(label), combo: key, run: () => void navigate({ to, state: OPEN_PLAINLY }) }]
          : [],
      ),
      {
        label: t('nav.settings'),
        combo: SETTINGS_KEY,
        run: () => void navigate({ to: '/settings', state: OPEN_PLAINLY }),
      },
      { label: t('nav.search'), combo: SEARCH_KEY, run: () => palette.open() },
      { label: t('shortcuts.sidebar'), combo: SIDEBAR_KEY, run: toggle },
      ...(focus
        ? [{ label: t('nav.exitFocus'), combo: { key: 'Escape' }, run: () => setFocusMode(false) }]
        : []),
    ],
    { scope: 'app' },
  )
  const pathname = useShownLocation().pathname
  const exploring = new URLSearchParams(useShownLocation().searchStr).get('view') === 'explore'
  const away = !keep && (exploring || !PLACES.some(({ to }) => to === pathname))
  const sidebarShown = useMediaQuery(LAPTOP)
  const songsOpen = pathname === '/songs' || pathname.startsWith('/songs/')
  const songsPlaceShown = useSongsPlaceShown()
  return (
    <nav
      aria-label={t('nav.label')}
      data-slot="app-nav"
      data-sidebar={sidebar}
      data-away={away ? '' : undefined}
      className="group/nav pointer-events-none fixed inset-x-0 bottom-0 z-30 print:hidden px-4 pb-(--tab-bar-foot) [--color-chosen:var(--color-muted)] lg:[--color-chosen:var(--color-nav-current)] lg:border-border lg:pointer-events-auto lg:bg-card lg:px-0 lg:inset-y-0 lg:right-auto lg:flex lg:w-62 lg:flex-col lg:border-t-0 lg:border-r lg:pb-0 lg:data-[sidebar=collapsed]:w-18 lg:data-[sidebar=focus]:hidden"
    >
      <div className="mt-6 hidden h-11 shrink-0 items-center gap-0.5 px-4 lg:flex lg:group-data-[sidebar=collapsed]/nav:h-auto lg:group-data-[sidebar=collapsed]/nav:flex-col lg:group-data-[sidebar=collapsed]/nav:py-4">
        <p
          aria-hidden
          className="min-w-0 flex-1 truncate pl-3 font-display text-xl leading-tight font-normal group-data-[sidebar=collapsed]/nav:hidden"
        >
          {t('appName')}
        </p>
        <div className="flex shrink-0 rounded-pill glass lg:group-data-[sidebar=collapsed]/nav:flex-col">
          <button
            type="button"
            aria-label={toggleLabel}
            title={keyHint(toggleLabel, SIDEBAR_KEY, mac)}
            aria-expanded={!collapsed}
            onClick={toggle}
            className="grid size-11 shrink-0 place-items-center rounded-pill text-foreground transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted"
          >
            <ToggleIcon aria-hidden className="size-5" />
          </button>
          <button
            type="button"
            aria-label={t('nav.focus')}
            title={t('nav.focusTip')}
            onClick={() => setFocusMode(true)}
            className="grid size-11 shrink-0 place-items-center rounded-pill text-foreground transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted"
          >
            <Maximize aria-hidden className="size-5" />
          </button>
        </div>
      </div>
      {sidebarShown ? (
        <div className="flex px-4 pt-4 pb-4 group-data-[sidebar=collapsed]/nav:justify-center">
          <SidebarSearch collapsed={collapsed} combo={SEARCH_KEY} />
        </div>
      ) : null}
      <ul className="pointer-events-auto mx-auto flex h-16 max-w-md gap-0.5 rounded-pill p-1.5 glass landscape-phone:h-13 landscape-phone:w-110 landscape-phone:p-1 landscape-phone:rounded-pill lg:h-auto lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-filter-none lg:mx-0 lg:max-w-none lg:flex-col lg:gap-1.5 lg:px-4 lg:pt-0 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain">
        {(sidebarShown ? PLACES.filter((place) => place !== PROFILE) : PLACES).map((place) => {
          const sub = place.to === '/songs' && sidebarShown && !collapsed && songsOpen
          return (
            <li
              key={place.to}
              className={cn(
                'flex-1 lg:flex-none',
                sub && songsPlaceShown && '[&>a[aria-current=page]]:bg-transparent!',
              )}
            >
              <PlaceLink place={place} collapsed={collapsed} />
              {sub ? <SongsPlaces /> : null}
            </li>
          )
        })}
      </ul>
      {sidebarShown ? (
        <div className="flex flex-[1_0_auto] flex-col justify-between gap-3 px-4 pb-6">
          {collapsed ? <span /> : <SidebarRecents />}
          <SidebarAccount collapsed={collapsed} />
        </div>
      ) : null}
    </nav>
  )
}
