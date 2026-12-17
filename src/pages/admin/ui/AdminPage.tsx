import { Link, Navigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { LAPTOP, useMediaQuery } from '@/shared/lib'
import { useAccount } from '@/shared/lib/account'
import { Group, NotOpen, Row } from '@/shared/ui'
import { ADMIN_PICTURES, ADMIN_SECTIONS, SettingsScreen } from '@/widgets/settings-screen'
import { useOverview } from '../model/use-overview'
import { waitingIn } from '../model/waiting'

function Sections() {
  const { t } = useTranslation('admin')
  const { loaded } = useOverview()
  const waiting = loaded.kind === 'ready' ? waitingIn(loaded.value) : {}
  return (
    <Group>
      {ADMIN_SECTIONS.map((section) => (
        <Row
          key={section}
          as="link"
          title={t(`sections.${section}`)}
          icon={ADMIN_PICTURES[section].icon}
          paint={ADMIN_PICTURES[section].paint}
          value={waiting[section] ? String(waiting[section]) : undefined}
          render={<Link to="/admin/$section" params={{ section }} />}
        />
      ))}
    </Group>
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
