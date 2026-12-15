import { useTranslation } from 'react-i18next'
import { isLocale, type Locale } from './locale'

export function useLocale(): Locale {
  const { i18n } = useTranslation()
  const language = i18n.resolvedLanguage
  return isLocale(language) ? language : 'en'
}
