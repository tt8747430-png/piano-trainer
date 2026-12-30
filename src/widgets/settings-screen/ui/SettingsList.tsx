import { Link } from '@tanstack/react-router'
import { Suspense, useState } from 'react'
import { hasTouch } from '@/shared/lib'
import { useTranslation } from 'react-i18next'
import { selectTheme, useSettings } from '@/entities/settings'
import { useMidiSummary } from '@/features/playback'
import { useAccount } from '@/shared/lib/account'
import { useAppUpdate } from '@/shared/lib/app-update'
import { Group, Row, SearchBox } from '@piano/ui'
import { settingsGroupsFor, type SettingsPageEntry } from '@/features/find-settings'
import { AccountCard } from './AccountCard'
import { AdminRow } from './AdminEntries'
import { FoundSettings } from './FoundSettings'

export function SettingsList() {
  const { t } = useTranslation('settings')
  const { account } = useAccount()
  const midi = useMidiSummary()
  const { status } = useAppUpdate()
  const theme = useSettings(selectTheme)
  const [query, setQuery] = useState('')
  const valueOf = (page: SettingsPageEntry): string | undefined => {
    if (page.to === '/settings/appearance') return t(`theme.${theme}`)
    if (page.to === '/settings/connect-piano') return midi
    if (page.to === '/settings/general' && status === 'ready') return t('about.update.ready')
    return undefined
  }
  const search = (
    <SearchBox
      label={t('dialog.searchLabel')}
      hint={t('dialog.search')}
      screen={t('title')}
      value={query}
      onChange={setQuery}
    />
  )
  if (query.trim())
    return (
      <div className="flex flex-col gap-6">
        {search}
        <FoundSettings query={query} onClear={() => setQuery('')} />
      </div>
    )
  return (
    <div className="flex flex-col gap-6">
      {search}
      <AccountCard />
      {settingsGroupsFor(hasTouch()).map((group) => (
        <Group key={group.title} title={t(group.title)}>
          {group.pages.map((page) => (
            <Row
              key={page.to}
              as="link"
              title={t(page.title)}
              icon={page.icon}
              paint={page.paint}
              value={valueOf(page)}
              render={<Link to={page.to} />}
            />
          ))}
        </Group>
      ))}
      {account?.role === 'admin' ? (
        <Suspense fallback={null}>
          <AdminRow />
        </Suspense>
      ) : null}
    </div>
  )
}
