import { say } from '@piano/ui'
import { useLayoutEffect, useState } from 'react'
import { selectLocale, useSettings } from '@/entities/settings'
import { i18n, localeReady } from '@/shared/i18n'
import { switchLanguage } from './switch-language'

export function LocaleSync() {
  const locale = useSettings(selectLocale)
  const [attempt, setAttempt] = useState(0)

  useLayoutEffect(() => {
    document.documentElement.lang = locale
    return switchLanguage(locale, {
      ready: localeReady,
      speak: (next) => i18n.changeLanguage(next),
      failed: () =>
        say(i18n.t('common:languageFailed'), {
          label: i18n.t('common:errors.retry'),
          onClick: () => setAttempt((count) => count + 1),
        }),
    })
  }, [locale, attempt])

  return null
}
