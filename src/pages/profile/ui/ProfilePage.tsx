import { Link } from '@tanstack/react-router'
import { Bell, Camera, Clock, Flame, Music, Settings, type LucideIcon } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useNotifications } from '@/entities/notification'
import { selectDays, streak, useProgress } from '@/entities/progress'
import { useProfileFigures } from '@/features/progress'
import { cn, unbroken } from '@piano/ui/lib'
import { useAccount, useShownLearner, useLearnerProfile } from '@/shared/lib/account'
import { useAppUpdate } from '@/shared/lib/app-update'
import { Avatar, Skeleton, ScreenHeader, Button } from '@piano/ui'
import { useToday } from '@/widgets/practice-days'
import { usePracticeTime } from '../model/format'
import { AchievementsPreview } from './AchievementsPreview'
import { HistoryPreview } from './HistoryPreview'
import { WeekCard } from './WeekCard'
import { WorkOnPreview } from './WorkOnPreview'

export function ProfilePage() {
  const { t } = useTranslation(['account', 'common', 'settings'])
  const updateReady = useAppUpdate().status === 'ready'
  const unread = useNotifications((held) => held.notices.filter((notice) => !notice.read).length)
  const bell =
    unread > 0
      ? t('profile.notifications.unread', { count: unread })
      : t('profile.notifications.open')
  const gear = updateReady ? t('settings:about.update.settingsReady') : t('common:nav.settings')
  return (
    <div className="flex flex-col gap-2 lg:gap-4">
      <ScreenHeader
        title={t('profile.title')}
        titleStyle="large"
        tools={
          <div className="flex items-center gap-2">
            <span className="relative">
              <Button label={bell} render={<Link to="/profile/notifications" />} icon={Bell} />
              {unread > 0 ? (
                <span
                  aria-hidden
                  className="pointer-events-none absolute top-1.5 right-1.25 grid h-4.5 min-w-4.5 place-items-center rounded-control bg-destructive px-1 text-xs leading-none font-semibold text-destructive-foreground tabular-nums"
                >
                  {unread > 99 ? '99+' : unread}
                </span>
              ) : null}
            </span>
            <span className="relative">
              <Button label={gear} render={<Link to="/settings" />} icon={Settings} />
              {updateReady ? (
                <span
                  aria-hidden
                  className="pointer-events-none absolute top-1 right-1 size-2.5 rounded-full bg-destructive ring-2 ring-background"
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
          <AchievementsPreview />
        </Cell>
        <Cell className="lg:col-span-2">
          <WorkOnPreview />
        </Cell>
        <Cell className="lg:col-span-2">
          <HistoryPreview />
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
  const learner = useShownLearner()
  const guest = learner === 'guest'
  const name = typeof learner === 'string' ? null : learner.name
  const waiting = !account || state.kind === 'loading'
  const year = profile ? new Date(profile.joined).getFullYear() : null
  return (
    <section
      aria-label={name ?? t(guest ? 'profile.guest' : 'profile.loading')}
      className="flex items-center gap-4 large-text:flex-col large-text:items-start"
    >
      <div className="relative shrink-0">
        <Avatar name={name} size="huge" picture={profile?.avatar ?? null} />
        {account ? (
          <Link
            to="/settings/account/profile"
            aria-label={t('profile.editPhoto')}
            title={t('profile.editPhoto')}
            className="group/cam absolute -right-2 -bottom-2 grid size-11 place-items-center rounded-control"
          >
            <span className="grid size-7.5 place-items-center rounded-control bg-card text-foreground ring-1 ring-border reacts-surface group-hover/cam:reacts-hover group-active/cam:reacts-press">
              <Camera aria-hidden className="size-4" />
            </span>
          </Link>
        ) : null}
      </div>
      {learner === 'unknown' && !account ? (
        <div aria-busy className="grid min-w-0 flex-1 *:[grid-area:1/1]">
          <div className="flex flex-col gap-3 pt-1">
            <p role="status" className="sr-only">
              {t('profile.loading')}
            </p>
            <Skeleton className="h-6 w-48 max-w-full" />
            <Skeleton className="h-3 w-3/5" />
          </div>
          <GuestWelcome className="invisible" />
        </div>
      ) : !guest ? (
        <div aria-busy={waiting} className="flex min-w-0 flex-1 flex-col gap-1">
          {waiting ? (
            <p role="status" className="sr-only">
              {t('profile.loading')}
            </p>
          ) : null}
          {name === null ? (
            <span className="flex h-lh items-center text-3xl leading-tight">
              <Skeleton className="h-6 w-48 max-w-full" />
            </span>
          ) : (
            <p className="text-3xl leading-tight font-semibold tracking-title text-balance break-words">
              {unbroken(name)}
            </p>
          )}
          {year ? (
            <p className="text-sm text-muted-foreground">
              {profile?.handle
                ? t('profile.handleJoined', { handle: profile.handle, year })
                : t('profile.joined', { year })}
            </p>
          ) : waiting ? (
            <Skeleton className="my-1 h-3 w-32 max-w-full" />
          ) : null}
        </div>
      ) : (
        <GuestWelcome />
      )}
    </section>
  )
}

function GuestWelcome({ className }: { className?: string }) {
  const { t } = useTranslation('account')
  return (
    <div className={cn('flex min-w-0 flex-1 flex-col items-start gap-2', className)}>
      <p className="text-2xl leading-tight font-semibold text-balance">{t('profile.guest')}</p>
      <p className="text-sm text-pretty text-muted-foreground">{t('profile.guestKept')}</p>
      <Button tone="outline" size="large" render={<Link to="/account/sign-in" />}>
        {t('profile.signIn')}
      </Button>
    </div>
  )
}

function Tiles() {
  const { t } = useTranslation('account')
  const days = useProgress(selectDays)
  const today = useToday()
  const figures = useProfileFigures()
  const time = usePracticeTime()
  const run = useMemo(() => streak(days, today), [days, today])
  if (run === 0 && figures.songsLearned === 0 && figures.practiceSeconds === 0) return <FirstStep />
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
            tone={run > 0 ? 'fill-current text-tint-orange-solid' : 'text-muted-foreground'}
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

function FirstStep() {
  const { t } = useTranslation('account')
  return (
    <section className="flex flex-col items-start gap-3 card p-4">
      <p className="text-pretty">{t('profile.start.line')}</p>
      <Button render={<Link to="/" />}>{t('profile.start.open')}</Button>
    </section>
  )
}

const TILE = 'card flex h-full flex-col gap-1 p-3'
const TILE_LINK = 'reacts focus-visible:-outline-offset-3'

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
        <span className="text-2xl max-sm:text-xl leading-tight font-semibold tracking-title tabular-nums whitespace-nowrap">
          {value}
        </span>
        <Icon aria-hidden className={cn('size-4.5 shrink-0 small-phone:hidden', tone)} />
      </span>
      <span className="text-sm/tight text-pretty text-muted-foreground">{label}</span>
    </>
  )
}
