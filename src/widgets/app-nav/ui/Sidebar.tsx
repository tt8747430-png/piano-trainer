import { Link, useLocation } from '@tanstack/react-router'
import { Maximize, PanelLeftClose, PanelLeftOpen, Search, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { isAt, isAtOrUnder, OPEN_PLAINLY, useSearchPalette } from '@/shared/lib'
import { useShownLearner } from '@/shared/lib/account'
import { cn, comboKeys, keyHint, setFocusMode, useShortcutsPlatform } from '@piano/ui/lib'
import { AppLogo, Button, PanelEdge, PLACE, sizedBy } from '@piano/ui'
import {
  EXPLORE,
  PLACES,
  PROFILE,
  SEARCH_KEY,
  SETTINGS,
  SIDEBAR_KEY,
  SONGS,
  type Place,
} from './places'
import { SidebarAccount } from './SidebarAccount'
import { useExploring } from './use-exploring'

const RAIL_PLACE = 'min-h-13 w-16 flex-col items-center justify-center gap-1 text-xs'

const placeLook = (folded: boolean) =>
  cn(PLACE, 'flex', folded ? RAIL_PLACE : 'h-11 w-full items-center gap-3 px-3 text-start')

function PlaceFace({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <>
      <Icon aria-hidden className="size-5 shrink-0" />
      <span className="max-w-full truncate">{label}</span>
    </>
  )
}

export function Sidebar({
  folded,
  onFold,
}: {
  folded: boolean
  onFold: (folded: boolean) => void
}) {
  const { t } = useTranslation('common')
  const mac = useShortcutsPlatform()
  const palette = useSearchPalette()
  const pathname = useLocation().pathname
  const learner = useShownLearner()
  const exploring = useExploring()
  const toggleLabel = t(folded ? 'nav.open' : 'nav.collapse')
  const look = placeLook(folded)

  const isCurrent = (place: Place) => {
    if (exploring && place.to === SONGS.to) return place === EXPLORE
    if (place === EXPLORE) return false
    const { to, also } = place
    if (also.some((each) => isAtOrUnder(pathname, each))) return true
    return to === '/' ? isAt(pathname, to) : isAtOrUnder(pathname, to)
  }
  const placeLink = (place: Place) => (
    <Link
      to={place.to}
      search={place.search}
      activeOptions={{ exact: true, includeSearch: true }}
      title={keyHint(t(place.label), place.key, mac)}
      aria-current={isCurrent(place) ? 'page' : undefined}
      state={OPEN_PLAINLY}
      className={look}
    >
      <PlaceFace icon={place.icon} label={t(place.label)} />
    </Link>
  )
  return (
    <nav
      aria-label={t('nav.label')}
      data-slot="app-nav"
      {...sizedBy('sidebar')}
      className={cn(
        'fixed inset-y-0 left-0 z-bar border-r border-border bg-card print:hidden',
        folded ? 'w-18' : 'w-[var(--live-sidebar,var(--panel-sidebar))]',
      )}
    >
      <div
        className={cn(
          'flex h-full flex-col overflow-y-auto overscroll-contain',
          folded ? 'items-center' : 'px-4',
        )}
      >
        <div className="flex min-h-11 w-full shrink-0 items-center gap-2 py-4">
          {folded ? null : (
            <>
              <AppLogo at="bar" />
              <p aria-hidden className="min-w-0 flex-1 text-base leading-tight font-semibold">
                {t('appName')}
              </p>
            </>
          )}
          <Button
            tone="ghost"
            className={cn(
              'text-muted-foreground aria-expanded:not-[:hover]:bg-transparent',
              folded && 'mx-auto',
            )}
            icon={folded ? PanelLeftOpen : PanelLeftClose}
            label={toggleLabel}
            title={keyHint(toggleLabel, SIDEBAR_KEY, mac)}
            aria-expanded={!folded}
            onClick={() => onFold(!folded)}
          />
        </div>
        {folded ? (
          <button
            type="button"
            title={keyHint(t('nav.search'), SEARCH_KEY, mac)}
            onClick={() => palette.open()}
            className={cn(look, 'shrink-0')}
          >
            <PlaceFace icon={Search} label={t('nav.search')} />
          </button>
        ) : (
          <Button
            tone="outline"
            icon={Search}
            className="w-full shrink-0 justify-start gap-3 px-3"
            onClick={() => palette.open()}
          >
            {t('nav.search')}
            <span
              aria-hidden
              className="ms-auto font-normal text-muted-foreground not-any-pointer-fine:hidden"
            >
              {comboKeys(SEARCH_KEY, mac).join('')}
            </span>
          </Button>
        )}
        <ul className={cn('flex shrink-0 flex-col gap-1', folded ? 'mt-1' : 'mt-4')}>
          {PLACES.map((place) => (
            <li key={place.label}>{placeLink(place)}</li>
          ))}
        </ul>
        <div className="min-h-6 flex-1" />
        <div className={cn('flex shrink-0 flex-col gap-1 pb-4', folded && 'items-center')}>
          {learner === 'guest' ? placeLink(PROFILE) : null}
          <button
            type="button"
            title={t('nav.focusTip')}
            onClick={() => setFocusMode(true)}
            className={look}
          >
            <PlaceFace icon={Maximize} label={t('nav.focus')} />
          </button>
          {placeLink(SETTINGS)}
          <div className={cn('flex min-h-13 items-center', !folded && '*:w-full')}>
            <SidebarAccount collapsed={folded} />
          </div>
        </div>
      </div>
      <PanelEdge
        panel="sidebar"
        side="right"
        label={t('resize.sidebar')}
        start={272}
        least={224}
        most={400}
        folded={folded}
        onFold={onFold}
      />
    </nav>
  )
}
