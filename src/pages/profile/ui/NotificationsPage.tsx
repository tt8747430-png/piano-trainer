import { Link, useNavigate } from '@tanstack/react-router'
import { BellOff, CheckCheck, Flame, Medal, Target, Trash2, TrendingUp, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  useNotifications,
  useNotificationsStoreApi,
  withNoticesBack,
  type Notice,
} from '@/entities/notification'
import { dateOfDay, isBadgeId, isMilestoneId, TIERS } from '@/entities/progress'
import { clockSaid, daySaid, useNow, localDay } from '@/shared/lib'
import { useLocale } from '@piano/ui/lib'
import {
  ROW_ACTS,
  swipeOf,
  ActionMenu,
  Button,
  Group,
  Row,
  sayUndo,
  ScreenHeader,
  StatusMessage,
  PlayButton,
} from '@piano/ui'
import { useToday } from '@/widgets/practice-days'
import { MILESTONE_SIGN } from '../model/icons'

const GROUPS = ['today', 'yesterday', 'earlier'] as const

function groupOf(notice: Notice, today: string): (typeof GROUPS)[number] {
  const day = localDay(new Date(notice.at))
  if (day === today) return 'today'
  return day === localDay(dateOfDay(today, -1)) ? 'yesterday' : 'earlier'
}

function useNoticeTitle(): (notice: Notice) => string {
  const { t } = useTranslation('account')
  return ({ kind, ref }) => {
    if (kind === 'level') return t('profile.notifications.level', { level: ref })
    if (kind === 'streak') return t('profile.notifications.streak', { count: Number(ref) })
    if (kind === 'accuracy') return t('profile.notifications.accuracy', { percent: ref })
    if (kind === 'milestone')
      return isMilestoneId(ref) ? t(`profile.achievements.names.${ref}`) : ref
    const [badge = '', tier = '1'] = ref.split(':')
    const tierName = TIERS[Number(tier) - 1] ?? 'bronze'
    return t('profile.notifications.tier', {
      tier: t(`profile.badges.tiers.${tierName}`),
      badge: isBadgeId(badge) ? t(`profile.badges.names.${badge}`) : badge,
    })
  }
}

const KIND_ICON = { level: TrendingUp, tier: Medal, streak: Flame, accuracy: Target } as const

export function NotificationsPage() {
  const { t } = useTranslation('account')
  const { t: common } = useTranslation('common')
  const notices = useNotifications((held) => held.notices)
  const store = useNotificationsStoreApi()
  const titleOf = useNoticeTitle()
  const today = useToday()
  const set = (next: readonly Notice[]) => store.setState({ notices: next })
  const remove = (removed: readonly Notice[], line: string) => {
    set(notices.filter((notice) => !removed.includes(notice)))
    sayUndo(line, () => set(withNoticesBack(store.getState().notices, removed)))
  }
  return (
    <div className="flex flex-col gap-6">
      <ScreenHeader
        column="at-every-size"
        title={t('profile.notifications.title')}
        back
        more={
          notices.length > 0 ? (
            <ActionMenu
              label={t('profile.notifications.more')}
              actions={[
                {
                  key: 'read',
                  label: t('profile.notifications.markAll'),
                  icon: CheckCheck,
                  hidden: notices.every((notice) => notice.read),
                  onSelect: () => set(notices.map((notice) => ({ ...notice, read: true }))),
                },
                {
                  key: 'clear',
                  label: t('profile.notifications.clearAll'),
                  icon: Trash2,
                  destructive: true,
                  onSelect: () => remove(notices, t('profile.notifications.cleared')),
                },
              ]}
            />
          ) : undefined
        }
      />
      <div className="page-column flex flex-col gap-6">
        {notices.length === 0 ? (
          <div className="max-lg:-mt-4">
            <StatusMessage
              icon={BellOff}
              title={t('profile.notifications.emptyTitle')}
              description={t('profile.notifications.empty')}
              action={
                <PlayButton render={<Link to="/practice" />} size="large">
                  {t('profile.notifications.practiseNow')}
                </PlayButton>
              }
            />
          </div>
        ) : (
          GROUPS.map((group) => {
            const shown = notices.filter((notice) => groupOf(notice, today) === group)
            return shown.length > 0 ? (
              <NoticeGroup
                key={group}
                title={t(`profile.notifications.${group}`)}
                notices={shown}
                onRemove={(notice) =>
                  remove([notice], common('removed', { title: titleOf(notice) }))
                }
                onRead={(id) =>
                  set(
                    notices.map((notice) =>
                      notice.id === id ? { ...notice, read: true } : notice,
                    ),
                  )
                }
              />
            ) : null
          })
        )}
      </div>
    </div>
  )
}

function NoticeGroup({
  title,
  notices,
  onRemove,
  onRead,
}: {
  title: string
  notices: readonly Notice[]
  onRemove: (notice: Notice) => void
  onRead: (id: string) => void
}) {
  const { t } = useTranslation('account')
  const locale = useLocale()
  const titleOf = useNoticeTitle()
  const navigate = useNavigate()
  const now = useNow()
  const open = (notice: Notice) => {
    onRead(notice.id)
    if (notice.kind === 'tier')
      void navigate({
        to: '/profile/badges/$badgeId',
        params: { badgeId: notice.ref.split(':')[0] ?? '' },
      })
    else if (notice.kind === 'milestone')
      void navigate({
        to: '/profile/achievements/$achievementId',
        params: { achievementId: notice.ref },
      })
    else
      void navigate({ to: notice.kind === 'streak' ? '/profile/streak' : '/profile/achievements' })
  }
  return (
    <Group list title={title}>
      {notices.map((notice) => {
        const at = new Date(notice.at)
        const Icon =
          notice.kind === 'milestone' && isMilestoneId(notice.ref)
            ? MILESTONE_SIGN[notice.ref].icon
            : KIND_ICON[notice.kind === 'milestone' ? 'tier' : notice.kind]
        return (
          <li key={notice.id}>
            <Row
              size="place"
              icon={Icon}
              paint={notice.read ? 'sand' : 'yellow'}
              title={titleOf(notice)}
              detail={
                groupOf(notice, localDay(new Date(now))) === 'earlier'
                  ? daySaid(at.getTime(), locale, now)
                  : clockSaid(at, locale)
              }
              trailing={
                notice.read ? null : (
                  <span className="size-2.5 shrink-0 rounded-full bg-link">
                    <span className="sr-only">{t('profile.notifications.new')}</span>
                  </span>
                )
              }
              onClick={() => open(notice)}
              swipe={{
                trailing: swipeOf(
                  [
                    {
                      ...ROW_ACTS.delete,
                      label: t('profile.notifications.remove'),
                      onSelect: () => onRemove(notice),
                    },
                  ],
                  [ROW_ACTS.delete.key],
                ),
              }}
              controls={
                <Button
                  label={t('profile.notifications.remove')}
                  icon={X}
                  onClick={() => onRemove(notice)}
                />
              }
            />
          </li>
        )
      })}
    </Group>
  )
}
