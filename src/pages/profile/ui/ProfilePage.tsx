import { Link } from '@tanstack/react-router'
import { Bell, Camera, Clock, Flame, Music, Settings, type LucideIcon } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useNotifications } from '@/entities/notification'
import { selectDays, streak, useProgress } from '@/entities/progress'
import { useProfileFigures } from '@/features/progress'
import { cn } from '@/shared/lib'
import { useAccount, useLearnerProfile } from '@/shared/lib/account'
import { useAppUpdate } from '@/shared/lib/app-update'
import { Avatar, ButtonLink, ScreenHeader, Skeleton } from '@/shared/ui'
import { useToday } from '@/widgets/practice-days'
import { usePracticeTime } from '../model/format'
import { AchievementsPreview } from './AchievementsPreview'
import { BadgesPreview } from './BadgesPreview'
import { HistoryPreview } from './HistoryPreview'
import { WeekCard } from './WeekCard'
import { WorkOnPreview } from './WorkOnPreview'

export function ProfilePage() {
  const { t } = useTranslation(['account', 'common', 'settings'])
  const { account } = useAccount()
  const { state } = useLearnerProfile()
  const updateReady = useAppUpdate().status === 'ready'
  const unread = useNotifications((held) => held.notices.filter((notice) => !notice.read).length)
  const name = state.kind === 'ready' && state.profile.name ? state.profile.name : account?.name
  const bell =
    unread > 0
      ? t('profile.notifications.unread', { count: unread })
      : t('profile.notifications.open')
  const gear = updateReady ? t('settings:about.update.settingsReady') : t('common:nav.settings')
  return (
    <div className="flex flex-col gap-2 lg:gap-4">
      <ScreenHeader
        title={account ? name || account.email : t('profile.title')}
        large
        tools={
          <div className="flex items-center gap-2">
            <span className="relative rounded-pill glass">
              <ButtonLink
                variant="tool"
                size="icon"
                aria-label={bell}
                title={bell}
                render={<Link to="/profile/notifications" />}
              >
                <Bell aria-hidden />
              </ButtonLink>
              {unread > 0 ? (
                <span
                  aria-hidden
                  className="pointer-events-none absolute top-1.5 right-1.25 grid h-4.5 min-w-4.5 place-items-center rounded-pill bg-destructive px-1 text-xs leading-none font-bold text-destructive-foreground tabular-nums"
                >
                  {unread > 99 ? '99+' : unread}
                </span>
              ) : null}
            </span>
            <span className="relative rounded-pill glass">
              <ButtonLink
                variant="tool"
                size="icon"
                aria-label={gear}
                title={gear}
                render={<Link to="/settings" />}
              >
                <Settings aria-hidden />
              </ButtonLink>
              {updateReady ? (
                <span
                  aria-hidden
                  className="pointer-events-none absolute top-1 right-1 size-2.5 rounded-pill bg-destructive ring-2 ring-background"
                />
              ) : null}
            </span>
          </div>
        }
      />
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:items-stretch lg:gap-8">
        <div className="flex flex-col justify-center gap-4 lg:max-xl:col-span-2">
          <Hero />
        </div>
        <div className="flex flex-col justify-center lg:max-xl:col-span-2">
          <Tiles />
        </div>
        <Cell>
          <WeekCard />
        </Cell>
        <Cell className="max-lg:order-5">
          <BadgesPreview />
        </Cell>
        <Cell className="lg:col-span-2">
          <WorkOnPreview />
        </Cell>
        <Cell>
          <HistoryPreview />
        </Cell>
        <Cell className="max-lg:order-6">
          <AchievementsPreview />
        </Cell>
      </div>
    </div>
  )
}

function Cell({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        'flex min-w-0 flex-col max-lg:mt-4 lg:[&>section]:flex-1 lg:[&>section>:last-child]:flex-1 lg:[&>section>:last-child>div>:last-child]:flex-1 lg:[&>section>:last-child>div>:last-child]:justify-center',
        className,
      )}
    >
      {children}
    </div>
  )
}

function Hero() {
  const { t } = useTranslation('account')
  const { account } = useAccount()
  const { state } = useLearnerProfile()
  const profile = state.kind === 'ready' ? state.profile : null
  const name = profile?.name || account?.name || account?.email || null
  const year = profile ? new Date(profile.joined).getFullYear() : null
  return (
    <section
      aria-label={name ?? t('profile.guest')}
      className="flex items-center gap-4 large-text:flex-col large-text:items-start"
    >
      <div className="relative shrink-0">
        <Avatar name={account ? name : null} size="hero" picture={profile?.avatar ?? null} />
        {account ? (
          <Link
            to="/settings/account/profile"
            aria-label={t('profile.editPhoto')}
            title={t('profile.editPhoto')}
            className="group/cam absolute -right-2 -bottom-2 grid size-11 place-items-center rounded-pill"
          >
            <span className="grid size-7.5 place-items-center rounded-pill bg-card text-foreground ring-1 ring-border transition-colors duration-quick hover:duration-0 ease-out group-hover/cam:bg-muted">
              <Camera aria-hidden className="size-4" />
            </span>
          </Link>
        ) : null}
      </div>
      {account ? (
        state.kind === 'loading' ? (
          <div aria-busy className="flex flex-1 flex-col gap-2">
            <p role="status" className="sr-only">
              {t('profile.loading')}
            </p>
            <Skeleton className="h-6 rounded-tile" />
            <Skeleton className="h-3.5 w-1/2 rounded-pill" />
          </div>
        ) : (
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-3xl leading-tight font-bold tracking-title text-balance break-words">
              {name}
            </p>
            {year ? (
              <p className="text-subhead text-muted-foreground">
                {profile?.handle
                  ? t('profile.handleJoined', { handle: profile.handle, year })
                  : t('profile.joined', { year })}
              </p>
            ) : null}
          </div>
        )
      ) : (
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          <p className="text-2xl leading-tight font-bold text-balance">{t('profile.guest')}</p>
          <p className="text-sm/[1.4] text-pretty text-muted-foreground">
            {t('profile.guestKept')}
          </p>
          <ButtonLink className="px-5" render={<Link to="/account/sign-in" />}>
            {t('profile.signIn')}
          </ButtonLink>
        </div>
      )}
    </section>
  )
}

function Tiles() {
  const { t } = useTranslation('account')
  const days = useProgress(selectDays)
  const today = useToday()
  const figures = useProfileFigures()
  const time = usePracticeTime()
  const run = useMemo(() => streak(days, today), [days, today])
  return (
    <ul
      aria-label={t('profile.figures')}
      className="grid w-full grid-cols-3 gap-3 large-text:grid-cols-1"
    >
      <li className="min-w-0">
        <Link to="/profile/streak" className={cn(TILE, TILE_LINK)}>
          <TileFace
            label={t('profile.tiles.streak')}
            value={run}
            icon={Flame}
            tone={run > 0 ? 'fill-current text-played' : 'text-muted-foreground'}
          />
        </Link>
      </li>
      <li className="min-w-0">
        <Link to="/songs" className={cn(TILE, TILE_LINK)}>
          <TileFace
            label={t('profile.tiles.songs')}
            value={figures.songsLearned}
            icon={Music}
            tone="text-muted-foreground"
          />
        </Link>
      </li>
      <li className="min-w-0">
        <Link to="/profile/history" className={cn(TILE, TILE_LINK)}>
          <TileFace
            label={t('profile.tiles.time')}
            value={time(figures.practiceSeconds, 1)}
            icon={Clock}
            tone="text-muted-foreground"
          />
        </Link>
      </li>
    </ul>
  )
}

const TILE = 'card flex h-full flex-col gap-1 p-3'
const TILE_LINK =
  'transition-colors duration-quick hover:duration-0 hover:bg-muted focus-visible:-outline-offset-3'

function TileFace({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string
  value: number | string
  icon: LucideIcon
  tone: string
}) {
  return (
    <>
      <span className="flex items-center justify-between gap-1">
        <span className="text-2xl max-sm:text-xl leading-tight font-bold tracking-title tabular-nums whitespace-nowrap">
          {value}
        </span>
        <Icon aria-hidden className={cn('size-4.5 shrink-0 small-phone:hidden', tone)} />
      </span>
      <span className="text-footnote/[1.2] text-pretty text-muted-foreground">{label}</span>
    </>
  )
}
