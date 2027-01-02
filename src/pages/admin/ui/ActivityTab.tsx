import { isOneOf, useLocale } from '@piano/ui/lib'
import { NEWEST_KEPT, type LogEntry } from '@/shared/api/admin'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { clockSaid, daySaid, createVisitMemory, useLoaded, useNow } from '@/shared/lib'
import { useAdmin } from '@/shared/lib/admin'
import { ADMIN_PICTURES } from '@/widgets/settings-screen'
import { LoadedState } from './LoadedState'
import { Group, StatusMessage } from '@piano/ui'
import { targetSaid } from '../model/log-said'
import { nameOf } from '../model/name-of'

const VISITS = createVisitMemory<{
  readonly entries: readonly LogEntry[]
  readonly names: ReadonlyMap<string, string>
}>()

const ACTIONS = [
  'set-role',
  'create-group',
  'delete-group',
  'add-member',
  'remove-member',
  'save-switch',
  'delete-switch',
  'hide',
  'show',
  'block',
  'dismiss',
] as const
type Action = (typeof ACTIONS)[number]
const isAction = isOneOf<Action>(ACTIONS)

function when(at: string, locale: string, now: number) {
  const day = daySaid(at, locale, now)
  return new Date(at).toDateString() === new Date(now).toDateString()
    ? `${day} ${clockSaid(at, locale)}`
    : day
}

export function ActivityTab() {
  const { t } = useTranslation('admin')
  const locale = useLocale()
  const now = useNow()
  const admin = useAdmin()
  const load = useCallback(async () => {
    const [entries, accounts, groups] = await Promise.all([
      admin.activity(),
      admin.accounts(''),
      admin.groups(),
    ])
    if (!entries.ok) return entries
    if (!accounts.ok) return accounts
    if (!groups.ok) return groups
    const names = new Map([
      ...accounts.value.map((each) => [each.id, nameOf(each)] as const),
      ...groups.value.map((each) => [each.id, each.name] as const),
    ])
    return { ok: true as const, value: { entries: entries.value, names } }
  }, [admin])
  const { loaded, reload } = useLoaded(load, { memory: VISITS, source: admin })
  return (
    <LoadedState loaded={loaded} reload={reload}>
      {({ entries, names }) =>
        entries.length === 0 ? (
          <StatusMessage icon={ADMIN_PICTURES.activity.icon} title={t('activity.none')} />
        ) : (
          <Group
            footnote={
              entries.length < NEWEST_KEPT ? undefined : t('newestOnly', { count: NEWEST_KEPT })
            }
          >
            {entries.map((entry, i) => (
              <div key={i} className="flex min-h-15 items-center gap-3 px-4 py-2 leading-tight">
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="font-semibold">
                    {isAction(entry.action) ? t(`activity.actions.${entry.action}`) : entry.action}
                  </span>
                  <span className="truncate text-sm leading-tight text-muted-foreground">
                    {[
                      entry.adminId ? names.get(entry.adminId) : null,
                      targetSaid(entry, names, t('activity.gone')),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </span>
                <span className="text-sm whitespace-nowrap text-muted-foreground tabular-nums">
                  {when(entry.at, locale, now)}
                </span>
              </div>
            ))}
          </Group>
        )
      }
    </LoadedState>
  )
}
