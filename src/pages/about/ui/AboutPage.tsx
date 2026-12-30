import { useLocale } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'

import { useTranslation } from 'react-i18next'
import { documentOf } from '@/entities/document'
import { localText } from '@/shared/i18n'
import { APP_BUILD, APP_VERSION } from '@/shared/config'
import { Group, Row, AppLogo } from '@piano/ui'
import { SettingsScreen } from '@/widgets/settings-screen'

export function AboutPage() {
  const { t } = useTranslation(['settings', 'common'])
  const locale = useLocale()
  const credits = documentOf('credits').credits ?? []
  return (
    <SettingsScreen title={t('aboutPage.title')}>
      <div className="flex items-center gap-4">
        <AppLogo />
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-xl font-semibold wrap-break-word hyphens-long-words">
            {t('common:appName')}
          </p>
          <p className="text-sm text-muted-foreground tabular-nums">
            {t('aboutPage.version', { version: APP_VERSION, build: APP_BUILD })}
          </p>
        </div>
      </div>
      <Group>
        <Row as="static" title={t('aboutPage.licence')} value={t('aboutPage.allRights')} />
      </Group>
      <Group title={t('aboutPage.legal')}>
        <Row
          as="select"
          setting="about.privacy"
          title={t('help.privacy')}
          render={<Link to="/legal/privacy" />}
        />
        <Row
          as="select"
          setting="about.terms"
          title={t('help.terms')}
          render={<Link to="/legal/terms" />}
        />
      </Group>
      <Group setting="about.credits" title={t('aboutPage.credits')}>
        <ul className="flex flex-col rows-line">
          {credits.map((credit) => (
            <li key={credit.name} className="flex flex-col gap-0.5 px-4 py-3">
              <span className="font-semibold">{credit.name}</span>
              <span className="text-sm text-muted-foreground">
                {[
                  localText(credit.for, locale),
                  credit.by,
                  credit.licence && localText(credit.licence, locale),
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </li>
          ))}
        </ul>
      </Group>
    </SettingsScreen>
  )
}
