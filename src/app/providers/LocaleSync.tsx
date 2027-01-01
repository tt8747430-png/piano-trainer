import { useLayoutEffect } from 'react'
import { selectLocale, useSettings } from '@/entities/settings'
import { i18n, localeReady } from '@/shared/i18n'
import { switchLanguage } from './switch-language'

export function LocaleSync() {
  const locale = useSettings(selectLocale)

  useLayoutEffect(() => {
    document.documentElement.lang = locale
    return switchLanguage(locale, {
      ready: localeReady,
      speak: (next) => i18n.changeLanguage(next),
    })
  }, [locale])

  return null
}
