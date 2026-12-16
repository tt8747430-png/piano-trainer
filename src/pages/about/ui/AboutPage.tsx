import { Link } from '@tanstack/react-router'

import { useTranslation } from 'react-i18next'
import { APP_BUILD, APP_VERSION } from '@/shared/config'
import { GroupLink, GroupRow, SettingsGroup } from '@/shared/ui'
import { SettingsScreen } from '@/widgets/settings-screen'

const CREDITS = [
  { name: 'Verovio', what: 'scores', licence: 'LGPL-3.0' },
  { name: 'three.js', what: 'threeD', by: 'three.js authors', licence: 'MIT' },
  { name: 'WebXR generic hand', what: 'hands', by: 'Amazon.com', licence: 'MIT' },
  {
    name: 'Salamander Grand Piano',
    what: 'piano',
    by: 'Alexander Holm',
    licence: 'CC BY 3.0',
  },
  { name: 'Splendid Grand Piano', what: 'lightPiano', by: 'AKAI', licence: 'publicDomain' },
  {
    name: 'Virtuosity Drums',
    what: 'drums',
    by: 'Versilian Studios, Karoryfer Samples',
    licence: 'CC0',
  },
  { name: 'Growlybass', what: 'bassElectric', by: 'Karoryfer Samples', licence: 'CC0' },
  { name: 'Meatbass', what: 'bassUpright', by: 'Karoryfer Samples', licence: 'CC0' },
  { name: 'Noto Sans, Noto Serif, Noto Music', what: 'fonts', licence: 'OFL-1.1' },
  { name: '«Боже, спасибо»', what: 'lessons', by: 'Надежда Боброва' },
  { name: 'Called to Play for Him', what: 'studies', by: 'A. Savchenko' },
] as const

export function AboutPage() {
  const { t } = useTranslation(['settings', 'common'])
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
      <SettingsGroup flush>
        <GroupRow label={t('aboutPage.licence')}>
          <span className="text-end text-muted-foreground">{t('aboutPage.allRights')}</span>
        </GroupRow>
      </SettingsGroup>
      <SettingsGroup flush title={t('aboutPage.legal')}>
        <GroupLink label={t('help.privacy')} render={<Link to="/legal/privacy" />} />
        <GroupLink label={t('help.terms')} render={<Link to="/legal/terms" />} />
      </SettingsGroup>
      <SettingsGroup flush title={t('aboutPage.credits')}>
        <ul className="flex flex-col rows-hairline">
          {CREDITS.map((credit) => (
            <li key={credit.name} className="flex flex-col gap-0.5 px-4 py-3">
              <span className="font-semibold">{credit.name}</span>
              <span className="text-sm text-muted-foreground">
                {[
                  t(`aboutPage.for.${credit.what}`),
                  'by' in credit ? credit.by : null,
                  'licence' in credit
                    ? credit.licence === 'publicDomain'
                      ? t('aboutPage.publicDomain')
                      : credit.licence
                    : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </li>
          ))}
        </ul>
      </SettingsGroup>
    </SettingsScreen>
  )
}
