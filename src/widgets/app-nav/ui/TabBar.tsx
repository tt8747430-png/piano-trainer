import { Link, useLocation } from '@tanstack/react-router'
import type { ComponentType } from 'react'
import { useTranslation } from 'react-i18next'
import { type AppPlace, isAtOrUnder, OPEN_PLAINLY, useShownLocation } from '@/shared/lib'
import { cn } from '@piano/ui/lib'
import { useAccount, useLearnerProfile } from '@/shared/lib/account'
import { Avatar } from '@piano/ui'
import { LEARN, PRACTICE, SONGS } from './places'
import { LearnTabIcon, PracticeTabIcon, ProfileTabIcon, SongsTabIcon } from './tab-icons'

interface Tab {
  readonly to: '/' | '/songs' | '/practice' | '/profile'
  readonly label: 'nav.learn' | 'nav.songs' | 'nav.practice' | 'nav.profile'
  readonly icon: ComponentType<{ className?: string }>
  readonly also: readonly AppPlace[]
}

function ProfileTab({ className }: { className?: string }) {
  const { account } = useAccount()
  const { state } = useLearnerProfile()
  const picture = state.kind === 'ready' ? state.profile.avatar : null
  return account ? (
    <span className={cn('place-items-center', className)}>
      <Avatar name={account.name || account.email} picture={picture} size="icon" />
    </span>
  ) : (
    <ProfileTabIcon className={className} />
  )
}

const TABS: readonly Tab[] = [
  { to: LEARN.to, label: LEARN.label, icon: LearnTabIcon, also: LEARN.also },
  { to: SONGS.to, label: SONGS.label, icon: SongsTabIcon, also: SONGS.also },
  { to: PRACTICE.to, label: PRACTICE.label, icon: PracticeTabIcon, also: PRACTICE.also },
  {
    to: '/profile',
    label: 'nav.profile',
    icon: ProfileTab,
    also: ['/account', '/settings', '/admin', '/legal'],
  },
]

export function TabBar({ keep }: { keep: boolean }) {
  const { t } = useTranslation('common')
  const { pathname } = useLocation()
  const { pathname: shown, search } = useShownLocation()
  const exploring = 'view' in search && search.view === 'explore'
  const away = !keep && (exploring || !TABS.some(({ to }) => to === shown))
  return (
    <nav
      aria-label={t('nav.label')}
      data-slot="app-nav"
      data-away={away ? '' : undefined}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pb-(--tab-bar-foot) [--color-chosen:var(--color-muted)] print:hidden"
    >
      <ul className="pointer-events-auto mx-auto flex h-16 max-w-md gap-0.5 rounded-control p-1.5 docked landscape-phone:h-13 landscape-phone:w-110 landscape-phone:p-1">
        {TABS.map(({ to, label, icon: Icon, also }) => (
          <li key={to} className="flex-1">
            <Link
              to={to}
              activeOptions={{ exact: to === '/', includeSearch: false }}
              {...(also.some((place) => isAtOrUnder(pathname, place))
                ? ({ 'data-status': 'active', 'aria-current': 'page' } as const)
                : {})}
              state={OPEN_PLAINLY}
              className="choice flex h-13 flex-col items-center justify-center gap-[3px] rounded-control text-xs font-medium text-muted-foreground focus-visible:-outline-offset-3 aria-[current=page]:font-semibold large-text:text-[3.5vw] landscape-phone:h-11 landscape-phone:flex-row landscape-phone:gap-1.5"
            >
              <Icon className="grid size-[25px] shrink-0" />
              <span>{t(label)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
