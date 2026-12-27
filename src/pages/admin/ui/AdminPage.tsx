import { Link, Navigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { Group, Row } from '@piano/ui'
import {
  ADMIN_PICTURES,
  ADMIN_SECTIONS,
  DESIGN_SYSTEM_ENTRY,
  SettingsScreen,
} from '@/widgets/settings-screen'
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
      <Row
        as="link"
        title={t('designSystem')}
        icon={DESIGN_SYSTEM_ENTRY.icon}
        paint={DESIGN_SYSTEM_ENTRY.paint}
        render={<Link to="/docs/design-system" />}
      />
    </Group>
  )
}

export function AdminPage() {
  const { t } = useTranslation('admin')
  const wide = useMediaQuery(LAPTOP)
  if (wide) return <Navigate to="/admin/$section" params={{ section: 'overview' }} replace />
  return (
    <SettingsScreen title={t('title')}>
      <Sections />
    </SettingsScreen>
  )
}
