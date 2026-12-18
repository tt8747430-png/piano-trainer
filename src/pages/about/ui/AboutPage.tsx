import { Link } from '@tanstack/react-router'

import { useTranslation } from 'react-i18next'
import { documentOf } from '@/entities/document'
import { localText, useLocale } from '@/shared/i18n'
import { APP_BUILD, APP_VERSION } from '@/shared/config'
import { Group, Row } from '@/shared/ui'
import { SettingsScreen } from '@/widgets/settings-screen'

export function AboutPage() {
  const { t } = useTranslation(['settings', 'common'])
  const locale = useLocale()
  const credits = documentOf('credits')?.credits ?? []
  return (
    <SettingsScreen title={t('aboutPage.title')}>
      <div className="flex items-center gap-4">
        <img
          src="/pwa-192x192.png"
          alt=""
          width={56}
          height={56}
          className="size-14 shrink-0 rounded-card"
        />
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-xl font-bold">{t('common:appName')}</p>
          <p className="text-subhead text-muted-foreground tabular-nums">
            {t('aboutPage.version', { version: APP_VERSION, build: APP_BUILD })}
          </p>
        </div>
      </div>
      <Group>
        <Row
          as="static"
          title={t('aboutPage.licence')}
          control={
            <span className="text-end text-muted-foreground">{t('aboutPage.allRights')}</span>
          }
        />
      </Group>
      <Group title={t('aboutPage.legal')}>
        <Row as="select" title={t('help.privacy')} render={<Link to="/legal/privacy" />} />
        <Row as="select" title={t('help.terms')} render={<Link to="/legal/terms" />} />
      </Group>
      <Group title={t('aboutPage.credits')}>
        <ul className="flex flex-col rows-hairline">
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
