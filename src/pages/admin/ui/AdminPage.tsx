import { Link, Navigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { LAPTOP, useMediaQuery } from '@/shared/lib'
import { useAccount } from '@/shared/lib/account'
import { RowLink, SettingsGroup } from '@/shared/ui'
import { NotOpen } from '@/widgets/content-editor'
import {
  ADMIN_PICTURES,
  ADMIN_SECTIONS,
  SETTINGS_ROWS,
  SettingsScreen,
} from '@/widgets/settings-screen'
import { useOverview } from '../model/use-overview'
import { waitingIn } from '../model/waiting'

function Sections() {
  const { t } = useTranslation('admin')
  const { loaded } = useOverview()
  const waiting = loaded.kind === 'ready' ? waitingIn(loaded.value) : {}
  return (
    <SettingsGroup flush className={SETTINGS_ROWS}>
      {ADMIN_SECTIONS.map((section) => (
        <RowLink
          key={section}
          title={t(`sections.${section}`)}
          icon={ADMIN_PICTURES[section].icon}
          paint={ADMIN_PICTURES[section].paint}
          value={waiting[section] ? String(waiting[section]) : undefined}
          render={<Link to="/admin/$section" params={{ section }} />}
        />
      ))}
    </SettingsGroup>
  )
}

export function AdminPage() {
  const { t } = useTranslation('admin')
  const { account } = useAccount()
  const wide = useMediaQuery(LAPTOP)
  if (account?.role === 'admin' && wide)
    return <Navigate to="/admin/$section" params={{ section: 'overview' }} replace />
  return (
    <SettingsScreen title={t('title')}>
      {account?.role === 'admin' ? <Sections /> : <NotOpen kind="admins" line={t('notAdmin')} />}
    </SettingsScreen>
  )
}
