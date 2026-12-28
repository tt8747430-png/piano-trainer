import { useLocale } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { daySaid, formatLocale, useNow } from '@/shared/lib'
import { Group, Row, Skeleton } from '@piano/ui'
import type { Overview } from '../model/overview'
import { useOverview } from '../model/use-overview'
import { LoadedState } from './LoadedState'

function Tile({ value, label, compare }: { value: string; label: string; compare: string }) {
  return (
    <Link
      to="/admin/$section"
      params={{ section: 'accounts' }}
      className="flex min-w-0 flex-col justify-center gap-0.5 card px-4 py-3 leading-natural lg:items-center lg:text-center transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted"
    >
      <span className="text-2xl font-semibold tabular-nums">{value}</span>
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="min-h-[1lh] text-sm text-muted-foreground tabular-nums">{compare}</span>
    </Link>
  )
}

const TILES = 'grid grid-cols-2 gap-2 lg:grid-cols-3 lg:gap-4'

function OverviewSkeleton() {
  const { t } = useTranslation('admin')
  return (
    <>
      <Group surface="bare" title={t('overview.title')}>
        <div aria-hidden className={TILES}>
          {[0, 1, 2].map((tile) => (
            <div
              key={tile}
              className="flex flex-col justify-center gap-0.5 card px-4 py-3 leading-natural lg:items-center"
            >
              <SkeletonLine text="text-2xl" bar="h-6 w-12" />
              <SkeletonLine text="text-sm" bar="h-3.5 w-24" />
              <SkeletonLine text="text-sm" bar="h-3.5 w-20" />
            </div>
          ))}
        </div>
      </Group>
      <Attention overview={null} />
    </>
  )
}

const UNKNOWN = '\u00a0'

function Attention({ overview }: { overview: Overview | null }) {
  const { t } = useTranslation('admin')
  const locale = useLocale()
  const now = useNow()
  return (
    <Group title={t('overview.attention')}>
      <Row
        as="link"
        title={t('sections.reports')}
        detail={
          overview === null
            ? UNKNOWN
            : overview.oldestReportAt === null
              ? t('overview.reportsNone')
              : t('overview.reportsOpen', {
                  count: overview.reports,
                  when: daySaid(overview.oldestReportAt, locale, now, false),
                })
        }
        render={<Link to="/admin/$section" params={{ section: 'reports' }} />}
      />
      <Row
        as="link"
        title={t('sections.errors')}
        detail={
          overview === null
            ? UNKNOWN
            : overview.errorsThisWeek === 0
              ? t('overview.errorsNone')
              : t('overview.errorsWeek', {
                  count: overview.errorsThisWeek,
                  kinds: t('overview.kinds', { count: overview.errorKinds }),
                })
        }
        render={<Link to="/admin/$section" params={{ section: 'errors' }} />}
      />
      <Row
        as="link"
        title={t('sections.drafts')}
        detail={
          overview === null
            ? UNKNOWN
            : overview.unpublished === 0
              ? t('overview.unpublishedNone')
              : t('overview.unpublished', { count: overview.unpublished })
        }
        render={<Link to="/admin/$section" params={{ section: 'drafts' }} />}
      />
    </Group>
  )
}

function SkeletonLine({ text, bar }: { text: string; bar: string }) {
  return (
    <span className={`flex min-h-[1lh] items-center ${text}`}>
      <Skeleton className={`rounded-full ${bar}`} />
    </span>
  )
}

export function OverviewTab() {
  const { t } = useTranslation('admin')
  const locale = useLocale()
  const { loaded, reload } = useOverview()
  const diff = new Intl.NumberFormat(formatLocale(locale), { signDisplay: 'exceptZero' })
  return (
    <LoadedState loaded={loaded} reload={reload} skeleton={<OverviewSkeleton />}>
      {(overview) => (
        <>
          <Group surface="bare" title={t('overview.title')}>
            <div className={TILES}>
              <Tile
                value={overview.accounts}
                label={t('overview.accounts')}
                compare={t('overview.joined', { count: overview.newThisWeek })}
              />
              <Tile
                value={String(overview.newThisWeek)}
                label={t('overview.newThisWeek')}
                compare={t('overview.onLastWeek', {
                  diff: diff.format(overview.newThisWeek - overview.newLastWeek),
                })}
              />
              <Tile
                value={String(overview.activeThisWeek)}
                label={t('overview.activeThisWeek')}
                compare={
                  overview.activeShare === null
                    ? ''
                    : t('overview.share', { percent: overview.activeShare })
                }
              />
            </div>
          </Group>
          <Attention overview={overview} />
        </>
      )}
    </LoadedState>
  )
}
