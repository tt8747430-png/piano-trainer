import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Group, Row } from '@piano/ui'
import { settingLink, useFoundSettings } from '@/features/find-settings'

export function NoSettingsFound() {
  const { t } = useTranslation('settings')
  return (
    <p role="status" className="px-3 text-sm text-muted-foreground">
      {t('dialog.none')}
    </p>
  )
}

export function FoundSettings({ query }: { query: string }) {
  const { t } = useTranslation(['settings', 'common', 'account'])
  const found = useFoundSettings(query)
  if (found.length === 0) return <NoSettingsFound />
  return found.map((page) => (
    <Group key={page.to} label={t(page.title)}>
      <Row
        as="link"
        title={t(page.title)}
        icon={page.icon}
        paint={page.paint}
        render={<Link to={page.to} />}
      />
      {page.settings.map((setting) => (
        <Row
          key={setting.label}
          as="link"
          title={t(setting.label)}
          render={<Link {...settingLink(page, setting)} />}
        />
      ))}
    </Group>
  ))
}
