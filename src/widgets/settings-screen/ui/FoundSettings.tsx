import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Button, Group, Row, StatusMessage } from '@piano/ui'
import { settingLink, useFoundSettings } from '@/features/find-settings'

export function FoundSettings({ query, onClear }: { query: string; onClear: () => void }) {
  const { t } = useTranslation(['settings', 'common', 'account'])
  const found = useFoundSettings(query)
  if (found.length === 0)
    return (
      <StatusMessage
        kind="no-match"
        title={t('dialog.none', { query: query.trim() })}
        action={
          <Button tone="outline" onClick={onClear} size="large">
            {t('common:clearSearch')}
          </Button>
        }
      />
    )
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
