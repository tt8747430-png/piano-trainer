import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { selectTheme, useSettings } from '@/entities/settings'
import { useMidiSummary } from '@/features/playback'
import { useAccount } from '@/shared/lib/account'
import { useAppUpdate } from '@/shared/lib/app-update'
import { Group, Row } from '@/shared/ui'
import { ADMIN_ENTRY, SETTINGS_GROUPS, type SettingsPageEntry } from '../model/sections'
import { AccountCard } from './AccountCard'

export function SettingsList() {
  const { t } = useTranslation(['settings', 'admin'])
  const { account } = useAccount()
  const midi = useMidiSummary()
  const { status } = useAppUpdate()
  const theme = useSettings(selectTheme)
  const valueOf = (page: SettingsPageEntry): string | undefined => {
    if (page.to === '/settings/appearance') return t(`settings:theme.${theme}`)
    if (page.to === '/settings/connect-piano') return midi
    if (page.to === '/settings/general' && status === 'ready')
      return t('settings:about.update.ready')
    return undefined
  }
  return (
    <div className="flex flex-col gap-6">
      <AccountCard />
      {SETTINGS_GROUPS.map((group) => (
        <Group key={group.title} title={t(`settings:${group.title}`)}>
          {group.pages.map((page) => (
            <Row
              key={page.to}
              as="link"
              title={t(`settings:${page.title}`)}
              icon={page.icon}
              paint={page.paint}
              value={valueOf(page)}
              render={<Link to={page.to} />}
            />
          ))}
        </Group>
      ))}
      {account?.role === 'admin' ? (
        <Group>
          <Row
            as="link"
            title={t('admin:title')}
            icon={ADMIN_ENTRY.icon}
            paint={ADMIN_ENTRY.paint}
            render={<Link to="/admin" />}
          />
        </Group>
      ) : null}
    </div>
  )
}
