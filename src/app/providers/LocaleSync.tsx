import { useLayoutEffect } from 'react'
import { selectLocale, useSettings } from '@/entities/settings'
import { i18n, localeReady } from '@/shared/i18n'

export function LocaleSync() {
  const locale = useSettings(selectLocale)

  useLayoutEffect(() => {
    void localeReady(locale).then(() => i18n.changeLanguage(locale))
    document.documentElement.lang = locale
  }, [locale])

  return null
}
