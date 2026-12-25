import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { selectTheme, useSettings } from '@/entities/settings'
import { useMidiSummary } from '@/features/playback'
import { useAccount } from '@/shared/lib/account'
import { useAppUpdate } from '@/shared/lib/app-update'
import { Group, Row, SearchField } from '@/shared/ui'
import { SETTINGS_GROUPS, type SettingsPageEntry } from '@/features/find-settings'
import { ADMIN_ENTRY } from '../model/sections'
import { AccountCard } from './AccountCard'
import { FoundSettings } from './FoundSettings'

export function SettingsList() {
  const { t } = useTranslation(['settings', 'admin'])
  const { account } = useAccount()
  const midi = useMidiSummary()
  const { status } = useAppUpdate()
  const theme = useSettings(selectTheme)
  const [query, setQuery] = useState('')
  const valueOf = (page: SettingsPageEntry): string | undefined => {
    if (page.to === '/settings/appearance') return t(`settings:theme.${theme}`)
    if (page.to === '/settings/connect-piano') return midi
    if (page.to === '/settings/general' && status === 'ready')
      return t('settings:about.update.ready')
    return undefined
  }
  const search = (
    <SearchField
      label={t('settings:dialog.searchLabel')}
      hint={t('settings:dialog.search')}
      value={query}
      onChange={setQuery}
    />
  )
  if (query.trim())
    return (
      <div className="flex flex-col gap-6">
        {search}
        <FoundSettings query={query} />
      </div>
    )
  return (
    <div className="flex flex-col gap-6">
      {search}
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
